'use client'

import React from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
    Zap,
    AlertTriangle,
    Target,
    BookOpen,
    Shield,
    CheckCircle,
    ArrowRight,
    Sparkles,
    Brain
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { WeeklyBrief, BriefInsight } from '@/actions/coaching.actions'

interface CommandBriefProps {
    brief: WeeklyBrief
    className?: string
}

const iconMap: Record<string, any> = {
    Zap,
    AlertTriangle,
    Target,
    BookOpen,
    Shield,
    CheckCircle
}

const statusColors = {
    OPTIMAL: 'from-emerald-500 to-teal-600',
    STEADY: 'from-indigo-500 to-violet-600',
    CAUTION: 'from-amber-500 to-orange-600',
    RECOVERY: 'from-rose-500 to-red-600'
}

const statusBg = {
    OPTIMAL: 'bg-emerald-500/10 border-emerald-500/20',
    STEADY: 'bg-indigo-500/10 border-indigo-500/20',
    CAUTION: 'bg-amber-500/10 border-amber-500/20',
    RECOVERY: 'bg-rose-500/10 border-rose-500/20'
}

const insightStyles = {
    OPPORTUNITY: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    WARNING: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    MILESTONE: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
    ACTION: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
}

export function CommandBrief({ brief, className }: CommandBriefProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                "premium-glass rounded-[2rem] border border-white/5 overflow-hidden",
                className
            )}
        >
            {/* Header */}
            <div className="p-6 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className={cn(
                            "absolute inset-0 blur-xl opacity-40 rounded-2xl scale-150 bg-gradient-to-br",
                            statusColors[brief.status]
                        )} />
                        <div className={cn(
                            "relative w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br shadow-lg",
                            statusColors[brief.status]
                        )}>
                            <Brain className="w-6 h-6 text-white" />
                        </div>
                    </div>
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="text-xl font-black text-white">{brief.greeting}</h2>
                            <span className={cn(
                                "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border",
                                statusBg[brief.status]
                            )}>
                                <span className={cn(
                                    "bg-gradient-to-r bg-clip-text text-transparent",
                                    statusColors[brief.status]
                                )}>
                                    {brief.status}
                                </span>
                            </span>
                        </div>
                        <p className="text-sm text-zinc-400 mt-1">{brief.statusMessage}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-zinc-600">
                    <Sparkles className="w-3 h-3" />
                    <span className="text-[9px] font-bold uppercase tracking-widest">
                        Neural Brief • {new Date(brief.generatedAt).toLocaleDateString('en-GB')}
                    </span>
                </div>
            </div>

            {/* Insights Grid */}
            <div className="p-6 pt-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                {brief.insights.map((insight, index) => (
                    <InsightCard key={insight.id} insight={insight} index={index} />
                ))}
            </div>
        </motion.div>
    )
}

function InsightCard({ insight, index }: { insight: BriefInsight; index: number }) {
    const Icon = iconMap[insight.icon] || Zap

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.1 }}
            className={cn(
                "p-5 rounded-2xl border transition-all duration-300 hover:scale-[1.02] group",
                insightStyles[insight.type]
            )}
        >
            <div className="flex items-start gap-3">
                <div className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center shrink-0",
                    insight.type === 'OPPORTUNITY' ? 'bg-emerald-500/20' :
                        insight.type === 'WARNING' ? 'bg-amber-500/20' :
                            insight.type === 'MILESTONE' ? 'bg-indigo-500/20' :
                                'bg-cyan-500/20'
                )}>
                    <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-2 flex-1">
                    <h4 className="text-sm font-bold text-white">{insight.title}</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">{insight.description}</p>
                    {insight.impact && (
                        <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-tight">
                            {insight.impact}
                        </p>
                    )}
                </div>
            </div>

            {insight.ctaHref && insight.ctaLabel && (
                <Link
                    href={insight.ctaHref}
                    className="mt-4 flex items-center justify-between py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group/cta"
                >
                    <span className="text-[10px] font-bold text-white uppercase tracking-widest">
                        {insight.ctaLabel}
                    </span>
                    <ArrowRight className="w-3 h-3 text-zinc-500 group-hover/cta:text-white group-hover/cta:translate-x-1 transition-all" />
                </Link>
            )}
        </motion.div>
    )
}
