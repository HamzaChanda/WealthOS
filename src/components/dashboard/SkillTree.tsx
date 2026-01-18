import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { SkillNode } from './SkillNode'
import { SkillTreeConnections } from './SkillTreeConnections'
import { RoadmapData, RoadmapNode } from '@/types'
import { Network, Target, Trophy, TrendingUp } from 'lucide-react'

interface SkillTreeProps {
    data: RoadmapData
}

export function SkillTree({ data }: SkillTreeProps) {
    const { nodes, totalPotentialUplift, nextHighImpactSkill } = data

    // Group nodes by levels for the visual tree structure
    const levels = useMemo(() => {
        const result: Record<number, RoadmapNode[]> = {}
        nodes.forEach(node => {
            if (!result[node.level]) result[node.level] = []
            result[node.level].push(node)
        })
        return Object.entries(result).sort(([a], [b]) => Number(a) - Number(b))
    }, [nodes])

    const containerRef = React.useRef<HTMLDivElement>(null)

    return (
        <div className="space-y-12">
            {/* Header / Stats */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
                <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">
                        <Network className="w-3 h-3" /> Career Evolution Matrix
                    </div>
                    <h2 className="text-3xl font-black text-white tracking-tighter">
                        Dynamic <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">Skill Tree</span>
                    </h2>
                </div>

                <div className="flex items-center gap-4">
                    <div className="p-4 rounded-2xl premium-glass border-white/5 space-y-1">
                        <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Unexploited Value</p>
                        <p className="text-xl font-black text-emerald-400">₹{(totalPotentialUplift / 100000).toFixed(1)}L <span className="text-xs text-zinc-500 font-bold uppercase">/ Year</span></p>
                    </div>

                    {nextHighImpactSkill && (
                        <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-widest text-indigo-400 flex items-center gap-1">
                                <Target className="w-2.5 h-2.5" /> Next Critical unlock
                            </p>
                            <p className="text-sm font-bold text-white truncate max-w-[150px]">{nextHighImpactSkill.name}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Tree Container */}
            <div
                ref={containerRef}
                className="relative overflow-x-auto pb-12 px-4 scrollbar-hide"
            >
                <div className="relative flex flex-col items-center gap-24 min-w-max mx-auto py-12">
                    <SkillTreeConnections
                        nodes={nodes}
                        containerRef={containerRef}
                    />

                    {levels.map(([level, levelNodes]) => (
                        <div key={level} className="relative flex justify-center gap-12 pt-8">
                            {/* Level Background Bar */}
                            <div className="absolute top-0 left-[-1000px] right-[-1000px] h-[1px] bg-white/[0.03] -translate-y-12 shrink-0 pointer-events-none" />
                            <div className="absolute top-0 left-[-100px] text-[10px] font-black text-zinc-800 -translate-y-10 uppercase tracking-widest pointer-events-none">
                                Tier {level} Progression
                            </div>

                            {levelNodes.map(node => (
                                <SkillNode
                                    key={node.id}
                                    node={node}
                                />
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer Legend */}
            <div className="flex items-center justify-center gap-8 text-[10px] font-black uppercase tracking-widest text-zinc-600 border-t border-white/5 pt-8">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" /> Mastered
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Active Path
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-amber-500/30" /> Recommended
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-zinc-800" /> Locked Core
                </div>
            </div>
        </div>
    )
}
