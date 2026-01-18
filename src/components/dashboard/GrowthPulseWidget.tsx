'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Rocket, ChevronRight, Zap, Target, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { RoadmapData } from '@/types'

interface GrowthPulseWidgetProps {
    data: RoadmapData
    className?: string
}

export function GrowthPulseWidget({ data, className }: GrowthPulseWidgetProps) {
    const router = useRouter()

    // Find highest progress IN_PROGRESS skill
    const activeSkill = data.nodes
        .filter(n => n.status === 'IN_PROGRESS')
        .sort((a, b) => b.progress - a.progress)[0]

    const nextMilestone = data.nextHighImpactSkill

    return (
        <div className={cn(
            "premium-glass p-6 rounded-[2rem] border border-white/5 relative overflow-hidden group h-full flex flex-col justify-between",
            className
        )}>
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-[50px] pointer-events-none group-hover:bg-indigo-500/20 transition-colors" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                            <Rocket className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-white uppercase tracking-wider">Growth Pulse</h3>
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-tight">Active Acceleration</p>
                        </div>
                    </div>
                </div>

                {activeSkill ? (
                    <div className="space-y-4">
                        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-[9px] font-black uppercase text-zinc-500 tracking-widest mb-1">Current Pursuit</p>
                                    <h4 className="text-sm font-bold text-white">{activeSkill.name}</h4>
                                </div>
                                <div className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                                    <span className="text-[9px] font-black text-emerald-400">+{Math.round(activeSkill.salaryUplift / 1000)}K Raise</span>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex justify-between text-[10px] font-bold">
                                    <span className="text-zinc-500">Mastery Progress</span>
                                    <span className="text-indigo-400">{activeSkill.progress}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${activeSkill.progress}%` }}
                                        className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="p-8 text-center space-y-3 bg-white/[0.01] border border-dashed border-white/5 rounded-2xl">
                        <Zap className="w-6 h-6 text-zinc-700 mx-auto" />
                        <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest leading-relaxed"> No Active Pursuit.<br />Unlock your potential.</p>
                    </div>
                )}

                {nextMilestone && (
                    <div className="flex items-center gap-3 px-1">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                            <Target className="w-4 h-4 text-amber-500" />
                        </div>
                        <div>
                            <p className="text-[8px] font-black uppercase text-zinc-600 tracking-widest">Next High Impact</p>
                            <p className="text-[11px] font-bold text-amber-500/80">{nextMilestone.name}</p>
                        </div>
                    </div>
                )}
            </div>

            <Button
                onClick={() => router.push('/dashboard/roadmap')}
                className="w-full mt-6 bg-white/[0.03] hover:bg-white/[0.08] text-white border border-white/5 rounded-xl h-12 flex items-center justify-center gap-2 group/btn transition-all"
            >
                <span className="text-xs font-black uppercase tracking-widest">Open Full Roadmap</span>
                <ChevronRight className="w-4 h-4 text-zinc-500 group-hover/btn:translate-x-1 transition-transform" />
            </Button>
        </div>
    )
}
