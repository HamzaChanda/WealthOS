'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Flame, Sword, Target, Plus, Zap, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { logSkillHours } from '@/actions/skills.actions'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface QuestLogProps {
    userId: string
    activeSkills: { name: string; progress: number; hoursLearned: number }[]
    streakCount: number
    className?: string
}

export function QuestLog({ userId, activeSkills, streakCount, className }: QuestLogProps) {
    const [selectedSkill, setSelectedSkill] = useState(activeSkills[0]?.name || '')
    const [hours, setHours] = useState(1)
    const [isLogging, setIsLogging] = useState(false)

    const handleLog = async () => {
        if (!selectedSkill) return
        setIsLogging(true)
        try {
            const result = await logSkillHours(userId, selectedSkill, hours)
            toast.success(result.celebration?.title || "Session Logged!", {
                description: result.celebration?.message || `Added ${hours}h to ${selectedSkill}. Keep going!`
            })
            // Reset hours but keep skill selected
            setHours(1)
        } catch (error) {
            toast.error("Failed to log session")
        } finally {
            setIsLogging(false)
        }
    }

    return (
        <div className={cn(
            "premium-glass p-6 rounded-[2rem] border border-white/5 relative overflow-hidden group",
            className
        )}>
            {/* Background Accent */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-amber-500/10 blur-[60px] pointer-events-none group-hover:bg-amber-500/15 transition-colors" />

            <div className="space-y-6 relative z-10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                            <Sword className="w-5 h-5 text-amber-500" />
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-white uppercase tracking-wider">Quest Log</h3>
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-tight">Active Persistence</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20">
                        <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
                        <span className="text-[10px] font-black text-orange-500">{streakCount} DAY STREAK</span>
                    </div>
                </div>

                <div className="space-y-4">
                    {/* Skill Selector */}
                    <div className="space-y-2">
                        <p className="text-[9px] font-black uppercase text-zinc-500 tracking-widest pl-1">Target Skill</p>
                        <div className="flex flex-wrap gap-2">
                            {activeSkills.map((skill) => (
                                <button
                                    key={skill.name}
                                    onClick={() => setSelectedSkill(skill.name)}
                                    className={cn(
                                        "px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-tight transition-all border",
                                        selectedSkill === skill.name
                                            ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-400"
                                            : "bg-white/5 border-white/5 text-zinc-500 hover:bg-white/10"
                                    )}
                                >
                                    {skill.name}
                                </button>
                            ))}
                            {activeSkills.length === 0 && (
                                <p className="text-[10px] text-zinc-600 font-bold uppercase p-2 italic">Activate a skill from the roadmap first</p>
                            )}
                        </div>
                    </div>

                    {/* Hour Input */}
                    <div className="space-y-3 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-zinc-500">
                            <span>Duration</span>
                            <span className="text-white bg-white/10 px-2 py-0.5 rounded">{hours}h</span>
                        </div>
                        <div className="flex gap-2">
                            {[0.5, 1, 2, 4].map((v) => (
                                <button
                                    key={v}
                                    onClick={() => setHours(v)}
                                    className={cn(
                                        "flex-1 py-2 rounded-xl text-[10px] font-black transition-all border",
                                        hours === v
                                            ? "bg-white/10 border-white/20 text-white"
                                            : "bg-white/5 border-white/5 text-zinc-600 hover:text-zinc-400"
                                    )}
                                >
                                    +{v}h
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <Button
                    onClick={handleLog}
                    disabled={!selectedSkill || isLogging}
                    className={cn(
                        "w-full h-12 rounded-2xl flex items-center justify-center gap-2 group/btn transition-all shadow-xl",
                        selectedSkill ? "bg-amber-500 hover:bg-amber-600 text-black font-black uppercase text-xs" : "bg-white/5 text-zinc-600 grayscale"
                    )}
                >
                    {isLogging ? (
                        <Zap className="w-4 h-4 animate-spin" />
                    ) : (
                        <>
                            <Zap className="w-4 h-4 fill-current group-hover/btn:scale-125 transition-transform" />
                            <span>Log Session</span>
                        </>
                    )}
                </Button>
            </div>
        </div>
    )
}
