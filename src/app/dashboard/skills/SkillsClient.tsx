'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    Plus,
    BookOpen,
    Clock,
    Target,
    Trash2,
    Zap,
    Award,
    TrendingUp,
    Brain,
    Code,
    Layout,
    Server,
    Database,
    Smartphone,
    Shield,
    Search
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { SkillLogForm } from '@/components/forms/SkillLogForm'
import { addOrUpdateSkill } from '@/actions/skills.actions'
import { cn } from '@/lib/utils'

interface Skill {
    id: string
    skillName: string
    category: string
    proficiency: number
    hoursLearned: number
    status: string
}

interface SkillsClientProps {
    userId: string
    skills: Skill[]
}

const CATEGORY_ICONS: Record<string, any> = {
    FRONTEND: Layout,
    BACKEND: Server,
    DEVOPS: Shield,
    DATABASE: Database,
    AI_ML: Brain,
    MOBILE: Smartphone,
    DESIGN: Award,
    SOFT_SKILLS: Zap,
    MANAGEMENT: TrendingUp,
    OTHER: Code
}

const STATUS_VARIANTS: Record<string, any> = {
    NOT_STARTED: "secondary",
    IN_PROGRESS: "warning",
    COMPLETED: "success",
    MASTERED: "default"
}

export function SkillsClient({ userId, skills }: SkillsClientProps) {
    const router = useRouter()
    const [showForm, setShowForm] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')

    const handleSubmit = async (data: any) => {
        await addOrUpdateSkill(userId, data)
        setShowForm(false)
        router.refresh()
    }

    const inProgress = skills.filter(s => s.status === 'IN_PROGRESS')
    const completed = skills.filter(s => s.status === 'COMPLETED' || s.status === 'MASTERED')
    const totalHours = skills.reduce((sum, s) => sum + s.hoursLearned, 0)

    const filteredSkills = skills.filter(s =>
        s.skillName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="main-with-sidebar space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-medium">Career Velocity</h1>
                    <p className="text-sm text-muted-foreground">Track skill acquisition and its impact on your market value.</p>
                </div>
                <Button onClick={() => setShowForm(true)} size="sm">
                    <Plus className="w-4 h-4 mr-1" /> Add Skill
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-lg bg-blue-500/10">
                                <BookOpen className="w-4 h-4 text-blue-500" strokeWidth={1.5} />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Active Learning</p>
                                <p className="text-lg font-semibold tracking-tight">{inProgress.length} Skills</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-lg bg-emerald-500/10">
                                <Clock className="w-4 h-4 text-emerald-500" strokeWidth={1.5} />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Focus Time</p>
                                <p className="text-lg font-semibold tracking-tight">{totalHours.toFixed(1)} Hours</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-lg bg-emerald-500/10">
                                < Award className="w-4 h-4 text-emerald-500" strokeWidth={1.5} />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Mastered</p>
                                <p className="text-lg font-semibold tracking-tight">{completed.length} Core Skills</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Skills Grid/List */}
            <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-4">
                        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Skill Inventory</h2>
                        <div className="relative group">
                            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search skills..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-8 pr-3 py-1 bg-accent/20 border border-border/50 rounded-full text-xs focus:outline-none focus:ring-1 focus:ring-primary w-40 group-hover:w-60 transition-all duration-300"
                            />
                        </div>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">{filteredSkills.length} Units</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredSkills.map(skill => {
                        const Icon = CATEGORY_ICONS[skill.category] || Code
                        return (
                            <Card key={skill.id} className="bento-card border-0 group transition-all duration-300">
                                <CardContent className="p-5">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center">
                                                <Icon className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-sm">{skill.skillName}</h3>
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{skill.category.replace('_', ' ')}</p>
                                            </div>
                                        </div>
                                        <Badge variant="outline" className="text-[10px] font-normal border-border/50 bg-accent/10">
                                            {skill.status.replace('_', ' ')}
                                        </Badge>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-muted-foreground">Proficiency</span>
                                            <span className="font-mono text-[10px] font-bold">{skill.proficiency * 10}%</span>
                                        </div>
                                        <div className="progress-slim">
                                            <div
                                                className={cn(
                                                    "progress-slim-fill",
                                                    skill.status === 'MASTERED' ? "bg-primary" : "bg-emerald-500"
                                                )}
                                                style={{ width: `${skill.proficiency * 10}%` }}
                                            />
                                        </div>
                                        <div className="flex items-center justify-between pt-1">
                                            <span className="text-[10px] text-muted-foreground uppercase">{skill.hoursLearned}h track record</span>
                                            <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <TrendingUp className="w-3 h-3 text-muted-foreground" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </div>

            {/* Add Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <Card className="w-full max-w-md border-border/50 shadow-2xl">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-lg">Add Competency</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <SkillLogForm onSubmit={handleSubmit} onClose={() => setShowForm(false)} />
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
