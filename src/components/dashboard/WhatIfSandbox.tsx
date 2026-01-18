'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sliders, Plus, Trash2, Calendar, Target, Zap, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SimulationParams, SimulationEvent, RoadmapNode } from '@/types'
import { cn } from '@/lib/utils'
import { getSkillImpactSimulation } from '@/actions/simulator.actions'
import { getCareerRoadmap } from '@/actions/roadmap.actions'
import { simulatePurchaseAcceleration } from '@/lib/utils/career-simulator'
import { toast } from 'sonner'

interface WhatIfSandboxProps {
    userId: string
    onSimulationChange: (params: SimulationParams) => void
    className?: string
}

export function WhatIfSandbox({ userId, onSimulationChange, className }: WhatIfSandboxProps) {
    const [monthlySpendAdj, setMonthlySpendAdj] = useState(0)
    const [events, setEvents] = useState<SimulationEvent[]>([])
    const [isExpanded, setIsExpanded] = useState(true)

    const [simulatedSkills, setSimulatedSkills] = useState<string[]>([])
    const [baseData, setBaseData] = useState<any>(null)
    const [inProgressSkills, setInProgressSkills] = useState<RoadmapNode[]>([])

    React.useEffect(() => {
        const loadInitialData = async () => {
            const [impact, roadmap] = await Promise.all([
                getSkillImpactSimulation(userId),
                getCareerRoadmap(userId)
            ])
            setBaseData(impact)
            setInProgressSkills(roadmap.nodes.filter(n => n.status === 'IN_PROGRESS'))
        }
        loadInitialData()
    }, [userId])

    const updateSimulation = (newAdj: number, newEvents: SimulationEvent[]) => {
        onSimulationChange({
            monthlySpendAdjustment: newAdj,
            oneTimeEvents: newEvents
        })
    }

    const toggleSkill = (skillId: string) => {
        const next = simulatedSkills.includes(skillId)
            ? simulatedSkills.filter(id => id !== skillId)
            : [...simulatedSkills, skillId]

        setSimulatedSkills(next)

        // Calculate impact optimization
        const totalUpliftPercent = next.reduce((acc, id) => {
            const skill = inProgressSkills.find(s => s.id === id)
            if (!skill) return acc
            // mapping: High-tier (level >= 3) = 15%, Mid-tier = 8%
            return acc + (skill.level >= 3 ? 15 : 8)
        }, 0)

        if (baseData) {
            const user = {
                monthlySalary: baseData.monthlySalary || 300000, // Fallback
                targetSavingsRate: 20, // Fallback
                sideSavingsGoal: 50000 // Fallback
            }
            const targetItem = {
                price: baseData.price || 200000,
                itemName: baseData.targetItem || 'Goal'
            }
            const sim = simulatePurchaseAcceleration(user, targetItem, totalUpliftPercent)

            if (sim.daysSaved > 30) {
                toast.success('AI Insight: Massive Acceleration!', {
                    description: `Mastering these skills saves ${sim.daysSaved} days towards ${targetItem.itemName}!`,
                    duration: 5000
                })
            }
        }
    }

    // Calculation for optimistic display
    const currentSim = React.useMemo(() => {
        if (!baseData) return null
        const totalUpliftPercent = simulatedSkills.reduce((acc, id) => {
            const skill = inProgressSkills.find(s => s.id === id)
            if (!skill) return acc
            return acc + (skill.level >= 3 ? 15 : 8)
        }, 0)

        const user = {
            monthlySalary: baseData.monthlySalary || 300000,
            targetSavingsRate: 20,
            sideSavingsGoal: 50000
        }
        const targetItem = {
            price: baseData.price || 200000,
            itemName: baseData.targetItem || 'Goal'
        }
        return simulatePurchaseAcceleration(user, targetItem, totalUpliftPercent)
    }, [simulatedSkills, baseData, inProgressSkills])

    const addEvent = () => {
        const newEvent: SimulationEvent = {
            id: Math.random().toString(36).substr(2, 9),
            name: 'New Expense',
            amount: -50000,
            monthIndex: 3
        }
        const newEvents = [...events, newEvent]
        setEvents(newEvents)
        updateSimulation(monthlySpendAdj, newEvents)
    }

    const updateEvent = (id: string, field: keyof SimulationEvent, value: any) => {
        const newEvents = events.map(e => e.id === id ? { ...e, [field]: value } : e)
        setEvents(newEvents)
        updateSimulation(monthlySpendAdj, newEvents)
    }

    const removeEvent = (id: string) => {
        const newEvents = events.filter(e => e.id !== id)
        setEvents(newEvents)
        updateSimulation(monthlySpendAdj, newEvents)
    }

    const handleSpendAdjChange = (val: number) => {
        setMonthlySpendAdj(val)
        updateSimulation(val, events)
    }

    return (
        <div className={cn(
            "premium-glass rounded-[2rem] border border-white/5 relative overflow-hidden group transition-all duration-500",
            isExpanded ? "p-8" : "p-4",
            className
        )}>
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                        <Zap className="w-6 h-6 text-indigo-400 fill-indigo-400" />
                    </div>
                    <div>
                        <h3 className="text-lg font-black text-white uppercase tracking-tighter italic">What-If Sandbox</h3>
                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">Temporal Decision Sim</p>
                    </div>
                </div>
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center border border-white/5 transition-colors"
                >
                    {isExpanded ? <ChevronUp className="w-5 h-5 text-zinc-400" /> : <ChevronDown className="w-5 h-5 text-zinc-400" />}
                </button>
            </div>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-10"
                    >
                        {/* Monthly spending adjustment */}
                        <div className="space-y-6">
                            <div className="flex justify-between items-end">
                                <p className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Monthly Spend Adjuster</p>
                                <span className={cn(
                                    "text-lg font-black tracking-tighter italic",
                                    monthlySpendAdj > 0 ? "text-rose-400" : monthlySpendAdj < 0 ? "text-emerald-400" : "text-white"
                                )}>
                                    {monthlySpendAdj > 0 ? '+' : ''}{monthlySpendAdj.toLocaleString()} <span className="text-[10px] font-bold not-italic text-zinc-600">INR / MO</span>
                                </span>
                            </div>
                            <input
                                type="range"
                                min="-100000"
                                max="100000"
                                step="5000"
                                value={monthlySpendAdj}
                                onChange={(e) => handleSpendAdjChange(parseInt(e.target.value))}
                                className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400 transition-all border border-white/5"
                            />
                            <div className="flex justify-between text-[10px] font-bold text-zinc-600 uppercase">
                                <span>-1L (Aggressive Savings)</span>
                                <span>+1L (Luxury Spend)</span>
                            </div>
                        </div>

                        {/* Skill Simulation Section */}
                        <div className="space-y-6 pt-4 border-t border-white/5">
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Career ROI Engine</p>
                                    <p className="text-[9px] font-bold text-indigo-400 uppercase">Simulate Skill Mastery Impact</p>
                                </div>
                                {currentSim && currentSim.daysSaved > 0 && (
                                    <motion.div
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20"
                                    >
                                        <span className="text-[10px] font-black text-emerald-400">-{currentSim.daysSaved} DAYS SAVED</span>
                                    </motion.div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-3">
                                {inProgressSkills.map(skill => (
                                    <button
                                        key={skill.id}
                                        onClick={() => toggleSkill(skill.id)}
                                        className={cn(
                                            "flex items-center justify-between p-4 rounded-2xl transition-all duration-300 border",
                                            simulatedSkills.includes(skill.id)
                                                ? "bg-indigo-500/10 border-indigo-500/30 text-white"
                                                : "bg-white/[0.02] border-white/5 text-zinc-500 hover:bg-white/[0.04]"
                                        )}
                                    >
                                        <div className="flex items-center gap-3 text-left">
                                            <div className={cn(
                                                "w-8 h-8 rounded-lg flex items-center justify-center font-black text-[10px]",
                                                simulatedSkills.includes(skill.id) ? "bg-indigo-500/20 text-indigo-400" : "bg-white/5"
                                            )}>
                                                {skill.level >= 3 ? 'H' : 'M'}
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold">{skill.name}</p>
                                                <p className="text-[9px] font-black uppercase opacity-60">Level {skill.level} • {skill.level >= 3 ? '15% Raise' : '8% Raise'}</p>
                                            </div>
                                        </div>
                                        <div className={cn(
                                            "w-5 h-5 rounded-full border flex items-center justify-center transition-all",
                                            simulatedSkills.includes(skill.id) ? "bg-indigo-500 border-indigo-400" : "border-white/10"
                                        )}>
                                            {simulatedSkills.includes(skill.id) && <Plus className="w-3 h-3 text-white rotate-45" />}
                                        </div>
                                    </button>
                                ))}

                                {inProgressSkills.length === 0 && (
                                    <div className="p-6 text-center border border-dashed border-white/5 rounded-2xl">
                                        <p className="text-[10px] font-black uppercase text-zinc-700 tracking-widest">No Active Skills in Evolution</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* One-time events */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <p className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Quantum Life Events</p>
                                <Button
                                    onClick={addEvent}
                                    className="bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-400 rounded-xl h-8 text-[10px] font-black uppercase"
                                >
                                    <Plus className="w-3 h-3 mr-2" /> Add Decision
                                </Button>
                            </div>

                            <div className="space-y-3">
                                {events.map((event) => (
                                    <motion.div
                                        layout
                                        key={event.id}
                                        className="p-5 rounded-3xl bg-white/[0.02] border border-white/5 space-y-4 relative group/item"
                                    >
                                        <div className="flex gap-4">
                                            <div className="flex-1 space-y-1">
                                                <input
                                                    type="text"
                                                    value={event.name}
                                                    onChange={(e) => updateEvent(event.id, 'name', e.target.value)}
                                                    className="bg-transparent text-sm font-bold text-white w-full border-none outline-none placeholder:text-zinc-700"
                                                    placeholder="Event Name (e.g., Buy Car)"
                                                />
                                            </div>
                                            <button
                                                onClick={() => removeEvent(event.id)}
                                                className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-all"
                                            >
                                                <Trash2 className="w-4 h-4 text-rose-500" />
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1.5 p-3 rounded-2xl bg-black/20 border border-white/5">
                                                <p className="text-[8px] font-black text-zinc-500 uppercase">Impact (INR)</p>
                                                <input
                                                    type="number"
                                                    value={event.amount}
                                                    onChange={(e) => updateEvent(event.id, 'amount', parseInt(e.target.value))}
                                                    className="bg-transparent text-xs font-black text-indigo-400 w-full border-none outline-none"
                                                />
                                            </div>
                                            <div className="space-y-1.5 p-3 rounded-2xl bg-black/20 border border-white/5">
                                                <p className="text-[8px] font-black text-zinc-500 uppercase">Timeline (Month Index)</p>
                                                <select
                                                    value={event.monthIndex}
                                                    onChange={(e) => updateEvent(event.id, 'monthIndex', parseInt(e.target.value))}
                                                    className="bg-transparent text-xs font-black text-white w-full border-none outline-none appearance-none cursor-pointer"
                                                >
                                                    {[...Array(12)].map((_, i) => (
                                                        <option key={i} value={i} className="bg-zinc-900">Month {i + 1}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}

                                {events.length === 0 && (
                                    <div className="py-10 text-center border-2 border-dashed border-white/5 rounded-[2rem]">
                                        <p className="text-[10px] font-black uppercase text-zinc-700 tracking-widest italic">No Simulated Chaos Added</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-6 rounded-3xl bg-indigo-500/10 border border-indigo-500/20">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Target className="w-5 h-5 text-indigo-400" />
                                    <div>
                                        <p className="text-[11px] font-black text-indigo-300 uppercase italic">
                                            {currentSim && currentSim.daysSaved > 0
                                                ? `New Projected Velocity: ${currentSim.projectedDays} Days to Goal`
                                                : "Simulation active. Tweak skills to see impact."
                                            }
                                        </p>
                                    </div>
                                </div>
                                {currentSim && (
                                    <div className="text-right">
                                        <p className="text-[8px] font-black text-zinc-500 uppercase">Projected CTC</p>
                                        <p className="text-xs font-black text-white italic">₹{parseFloat(currentSim.projectedSalary).toLocaleString()}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
