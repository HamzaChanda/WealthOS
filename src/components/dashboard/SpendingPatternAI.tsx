'use client'

import React from 'react'
import { motion } from 'framer-motion'
import {
    Brain,
    TrendingUp,
    TrendingDown,
    AlertTriangle,
    Lightbulb,
    Calendar,
    Activity,
    ShieldCheck,
    ShieldAlert
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { SpendingAIAnalysis, SpendingAnomaly, BudgetSuggestion } from '@/actions/spending-ai.actions'

interface SpendingPatternAIProps {
    data: SpendingAIAnalysis
    className?: string
}

const statusConfig = {
    ON_TRACK: { color: 'from-emerald-500 to-teal-600', bg: 'bg-emerald-500/10 border-emerald-500/20', icon: ShieldCheck },
    WARNING: { color: 'from-amber-500 to-orange-600', bg: 'bg-amber-500/10 border-amber-500/20', icon: ShieldAlert },
    CRITICAL: { color: 'from-rose-500 to-red-600', bg: 'bg-rose-500/10 border-rose-500/20', icon: AlertTriangle }
}

const severityColors = {
    HIGH: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
    MEDIUM: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    LOW: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
}

const suggestionIcons = {
    CUT: TrendingDown,
    SHIFT: Activity,
    SAVE: TrendingUp,
    WATCH: AlertTriangle
}

export function SpendingPatternAI({ data, className }: SpendingPatternAIProps) {
    const config = statusConfig[data.prediction.status]
    const StatusIcon = config.icon

    return (
        <div className={cn(
            "premium-glass rounded-[2rem] border border-white/5 p-6",
            className
        )}>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className={cn(
                            "absolute inset-0 blur-xl opacity-40 rounded-2xl scale-150 bg-gradient-to-br",
                            config.color
                        )} />
                        <div className={cn(
                            "relative w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br shadow-lg",
                            config.color
                        )}>
                            <Brain className="w-5 h-5 text-white" />
                        </div>
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white">Spending AI</h3>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Pattern Analysis</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase border",
                        config.bg
                    )}>
                        <StatusIcon className="w-3 h-3" />
                        <span>{data.prediction.status.replace('_', ' ')}</span>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                        <span className={cn(
                            "text-sm font-black",
                            data.healthScore >= 70 ? 'text-emerald-400' :
                                data.healthScore >= 40 ? 'text-amber-400' : 'text-rose-400'
                        )}>{data.healthScore}</span>
                    </div>
                </div>
            </div>

            {/* Prediction Card */}
            <div className={cn(
                "p-4 rounded-2xl border mb-4",
                config.bg
            )}>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">Projected Balance</p>
                        <p className={cn(
                            "text-2xl font-black",
                            data.prediction.projectedEndBalance >= 0 ? 'text-white' : 'text-rose-400'
                        )}>
                            {data.prediction.projectedEndBalance >= 0 ? '₹' : '-₹'}
                            {Math.abs(data.prediction.projectedEndBalance).toLocaleString()}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">Daily Burn Rate</p>
                        <p className="text-lg font-bold text-white">₹{data.prediction.burnRate.toLocaleString()}/day</p>
                    </div>
                </div>
                <p className="text-xs text-zinc-400 mt-3">{data.prediction.statusMessage}</p>
            </div>

            {/* Pattern Insights */}
            <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-2 mb-1">
                        <Calendar className="w-3 h-3 text-indigo-400" />
                        <span className="text-[9px] font-bold text-zinc-500 uppercase">Peak Spending</span>
                    </div>
                    <p className="text-sm font-bold text-white">{data.pattern.peakDay}</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-2 mb-1">
                        <Activity className="w-3 h-3 text-cyan-400" />
                        <span className="text-[9px] font-bold text-zinc-500 uppercase">Weekend vs Weekday</span>
                    </div>
                    <p className={cn(
                        "text-sm font-bold",
                        data.pattern.weekendSpendingRatio > 120 ? 'text-amber-400' : 'text-emerald-400'
                    )}>
                        {data.pattern.weekendSpendingRatio}% {data.pattern.weekendSpendingRatio > 100 ? '↑' : '↓'}
                    </p>
                </div>
            </div>

            {/* Anomalies */}
            {data.anomalies.length > 0 && (
                <div className="mb-4">
                    <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                        <AlertTriangle className="w-3 h-3 text-amber-400" />
                        Spending Anomalies
                    </p>
                    <div className="space-y-2">
                        {data.anomalies.slice(0, 2).map((anomaly, i) => (
                            <AnomalyCard key={i} anomaly={anomaly} index={i} />
                        ))}
                    </div>
                </div>
            )}

            {/* Suggestions */}
            {data.suggestions.length > 0 && (
                <div>
                    <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Lightbulb className="w-3 h-3 text-cyan-400" />
                        Smart Suggestions
                    </p>
                    <div className="space-y-2">
                        {data.suggestions.slice(0, 2).map((suggestion, i) => (
                            <SuggestionCard key={suggestion.id} suggestion={suggestion} index={i} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

function AnomalyCard({ anomaly, index }: { anomaly: SpendingAnomaly; index: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
                "p-3 rounded-xl border flex items-center justify-between",
                severityColors[anomaly.severity]
            )}
        >
            <div>
                <p className="text-xs font-bold text-white">{anomaly.category}</p>
                <p className="text-[10px] text-zinc-400">+{anomaly.deviationPercent}% above normal</p>
            </div>
            <div className="text-right">
                <p className="text-sm font-bold text-white">₹{anomaly.currentAmount.toLocaleString()}</p>
                <p className="text-[9px] text-zinc-500">vs ₹{Math.round(anomaly.averageAmount).toLocaleString()}</p>
            </div>
        </motion.div>
    )
}

function SuggestionCard({ suggestion, index }: { suggestion: BudgetSuggestion; index: number }) {
    const Icon = suggestionIcons[suggestion.type]

    return (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
            className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20"
        >
            <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/20 flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5 text-indigo-400" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white">{suggestion.title}</p>
                    <p className="text-[10px] text-zinc-400 leading-relaxed">{suggestion.description}</p>
                </div>
                {suggestion.potentialSavings > 0 && (
                    <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-emerald-400">+₹{suggestion.potentialSavings.toLocaleString()}</p>
                        <p className="text-[8px] text-zinc-500">potential</p>
                    </div>
                )}
            </div>
        </motion.div>
    )
}
