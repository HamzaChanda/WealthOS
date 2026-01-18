'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BarChart3, TrendingUp, ArrowUpRight, PieChart } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { motion } from 'framer-motion'
import { useMemo } from 'react'

interface AnalyticsClientProps {
    transactions: any[]
    skills: any[]
    workLogs: any[]
    monthlySalary: number
    taxRate: number
}

export function AnalyticsClient({
    transactions,
    skills,
    workLogs,
    monthlySalary,
    taxRate
}: AnalyticsClientProps) {

    // Calculate metrics
    const { monthlyData, categoryBreakdown, totalSpent, stats } = useMemo(() => {
        const afterTaxSalary = monthlySalary * (1 - taxRate / 100)

        // Rolling 6 months
        const now = new Date()
        const data: Record<string, { income: number; expense: number; monthName: string }> = {}
        const categories: Record<string, number> = {}

        // Helper to generate consistent keys (YYYY-MM) based on local time
        // This ensures Jan 1st Local Time (Bucket) matches Jan 15th Local Time (Tx)
        const getKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

        // Initialize months
        for (let i = 5; i >= 0; i--) {
            // Create date at 1st of month, Local Time
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
            const key = getKey(d)
            const name = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })

            // Calculate deductions
            const monthStart = new Date(d.getFullYear(), d.getMonth(), 1)
            const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0)
            const daysInMonth = monthEnd.getDate()

            const logs = workLogs.filter(log => {
                const logDate = new Date(log.date)
                return logDate >= monthStart && logDate <= monthEnd
            })

            const leaveUnits = logs.reduce((acc: number, log: any) => {
                if (log.leaveType && log.leaveType !== 'WORK_FROM_HOME' && log.leaveType !== 'HOLIDAY') {
                    return acc + (log.isHalfDay ? 0.5 : 1)
                }
                return acc
            }, 0)

            const dailyRate = afterTaxSalary / daysInMonth
            const netSalary = Math.max(0, afterTaxSalary - (leaveUnits * dailyRate))

            data[key] = { income: netSalary, expense: 0, monthName: name }
        }

        // Process Transactions
        transactions.forEach(tx => {
            const d = new Date(tx.date)
            const key = getKey(d)

            if (data[key]) {
                if (tx.type === 'INCOME') {
                    data[key].income += tx.amount
                } else if (tx.type === 'EXPENSE') {
                    data[key].expense += tx.amount
                    categories[tx.category] = (categories[tx.category] || 0) + tx.amount
                }
            } else {
                console.warn("Transaction date matched no bucket:", key, tx.date)
            }
        })

        const spent = Object.values(categories).reduce((a, b) => a + b, 0)

        // Wrapper stats
        const totalHours = skills.reduce((sum, s) => sum + s.hoursLearned, 0)
        const productiveLogs = workLogs.filter(w => !w.leaveType)
        const avgProd = productiveLogs.length > 0
            ? (productiveLogs.reduce((sum: number, w: any) => sum + w.productivityScore, 0) / productiveLogs.length).toFixed(1)
            : '0'

        return {
            monthlyData: Object.values(data),
            categoryBreakdown: categories,
            totalSpent: spent,
            stats: {
                totalHours,
                avgProd
            }
        }
    }, [transactions, skills, workLogs, monthlySalary, taxRate])

    // Find max value for scaling, ensure at least 1 to avoid div by zero
    const maxVal = Math.max(...monthlyData.flatMap(d => [d.income, d.expense]), 100)

    return (
        <div className="main-with-sidebar space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-medium text-white">Analytics</h1>
                    <p className="text-sm text-slate-400">Detailed insights into capital distribution and growth velocity.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] uppercase font-medium bg-emerald-500/10 text-emerald-400 border-emerald-500/20">Last 6 Months</Badge>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Financial Delta Chart */}
                <Card className="bento-card bento-span-12 lg:col-span-8 border-0 bg-zinc-900/50">
                    <CardHeader className="pb-8">
                        <CardTitle className="text-sm font-medium flex items-center justify-between text-slate-300">
                            <span className="flex items-center gap-2">
                                <BarChart3 className="w-4 h-4 text-indigo-400" strokeWidth={1.5} />
                                Financial Delta
                            </span>
                            <div className="flex gap-4 text-[10px] uppercase tracking-widest font-medium">
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                    <span className="text-emerald-400">Income</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]" />
                                    <span className="text-rose-400">Expenses</span>
                                </div>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-48 flex items-end justify-between gap-4">
                            {monthlyData.map((d, i) => (
                                <div key={i} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                                    {/* Tooltip */}
                                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-zinc-800 text-[10px] p-2 rounded border border-zinc-700 pointer-events-none whitespace-nowrap z-10 shadow-xl">
                                        <div className="text-emerald-400 font-medium">In: {formatCurrency(d.income)}</div>
                                        {d.expense > 0 && <div className="text-rose-400 font-medium">Out: {formatCurrency(d.expense)}</div>}
                                    </div>

                                    <div className="w-full flex justify-center gap-1 h-[85%] items-end">
                                        {/* Income Bar */}
                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: `${Math.max(1, (d.income / maxVal) * 100)}%` }} // Min height 1% for visibility
                                            transition={{ duration: 0.5, delay: i * 0.1 }}
                                            className="w-3 bg-emerald-500/80 rounded-t-sm hover:bg-emerald-400 transition-colors shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                                        />
                                        {/* Expense Bar */}
                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: `${Math.max(0, (d.expense / maxVal) * 100)}%` }}
                                            transition={{ duration: 0.5, delay: i * 0.1 + 0.05 }}
                                            className="w-3 bg-rose-500/80 rounded-t-sm hover:bg-rose-400 transition-colors shadow-[0_0_10px_rgba(244,63,94,0.2)]"
                                        />
                                    </div>
                                    <p className="text-[10px] text-slate-500 mt-3 font-mono uppercase truncate w-full text-center">{d.monthName}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Resource Allocation */}
                <Card className="bento-card bento-span-12 lg:col-span-4 border-0 bg-zinc-900/50">
                    <CardHeader className="pb-6">
                        <CardTitle className="text-sm font-medium flex items-center gap-2 text-slate-300">
                            <PieChart className="w-4 h-4 text-purple-400" strokeWidth={1.5} />
                            Resource Allocation
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        {Object.entries(categoryBreakdown)
                            .sort((a, b) => b[1] - a[1]) // Sort desc
                            .slice(0, 5)
                            .map(([cat, amount], idx) => (
                                <motion.div
                                    key={cat}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="space-y-1.5"
                                >
                                    <div className="flex justify-between text-xs font-medium">
                                        <span className="text-slate-400 uppercase tracking-wider text-[10px]">{cat.replace('_', ' ')}</span>
                                        <span className="font-mono text-white">{((amount / totalSpent) * 100).toFixed(0)}%</span>
                                    </div>
                                    <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(amount / totalSpent) * 100}%` }}
                                            transition={{ duration: 0.8, ease: "easeOut" }}
                                            className="h-full bg-gradient-to-r from-purple-600 to-indigo-500 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.4)]"
                                        />
                                    </div>
                                </motion.div>
                            ))}

                        {Object.keys(categoryBreakdown).length === 0 && (
                            <div className="py-12 text-center text-slate-600">
                                <PieChart className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                <p className="text-[10px] uppercase tracking-widest font-medium">No spectral data detected</p>
                                <p className="text-[10px] mt-1 text-slate-700">Add expenses to visualize distribution</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Career Velocity */}
                <Card className="bento-card bento-span-12 lg:col-span-12 border-0 bg-zinc-900/50">
                    <CardHeader className="pb-6">
                        <CardTitle className="text-sm font-medium flex items-center gap-2 text-emerald-400">
                            <TrendingUp className="w-4 h-4" strokeWidth={1.5} />
                            Career Correlation
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                            <div className="space-y-1">
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest">Skill Multiplier</p>
                                <p className="text-2xl font-bold tracking-tighter text-white">{(stats.totalHours * 1).toFixed(0)} Points</p>
                                <p className="text-[10px] text-emerald-500 flex items-center gap-1">
                                    <ArrowUpRight className="w-3 h-3" /> Growth Metric
                                </p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest">Efficiency Index</p>
                                <p className="text-2xl font-bold tracking-tighter text-white">{stats.avgProd}/10</p>
                                <p className="text-[10px] text-amber-500 flex items-center gap-1">
                                    {parseFloat(stats.avgProd) > 8 ? "Peak Flow State" : "Standard Output"}
                                </p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest">Focus Retention</p>
                                <p className="text-2xl font-bold tracking-tighter text-white">{stats.totalHours > 0 ? (stats.totalHours / 168 * 100).toFixed(1) : 0}%</p>
                                <p className="text-[10px] text-slate-500">Weekly Average</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest">Opportunity Cost</p>
                                <p className="text-2xl font-bold tracking-tighter text-rose-500">{formatCurrency(totalSpent / (stats.totalHours || 1))}</p>
                                <p className="text-[10px] text-slate-500">Per Learning Hour</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

            </div>
        </div>
    )
}
