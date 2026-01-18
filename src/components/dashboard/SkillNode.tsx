'use client'

import { motion } from 'framer-motion'
import { Check, Lock, Zap, TrendingUp, Info } from 'lucide-react'
import { RoadmapNode } from '@/types'
import { cn } from '@/lib/utils'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'

interface SkillNodeProps {
    node: RoadmapNode
    isActive?: boolean
    onClick?: () => void
}

export function SkillNode({ node, isActive, onClick }: SkillNodeProps) {
    const isMastered = node.status === 'MASTERED'
    const isInProgress = node.status === 'IN_PROGRESS'
    const isLocked = node.status === 'LOCKED'
    const isRecommended = node.status === 'RECOMMENDED'

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <motion.div
                        id={`skill-node-${node.id}`}
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        className={cn(
                            "relative w-40 p-4 rounded-2xl border transition-all duration-500 cursor-pointer group whitespace-normal",
                            isMastered ? "bg-indigo-500/10 border-indigo-500/50 shadow-[0_0_30px_rgba(99,102,241,0.2)]" :
                                isInProgress ? "bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]" :
                                    isRecommended ? "bg-amber-500/5 border-amber-500/30" :
                                        "bg-white/[0.02] border-white/5 grayscale opacity-60"
                        )}
                        onClick={onClick}
                    >
                        {/* Mastered Concentration Glow */}
                        {isMastered && (
                            <motion.div
                                animate={{ opacity: [0.2, 0.5, 0.2] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -inset-[1px] rounded-2xl border border-indigo-500/50 blur-[2px] pointer-events-none"
                            />
                        )}
                        {/* Progress Ring */}
                        {isInProgress && (
                            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
                                <circle
                                    cx="50%"
                                    cy="50%"
                                    r="48%"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeDasharray="100 100"
                                    strokeDashoffset={100 - node.progress}
                                    className="text-emerald-500/40"
                                />
                            </svg>
                        )}

                        {/* Icon/Status Indicator */}
                        <div className="flex items-center justify-between mb-3">
                            <div className={cn(
                                "w-8 h-8 rounded-lg flex items-center justify-center",
                                isMastered ? "bg-indigo-500 text-white" :
                                    isInProgress ? "bg-emerald-500 text-white animate-pulse" :
                                        isRecommended ? "bg-amber-500/20 text-amber-500" :
                                            "bg-zinc-800 text-zinc-500"
                            )}>
                                {isMastered ? <Check className="w-4 h-4" /> :
                                    isLocked ? <Lock className="w-4 h-4" /> :
                                        <Zap className="w-4 h-4" />}
                            </div>

                            {node.salaryUplift > 0 && !isMastered && (
                                <div className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded leading-none">
                                    +₹{(node.salaryUplift / 1000).toFixed(0)}K
                                </div>
                            )}
                        </div>

                        {/* Title & Category */}
                        <h3 className={cn(
                            "text-xs font-bold truncate mb-1",
                            isLocked ? "text-zinc-500" : "text-white"
                        )}>
                            {node.name}
                        </h3>
                        <p className="text-[9px] font-medium text-zinc-600 uppercase tracking-widest truncate">
                            {node.category.replace('_', ' ')}
                        </p>

                        {/* Connection points for SVG lines */}
                        <div className="absolute top-1/2 -left-1 w-2 h-2 rounded-full border border-white/10 bg-zinc-900 group-hover:bg-indigo-500 transition-colors" />
                        <div className="absolute top-1/2 -right-1 w-2 h-2 rounded-full border border-white/10 bg-zinc-900 group-hover:bg-indigo-500 transition-colors" />
                    </motion.div>
                </TooltipTrigger>
                <TooltipContent className="bg-zinc-900 border-white/10 p-4 max-w-xs shadow-2xl rounded-2xl">
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">{node.status}</span>
                            <span className="text-[10px] font-bold text-zinc-500">Tier {node.level}</span>
                        </div>
                        <p className="text-sm font-bold text-white">{node.name}</p>
                        <p className="text-xs text-zinc-400 leading-relaxed">{node.description}</p>

                        {!isMastered && (
                            <div className="pt-2 border-t border-white/5 mt-2">
                                <div className="flex items-center gap-2 text-emerald-400">
                                    <TrendingUp className="w-3 h-3" />
                                    <span className="text-[10px] font-black uppercase">Potentail Uplift: ₹{node.salaryUplift.toLocaleString()}/yr</span>
                                </div>
                            </div>
                        )}

                        {node.prerequisites.length > 0 && isLocked && (
                            <div className="pt-2 border-t border-white/5 mt-2">
                                <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Prerequisites:</p>
                                <div className="flex flex-wrap gap-1">
                                    {node.prerequisites.map(p => (
                                        <span key={p} className="text-[9px] bg-white/5 px-1.5 py-0.5 rounded border border-white/5 text-zinc-400">{p}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}
