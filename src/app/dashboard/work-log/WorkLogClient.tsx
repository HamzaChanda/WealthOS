'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    Plus,
    Calendar,
    Clock,
    TrendingUp,
    Coffee,
    CheckCircle2,
    AlertCircle,
    MoreVertical,
    ChevronRight,
    Monitor
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { logWorkDay } from '@/actions/skills.actions'
import { formatDate, cn } from '@/lib/utils'

interface WorkLog {
    id: string
    date: Date
    hoursWorked: number
    leaveType: string | null
    isHalfDay: boolean
    productivityScore: number
    notes: string | null
    taskTitle?: string | null
    taskType?: string | null
    isProductive?: boolean
}

interface WorkLogClientProps {
    userId: string
    workLogs: WorkLog[]
}

const LEAVE_TYPES = ['SICK', 'CASUAL', 'VACATION', 'WORK_FROM_HOME', 'HOLIDAY']

function ContributionHeatmap({ data }: { data: { date: Date; level: number }[] }) {
    // Create a grid of last 24 weeks (6 months)
    const weeks: number[][] = []
    for (let w = 0; w < 24; w++) {
        weeks.push(Array(7).fill(0))
    }

    const now = new Date()
    data.forEach(d => {
        const daysAgo = Math.floor((now.getTime() - new Date(d.date).getTime()) / (1000 * 60 * 60 * 24))
        if (daysAgo < 168) { // 24 weeks
            const week = Math.floor(daysAgo / 7)
            const day = daysAgo % 7
            if (weeks[23 - week]) {
                weeks[23 - week][6 - day] = d.level
            }
        }
    })

    return (
        <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-hide">
            {weeks.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-1 shrink-0">
                    {week.map((level, di) => (
                        <div
                            key={di}
                            className={cn(
                                "w-3 h-3 rounded-sm transition-colors duration-300",
                                level === 0 && "bg-zinc-800/50",
                                level === 1 && "bg-emerald-900/40",
                                level === 2 && "bg-emerald-700/60",
                                level === 3 && "bg-emerald-500/80",
                                level === 4 && "bg-emerald-400"
                            )}
                        />
                    ))}
                </div>
            ))}
        </div>
    )
}

export function WorkLogClient({ userId, workLogs }: WorkLogClientProps) {
    const router = useRouter()
    const [showForm, setShowForm] = useState(false)
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    const [hoursWorked, setHoursWorked] = useState('8')
    const [productivity, setProductivity] = useState(7)
    const [leaveType, setLeaveType] = useState<string | null>(null)
    const [isHalfDay, setIsHalfDay] = useState(false)
    const [notes, setNotes] = useState('')
    const [taskTitle, setTaskTitle] = useState('')
    const [taskType, setTaskType] = useState<string | null>(null)
    const handleSubmit = async () => {
        await logWorkDay(userId, {
            date: new Date(date),
            hoursWorked: parseFloat(hoursWorked),
            productivityScore: productivity,
            leaveType: leaveType as any,
            isHalfDay,
            notes: notes || undefined,
            taskTitle: taskTitle || undefined,
            taskType: taskType as any || undefined
        })
        setShowForm(false)
        setLeaveType(null)
        setIsHalfDay(false)
        setNotes('')
        setTaskTitle('')
        setTaskType(null)
        router.refresh()
    }

    // Calculate stats
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const thisMonthLogs = workLogs.filter(w => new Date(w.date) >= startOfMonth)

    // Updated stats with half-day calculation
    const leaveUnits = thisMonthLogs.reduce((acc, log) => {
        if (log.leaveType && log.leaveType !== 'WORK_FROM_HOME' && log.leaveType !== 'HOLIDAY') {
            return acc + (log.isHalfDay ? 0.5 : 1)
        }
        return acc
    }, 0)

    const daysWorked = thisMonthLogs.filter(w => !w.leaveType).length
    const totalHours = thisMonthLogs.reduce((sum, w) => sum + w.hoursWorked, 0)
    const avgProductivity = thisMonthLogs.length > 0
        ? (thisMonthLogs.reduce((sum, w) => sum + w.productivityScore, 0) / thisMonthLogs.length).toFixed(1)
        : '0'
    const highProductivityDays = workLogs.filter(w => w.productivityScore >= 8).length

    const heatmapData = workLogs.map(w => ({
        date: w.date,
        level: w.isProductive
            ? Math.max(1, Math.min(4, Math.floor(w.productivityScore / 2)))
            : 0
    }))
    return (
        <div className="main-with-sidebar space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-medium">Work Log</h1>
                    <p className="text-sm text-muted-foreground">Monitor productivity cycles and engineering impact.</p>
                </div>
                <Button onClick={() => setShowForm(true)} size="sm">
                    <Plus className="w-4 h-4 mr-1" /> Log Activity
                </Button>
            </div>

            {/* Heatmap Card */}
            <Card className="bento-card border-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-sm font-medium flex items-center justify-between">
                        <span className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4" strokeWidth={1.5} />
                            Productivity Heatmap
                        </span>
                        <span className="text-xs text-muted-foreground font-normal">Last 6 Months</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <ContributionHeatmap data={heatmapData} />
                    <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                                <span>High Performance</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-sm bg-zinc-800" />
                                <span>Inactive/Leave</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase tracking-widest">
                            <span>Less</span>
                            <div className="w-2 h-2 rounded-sm bg-zinc-800/50" />
                            <div className="w-2 h-2 rounded-sm bg-emerald-900/40" />
                            <div className="w-2 h-2 rounded-sm bg-emerald-700/60" />
                            <div className="w-2 h-2 rounded-sm bg-emerald-500/80" />
                            <div className="w-2 h-2 rounded-sm bg-emerald-400" />
                            <span>More</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: 'Active Days', value: daysWorked, icon: Calendar, color: 'text-foreground' },
                    { label: 'Leave Units', value: leaveUnits, icon: Coffee, color: 'text-rose-500' },
                    { label: 'Avg Efficiency', value: `${avgProductivity}/10`, icon: TrendingUp, color: 'text-emerald-500' },
                    { label: 'High Impact', value: highProductivityDays, icon: CheckCircle2, color: 'text-emerald-400' }
                ].map(stat => (
                    <Card key={stat.label} className="bento-card border-0 py-4">
                        <CardContent className="p-0 px-5">
                            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium mb-1">{stat.label}</p>
                            <div className="flex items-center justify-between">
                                <p className={cn("text-xl font-semibold tracking-tight", stat.color)}>{stat.value}</p>
                                <stat.icon className="w-4 h-4 text-muted-foreground/40" strokeWidth={1.5} />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Recent Activity List */}
            <div className="space-y-4">
                <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider px-2">Recent Logs</h2>
                <Card className="border-border/50 bg-card/40 backdrop-blur-sm overflow-hidden">
                    <CardContent className="p-0">
                        {workLogs.length === 0 ? (
                            <div className="p-12 text-center text-muted-foreground">
                                <Monitor className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                <p className="text-sm">No engineering logs found.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-border/50">
                                {workLogs.map(log => (
                                    <div key={log.id} className="group flex items-center justify-between p-4 px-6 hover:bg-accent/30 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className={cn(
                                                "w-9 h-9 rounded-lg flex items-center justify-center border",
                                                log.leaveType ? "bg-accent/50 border-border/50" : "bg-emerald-500/5 border-emerald-500/10"
                                            )}>
                                                {log.leaveType ? (
                                                    <Coffee className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                                                ) : (
                                                    <TrendingUp className="w-4 h-4 text-emerald-500" strokeWidth={1.5} />
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium">{formatDate(new Date(log.date))}</p>
                                                <div className="flex flex-col gap-1 mt-0.5">
                                                    <div className="flex items-center gap-2">
                                                        {log.leaveType && (
                                                            <Badge variant="secondary" className="text-[10px] font-normal h-4 py-0">{log.leaveType.replace('_', ' ')}</Badge>
                                                        )}
                                                        {!log.leaveType && (
                                                            <span className="text-xs text-muted-foreground">{log.hoursWorked}h focused work</span>
                                                        )}
                                                        {log.isProductive && log.leaveType && (
                                                            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[9px] font-medium h-4 py-0">Productive Day</Badge>
                                                        )}
                                                    </div>
                                                    {log.taskTitle && (
                                                        <div className="flex items-center gap-1.5 text-xs text-emerald-400/80">
                                                            <Plus className="w-3 h-3" />
                                                            <span className="font-medium">{log.taskTitle}</span>
                                                            {log.taskType && <span className="text-[10px] opacity-60 uppercase">({log.taskType.replace('_', ' ')})</span>}
                                                        </div>
                                                    )}
                                                    {log.notes && !log.taskTitle && (
                                                        <p className="text-xs text-muted-foreground opacity-50">• {log.notes}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        {!log.leaveType && (
                                            <div className="flex items-center gap-6">
                                                <div className="text-right">
                                                    <p className={cn(
                                                        "text-xs font-bold font-mono tracking-tighter",
                                                        log.productivityScore >= 8 ? "text-emerald-500" : "text-muted-foreground"
                                                    )}>
                                                        {log.productivityScore}/10
                                                    </p>
                                                    <p className="text-[10px] text-muted-foreground/50 uppercase">Score</p>
                                                </div>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <MoreVertical className="w-4 h-4 text-muted-foreground" />
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Add Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <Card className="w-full max-w-md border-border/50 shadow-2xl">
                        <CardHeader>
                            <CardTitle className="text-lg">Log Activity</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground uppercase">Date</label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={e => setDate(e.target.value)}
                                    className="w-full bg-zinc-900 text-white border border-zinc-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors [color-scheme:dark]"
                                />
                            </div>

                            <div className="space-y-1.5 p-3 bg-accent/20 rounded-lg border border-border/50">
                                <label className="text-xs font-medium text-muted-foreground uppercase block mb-2">Internal Leave?</label>
                                <div className="flex gap-1.5 flex-wrap">
                                    {LEAVE_TYPES.map(lt => (
                                        <button
                                            key={lt}
                                            type="button"
                                            onClick={() => setLeaveType(leaveType === lt ? null : lt)}
                                            className={cn(
                                                "px-2 py-1 rounded text-[10px] font-medium transition-all uppercase tracking-wider",
                                                leaveType === lt
                                                    ? "bg-rose-500/20 text-rose-500 border border-rose-500/30"
                                                    : "bg-background text-muted-foreground border border-border/50 hover:bg-accent"
                                            )}
                                        >
                                            {lt.replace('_', ' ')}
                                        </button>
                                    ))}
                                </div>
                                {leaveType && (
                                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border/30">
                                        <input
                                            type="checkbox"
                                            id="halfDay"
                                            checked={isHalfDay}
                                            onChange={(e) => setIsHalfDay(e.target.checked)}
                                            className="w-4 h-4 accent-rose-500"
                                        />
                                        <label htmlFor="halfDay" className="text-xs text-slate-400 font-medium cursor-pointer">
                                            Mark as Half-Day (0.5 Unit Deduction)
                                        </label>
                                    </div>
                                )}
                            </div>

                            {!leaveType && (
                                <>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-muted-foreground uppercase flex justify-between">
                                            <span>Focused Hours</span>
                                            <span className="font-mono">{hoursWorked}h</span>
                                        </label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="16"
                                            step="0.5"
                                            value={hoursWorked}
                                            onChange={e => setHoursWorked(e.target.value)}
                                            className="w-full accent-primary"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-muted-foreground uppercase flex justify-between">
                                            <span>Productivity Score</span>
                                            <span className="font-mono">{productivity}/10</span>
                                        </label>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={productivity}
                                            onChange={e => setProductivity(parseInt(e.target.value))}
                                            className="w-full accent-primary"
                                        />
                                    </div>
                                </>
                            )}

                            <div className="space-y-4 p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
                                <label className="text-xs font-medium text-emerald-500 uppercase block">Productive Task / Side Project</label>

                                <div className="space-y-1.5">
                                    <input
                                        type="text"
                                        value={taskTitle}
                                        onChange={e => setTaskTitle(e.target.value)}
                                        placeholder="What did you work on? (e.g. Portfolio)"
                                        className="w-full bg-zinc-900 text-white border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 hover:border-zinc-600 transition-colors placeholder:text-zinc-600"
                                    />
                                </div>

                                <div className="flex gap-1.5 flex-wrap">
                                    {['PROJECT', 'LEARNING', 'SIDE_HUSTLE', 'OPEN_SOURCE'].map(tt => (
                                        <button
                                            key={tt}
                                            type="button"
                                            onClick={() => setTaskType(taskType === tt ? null : tt)}
                                            className={cn(
                                                "px-2 py-1 rounded text-[9px] font-semibold transition-all uppercase tracking-wider",
                                                taskType === tt
                                                    ? "bg-emerald-500 text-white shadow-sm"
                                                    : "bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-zinc-700 hover:text-zinc-200"
                                            )}
                                        >
                                            {tt.replace('_', ' ')}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground uppercase">Notes</label>
                                <input
                                    type="text"
                                    value={notes}
                                    onChange={e => setNotes(e.target.value)}
                                    placeholder="Any other details..."
                                    className="w-full bg-zinc-900 text-white border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors placeholder:text-zinc-600"
                                />
                            </div>

                            <div className="flex gap-2 pt-4">
                                <Button onClick={() => setShowForm(false)} variant="outline" className="flex-1">
                                    Cancel
                                </Button>
                                <Button onClick={handleSubmit} className="flex-1">
                                    Commit Log
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
