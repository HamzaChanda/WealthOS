'use client'

import React from 'react'
import { motion } from 'framer-motion'
import {
    ShieldCheck,
    Zap,
    AlertTriangle,
    Infinity as InfinityIcon,
    Hourglass,
    Activity
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface RunwayMeterProps {
    data: {
        monthsOfRunway: number
        burnRate: number
        liquidCapital: number
        stabilityTier: string
        dailyBurn: number
    }
    className?: string
}

const TIER_CONFIG: Record<string, { color: string; bg: string; icon: any; label: string }> = {
    INVINCIBLE: { color: 'text-indigo-400', bg: 'bg-indigo-500/10', icon: InfinityIcon, label: 'Invincible' },
    FORTIFIED: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: ShieldCheck, label: 'Fortified' },
    STABLE: { color: 'text-emerald-400/80', bg: 'bg-emerald-500/5', icon: Zap, label: 'Stable' },
    SURVIVAL: { color: 'text-amber-400', bg: 'bg-amber-500/10', icon: Activity, label: 'Survival' },
    VULNERABLE: { color: 'text-rose-500', bg: 'bg-rose-500/10', icon: AlertTriangle, label: 'Vulnerable' }
}

export function RunwayMeter({ data, className }: RunwayMeterProps) {
    const config = TIER_CONFIG[data.stabilityTier] || TIER_CONFIG.VULNERABLE
    const Icon = config.icon

    // Progress for the radial meter (capped at 24 months for visualization)
    const progress = Math.min(100, (data.monthsOfRunway / 24) * 100)
    const radius = 45
    const circumference = 2 * Math.PI * radius
    const offset = circumference - (progress / 100) * circumference

    return (
        <div className={cn(
            "premium-glass p-8 rounded-[2.5rem] border border-white/5 relative overflow-hidden group",
            className
        )}>
            {/* Background Accent */}
            <div className={cn(
                "absolute -top-12 -right-12 w-32 h-32 blur-3xl rounded-full opacity-20 transition-all duration-1000 group-hover:opacity-40",
                config.bg
            )} />

            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] italic">Runway Engine</h3>
                    <p className="text-xl font-black text-white italic mt-1">Months of Freedom</p>
                </div>
                <div className={cn(
                    "px-4 py-2 rounded-xl border border-white/5 flex items-center gap-2",
                    config.bg,
                    config.color
                )}>
                    <Icon className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">{config.label}</span>
                </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-12">
                {/* Radial Meter */}
                <div className="relative w-40 h-40">
                    <svg className="w-full h-full transform -rotate-90">
                        {/* Background Circle */}
                        <circle
                            cx="80"
                            cy="80"
                            r={radius}
                            className="stroke-white/5"
                            strokeWidth="10"
                            fill="transparent"
                        />
                        {/* Progress Circle */}
                        <motion.circle
                            cx="80"
                            cy="80"
                            r={radius}
                            initial={{ strokeDashoffset: circumference }}
                            animate={{ strokeDashoffset: offset }}
                            transition={{ duration: 2, ease: "easeOut" }}
                            stroke="currentColor"
                            strokeWidth="10"
                            strokeDasharray={circumference}
                            strokeLinecap="round"
                            fill="transparent"
                            className={cn(config.color, "transition-colors duration-500")}
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-black text-white italic">{isNaN(data.monthsOfRunway) ? 0 : data.monthsOfRunway}</span>
                        <span className="text-[9px] font-black text-zinc-500 uppercase tracking-tighter">Months</span>
                    </div>
                </div>

                {/* Data Points */}
                <div className="flex-1 w-full space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                            <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mb-1">Burn Rate</p>
                            <p className="text-lg font-black text-zinc-300 italic">₹{(data.burnRate / 1000).toFixed(1)}k<span className="text-[10px] text-zinc-500 not-italic ml-1">/mo</span></p>
                        </div>
                        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                            <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mb-1">Daily Pulse</p>
                            <p className="text-lg font-black text-zinc-300 italic">₹{data.dailyBurn}<span className="text-[10px] text-zinc-500 not-italic ml-1">/day</span></p>
                        </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-zinc-500/5 border border-white/5 flex items-center gap-3">
                        <Hourglass className="w-5 h-5 text-indigo-400" />
                        <div>
                            <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Liquid Capital</p>
                            <p className="text-xs font-bold text-white uppercase tracking-tight">₹{(data.liquidCapital / 100000).toFixed(1)}L <span className="text-zinc-500 text-[10px] font-medium">Accessible Now</span></p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Strategy Hint */}
            <div className="mt-8 pt-6 border-t border-white/5">
                <p className="text-[10px] font-bold text-zinc-600 uppercase leading-relaxed text-center group-hover:text-zinc-400 transition-colors">
                    Increasing your <span className="text-emerald-400 italic">Liquid Capital</span> or reducing your <span className="text-rose-400 italic">Daily Pulse</span> extends your invincibility timeline.
                </p>
            </div>
        </div>
    )
}
