'use client'

import React from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { TrendingUp, Zap, Target, ChevronRight, Crown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MarketPulse } from '@/actions/market.actions'

interface MarketPulsarProps {
    data: MarketPulse
    className?: string
}

const tierColors: Record<string, string> = {
    zinc: 'from-zinc-500 to-zinc-600',
    blue: 'from-blue-500 to-blue-600',
    indigo: 'from-indigo-500 to-violet-600',
    violet: 'from-violet-500 to-purple-600',
    amber: 'from-amber-500 to-orange-600'
}

const tierBg: Record<string, string> = {
    zinc: 'bg-zinc-500/10 border-zinc-500/20',
    blue: 'bg-blue-500/10 border-blue-500/20',
    indigo: 'bg-indigo-500/10 border-indigo-500/20',
    violet: 'bg-violet-500/10 border-violet-500/20',
    amber: 'bg-amber-500/10 border-amber-500/20'
}

export function MarketPulsar({ data, className }: MarketPulsarProps) {
    const circumference = 2 * Math.PI * 45
    const progress = (data.percentile / 100) * circumference

    return (
        <div className={cn(
            "premium-glass rounded-[2rem] border border-white/5 p-6",
            className
        )}>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg">
                        <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white">Market Pulsar</h3>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Global Salary Rank</p>
                    </div>
                </div>
                <div className={cn(
                    "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border",
                    tierBg[data.tier.color]
                )}>
                    <span className={cn(
                        "bg-gradient-to-r bg-clip-text text-transparent",
                        tierColors[data.tier.color]
                    )}>
                        {data.tier.label}
                    </span>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-2 gap-6">
                {/* Circular Gauge */}
                <div className="flex flex-col items-center justify-center">
                    <div className="relative w-28 h-28">
                        {/* Background Circle */}
                        <svg className="w-full h-full -rotate-90">
                            <circle
                                cx="56"
                                cy="56"
                                r="45"
                                strokeWidth="8"
                                stroke="rgb(39 39 42 / 0.5)"
                                fill="none"
                            />
                            {/* Progress Circle */}
                            <motion.circle
                                cx="56"
                                cy="56"
                                r="45"
                                strokeWidth="8"
                                stroke="url(#gaugeGradient)"
                                fill="none"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                initial={{ strokeDashoffset: circumference }}
                                animate={{ strokeDashoffset: circumference - progress }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                            />
                            <defs>
                                <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#06b6d4" />
                                    <stop offset="100%" stopColor="#3b82f6" />
                                </linearGradient>
                            </defs>
                        </svg>
                        {/* Center Text */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-2xl font-black text-white">{data.percentile}</span>
                            <span className="text-[9px] font-bold text-zinc-500 uppercase">Percentile</span>
                        </div>
                    </div>
                    <p className="text-[10px] text-zinc-500 text-center mt-2">
                        Top {100 - data.percentile}% of engineers
                    </p>
                </div>

                {/* Stats */}
                <div className="space-y-4">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                        <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">Your CTC</p>
                        <p className="text-lg font-black text-white">₹{(data.currentCTC / 100000).toFixed(1)}L</p>
                    </div>
                    <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                        <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">Market Median</p>
                        <p className="text-lg font-black text-cyan-400">₹{(data.marketMedian / 100000).toFixed(1)}L</p>
                    </div>
                    {data.gapToNextTier > 0 && (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                            <p className="text-[9px] font-bold text-amber-500/60 uppercase mb-1">Gap to {data.nextTierLabel}</p>
                            <p className="text-lg font-black text-amber-400">+₹{(data.gapToNextTier / 100000).toFixed(1)}L</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Comparison Text */}
            <p className="text-xs text-zinc-400 mt-6 leading-relaxed">
                {data.comparisonText}
            </p>

            {/* Skill Recommendations */}
            {data.recommendations.length > 0 && (
                <div className="mt-6 pt-4 border-t border-white/5">
                    <div className="flex items-center gap-2 mb-3">
                        <Crown className="w-3 h-3 text-amber-400" />
                        <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">High-ROI Skills</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {data.recommendations.map((rec) => (
                            <Link
                                key={rec.skill}
                                href="/dashboard/skills"
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group"
                            >
                                <Zap className="w-3 h-3 text-cyan-400" />
                                <span className="text-xs font-medium text-white">{rec.skill}</span>
                                <span className="text-[9px] font-bold text-emerald-400">+{rec.roiBoost}%</span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
