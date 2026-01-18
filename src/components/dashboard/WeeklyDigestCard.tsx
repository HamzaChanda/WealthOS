'use client'

import { motion } from 'framer-motion'
import {
    Mail,
    TrendingUp,
    TrendingDown,
    Minus,
    PiggyBank,
    AlertTriangle,
    Lightbulb,
    Target,
    ArrowRight,
    Sparkles
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { WeeklyDigest } from '@/actions/statement-parser.actions'

interface WeeklyDigestCardProps {
    digest: WeeklyDigest
}

export default function WeeklyDigestCard({ digest }: WeeklyDigestCardProps) {
    const formatCurrency = (num: number) => `₹${num.toLocaleString()}`
    const formatDate = (date: Date) => new Date(date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })

    const TrendIcon = digest.runwayChange.trend === 'UP'
        ? TrendingUp
        : digest.runwayChange.trend === 'DOWN'
            ? TrendingDown
            : Minus

    const trendColor = digest.runwayChange.trend === 'UP'
        ? 'text-emerald-400'
        : digest.runwayChange.trend === 'DOWN'
            ? 'text-rose-400'
            : 'text-zinc-400'

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20"
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                        <Mail className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-white">Weekly Digest</h3>
                        <p className="text-sm text-zinc-500">
                            {formatDate(digest.period.start)} - {formatDate(digest.period.end)}
                        </p>
                    </div>
                </div>
                <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10">
                    <span className="text-xs text-zinc-400">This Week</span>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="p-3 rounded-xl bg-white/5 text-center">
                    <p className="text-xs text-zinc-500 mb-1">Income</p>
                    <p className="font-bold text-emerald-400">{formatCurrency(digest.totalIncome)}</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 text-center">
                    <p className="text-xs text-zinc-500 mb-1">Expenses</p>
                    <p className="font-bold text-rose-400">{formatCurrency(digest.totalExpenses)}</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 text-center">
                    <p className="text-xs text-zinc-500 mb-1">Net Saved</p>
                    <p className={cn('font-bold', digest.netSavings >= 0 ? 'text-emerald-400' : 'text-rose-400')}>
                        {formatCurrency(Math.abs(digest.netSavings))}
                    </p>
                </div>
            </div>

            {/* Savings Rate */}
            <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-zinc-400">Savings Rate</span>
                    <span className={cn(
                        'font-bold',
                        digest.savingsRate >= 30 ? 'text-emerald-400' :
                            digest.savingsRate >= 15 ? 'text-amber-400' : 'text-rose-400'
                    )}>
                        {digest.savingsRate.toFixed(0)}%
                    </span>
                </div>
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, digest.savingsRate)}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className={cn(
                            'h-full rounded-full',
                            digest.savingsRate >= 30 ? 'bg-emerald-500' :
                                digest.savingsRate >= 15 ? 'bg-amber-500' : 'bg-rose-500'
                        )}
                    />
                </div>
            </div>

            {/* Runway Change */}
            <div className="p-3 rounded-xl bg-white/5 mb-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <PiggyBank className="w-4 h-4 text-zinc-400" />
                        <span className="text-sm text-zinc-400">Runway</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-zinc-500">{digest.runwayChange.previous}mo</span>
                        <ArrowRight className="w-3 h-3 text-zinc-600" />
                        <span className="font-bold text-white">{digest.runwayChange.current}mo</span>
                        <TrendIcon className={cn('w-4 h-4', trendColor)} />
                    </div>
                </div>
            </div>

            {/* Top Categories */}
            {digest.topExpenseCategories.length > 0 && (
                <div className="mb-6">
                    <p className="text-sm text-zinc-400 mb-3">Top Spending</p>
                    <div className="space-y-2">
                        {digest.topExpenseCategories.slice(0, 3).map((cat, i) => (
                            <div key={cat.category} className="flex items-center justify-between">
                                <span className="text-sm text-white">{cat.category.toLowerCase()}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-zinc-500">{cat.percentage.toFixed(0)}%</span>
                                    <span className="font-medium text-zinc-300">{formatCurrency(cat.amount)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Anomalies */}
            {digest.anomalies.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 mb-6">
                    <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                        <span className="text-sm font-medium text-amber-400">Unusual Spending</span>
                    </div>
                    {digest.anomalies.map((a, i) => (
                        <p key={i} className="text-xs text-amber-300/80">
                            {a.description.slice(0, 30)}... - {formatCurrency(a.amount)}
                        </p>
                    ))}
                </div>
            )}

            {/* Goal Progress */}
            {digest.goalProgress.length > 0 && (
                <div className="mb-6">
                    <div className="flex items-center gap-2 mb-3">
                        <Target className="w-4 h-4 text-blue-400" />
                        <span className="text-sm text-zinc-400">Goal Progress</span>
                    </div>
                    {digest.goalProgress.slice(0, 2).map((goal, i) => (
                        <div key={i} className="flex items-center justify-between mb-2">
                            <span className="text-sm text-white truncate max-w-[150px]">{goal.name}</span>
                            <div className="flex items-center gap-2">
                                <div className="w-20 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-blue-500 rounded-full"
                                        style={{ width: `${Math.min(100, goal.progress)}%` }}
                                    />
                                </div>
                                <span className="text-xs text-zinc-500">{goal.daysToGoal}d</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Tips */}
            {digest.tips.length > 0 && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                        <p className="text-xs text-emerald-300">{digest.tips[0]}</p>
                    </div>
                </div>
            )}
        </motion.div>
    )
}
