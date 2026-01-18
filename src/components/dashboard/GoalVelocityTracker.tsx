'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Target, TrendingUp, TrendingDown, Minus, Calendar, Zap, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GoalVelocity } from '@/actions/goal-velocity.actions'

interface GoalVelocityTrackerProps {
    goals: GoalVelocity[]
    className?: string
}

const velocityConfig = {
    ACCELERATING: {
        icon: TrendingUp,
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10 border-emerald-500/20',
        label: 'Accelerating'
    },
    STEADY: {
        icon: Minus,
        color: 'text-cyan-400',
        bg: 'bg-cyan-500/10 border-cyan-500/20',
        label: 'Steady'
    },
    SLOWING: {
        icon: TrendingDown,
        color: 'text-amber-400',
        bg: 'bg-amber-500/10 border-amber-500/20',
        label: 'Slowing'
    }
}

export function GoalVelocityTracker({ goals, className }: GoalVelocityTrackerProps) {
    if (goals.length === 0) {
        return (
            <div className={cn("premium-glass rounded-[2rem] border border-white/5 p-6", className)}>
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
                        <Target className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white">Goal Velocity</h3>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Progress Tracker</p>
                    </div>
                </div>
                <p className="text-sm text-zinc-500 text-center py-8">Add goals to your wishlist to track velocity</p>
            </div>
        )
    }

    return (
        <div className={cn("premium-glass rounded-[2rem] border border-white/5 p-6", className)}>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
                        <Target className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white">Goal Velocity</h3>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Progress Tracker</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-lg font-black text-white">₹{Math.round(goals[0]?.dailySavingsRate || 0)}</p>
                    <p className="text-[9px] text-zinc-500 font-bold uppercase">Daily Velocity</p>
                </div>
            </div>

            {/* Goals List */}
            <div className="space-y-4">
                {goals.slice(0, 3).map((goal, index) => (
                    <GoalCard key={goal.id} goal={goal} index={index} />
                ))}
            </div>
        </div>
    )
}

function GoalCard({ goal, index }: { goal: GoalVelocity; index: number }) {
    const config = velocityConfig[goal.velocity]
    const VelocityIcon = config.icon

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            month: 'short',
            day: 'numeric',
            year: goal.daysRemaining > 365 ? 'numeric' : undefined
        })
    }

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + index * 0.1 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/5"
        >
            {/* Goal Header */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-white truncate">{goal.itemName}</h4>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-bold text-zinc-500">
                            ₹{(goal.savedAmount / 1000).toFixed(1)}K / ₹{(goal.price / 1000).toFixed(1)}K
                        </span>
                        <span className={cn(
                            "flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-black uppercase border",
                            config.bg
                        )}>
                            <VelocityIcon className={cn("w-2.5 h-2.5", config.color)} />
                            <span className={config.color}>{config.label}</span>
                        </span>
                    </div>
                </div>
                <div className="text-right shrink-0 ml-3">
                    <div className="flex items-center gap-1 text-violet-400">
                        <Calendar className="w-3 h-3" />
                        <span className="text-xs font-bold">{formatDate(goal.estimatedDate)}</span>
                    </div>
                    <p className="text-[9px] text-zinc-500 font-bold">{goal.daysRemaining} days</p>
                </div>
            </div>

            {/* Progress Bar with Milestones */}
            <div className="relative">
                {/* Background Track */}
                <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${goal.progressPercent}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-500"
                    />
                </div>

                {/* Milestone Markers */}
                <div className="absolute top-0 left-0 right-0 h-2 flex items-center">
                    {goal.milestones.slice(0, 3).map((milestone) => (
                        <div
                            key={milestone.percent}
                            className={cn(
                                "absolute w-2 h-2 rounded-full border-2 transition-all",
                                milestone.reached
                                    ? "bg-emerald-500 border-emerald-400"
                                    : "bg-zinc-700 border-zinc-600"
                            )}
                            style={{ left: `${milestone.percent}%`, transform: 'translateX(-50%)' }}
                        />
                    ))}
                </div>
            </div>

            {/* Milestone Labels */}
            <div className="flex justify-between mt-2 text-[8px] font-bold text-zinc-600">
                <span>0%</span>
                {goal.milestones.slice(0, 3).map((milestone) => (
                    <span
                        key={milestone.percent}
                        className={milestone.reached ? 'text-emerald-500' : ''}
                    >
                        {milestone.percent}%
                    </span>
                ))}
                <span className={goal.progressPercent >= 100 ? 'text-emerald-500' : ''}>100%</span>
            </div>
        </motion.div>
    )
}
