'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Swords,
    TrendingUp,
    TrendingDown,
    Target,
    Plus,
    Trash2,
    AlertCircle,
    ChevronRight,
    Zap
} from 'lucide-react'
import { SimulationParams, SimulationEvent, WealthProjectionData } from '@/types'
import { getWealthProjection } from '@/actions/projection.actions'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { WealthWaterfallChart } from './WealthWaterfallChart'

interface ScenarioState {
    id: string
    name: string
    monthlySpendAdjustment: number
    oneTimeEvents: SimulationEvent[]
}

export function DecisionMatrix({ userId }: { userId: string }) {
    const [scenarioA, setScenarioA] = useState<ScenarioState>({
        id: 'a',
        name: 'Future Alpha',
        monthlySpendAdjustment: 0,
        oneTimeEvents: []
    })

    const [scenarioB, setScenarioB] = useState<ScenarioState>({
        id: 'b',
        name: 'Future Beta',
        monthlySpendAdjustment: 0,
        oneTimeEvents: []
    })

    const [projectionData, setProjectionData] = useState<WealthProjectionData | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    const fetchProjections = async () => {
        setIsLoading(true)
        try {
            const data = await getWealthProjection(userId, undefined, [
                {
                    id: scenarioA.id,
                    name: scenarioA.name,
                    params: {
                        monthlySpendAdjustment: scenarioA.monthlySpendAdjustment,
                        oneTimeEvents: scenarioA.oneTimeEvents
                    }
                },
                {
                    id: scenarioB.id,
                    name: scenarioB.name,
                    params: {
                        monthlySpendAdjustment: scenarioB.monthlySpendAdjustment,
                        oneTimeEvents: scenarioB.oneTimeEvents
                    }
                }
            ])
            setProjectionData(data)
        } catch (error) {
            console.error('Failed to fetch projections:', error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        const timer = setTimeout(fetchProjections, 500)
        return () => clearTimeout(timer)
    }, [scenarioA, scenarioB])

    const addEvent = (scenario: 'A' | 'B') => {
        const newEvent: SimulationEvent = {
            id: Math.random().toString(36).substr(2, 9),
            name: 'New Purchase',
            amount: -50000,
            monthIndex: 3
        }
        if (scenario === 'A') {
            setScenarioA(prev => ({ ...prev, oneTimeEvents: [...prev.oneTimeEvents, newEvent] }))
        } else {
            setScenarioB(prev => ({ ...prev, oneTimeEvents: [...prev.oneTimeEvents, newEvent] }))
        }
    }

    const removeEvent = (scenario: 'A' | 'B', eventId: string) => {
        if (scenario === 'A') {
            setScenarioA(prev => ({ ...prev, oneTimeEvents: prev.oneTimeEvents.filter(e => e.id !== eventId) }))
        } else {
            setScenarioB(prev => ({ ...prev, oneTimeEvents: prev.oneTimeEvents.filter(e => e.id !== eventId) }))
        }
    }

    const updateEvent = (scenario: 'A' | 'B', eventId: string, updates: Partial<SimulationEvent>) => {
        if (scenario === 'A') {
            setScenarioA(prev => ({
                ...prev,
                oneTimeEvents: prev.oneTimeEvents.map(e => e.id === eventId ? { ...e, ...updates } : e)
            }))
        } else {
            setScenarioB(prev => ({
                ...prev,
                oneTimeEvents: prev.oneTimeEvents.map(e => e.id === eventId ? { ...e, ...updates } : e)
            }))
        }
    }

    const getEndBalance = (scenarioId: string) => {
        const scenario = projectionData?.scenarios?.find(s => s.id === scenarioId)
        return scenario?.points[11].netWorth || 0
    }

    const baselineBalance = projectionData?.points[11]?.netWorth || 0
    const balanceA = getEndBalance('a')
    const balanceB = getEndBalance('b')

    return (
        <div className="space-y-12">
            {/* Battle Header */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-8 px-4">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.2)]">
                        <Swords className="w-8 h-8 text-indigo-400" />
                    </div>
                    <div>
                        <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic">Decision Matrix</h2>
                        <p className="text-zinc-500 font-bold tracking-widest text-[10px] uppercase">Neural Scenario Simulator / Battle Mode Active</p>
                    </div>
                </div>

                <div className="flex items-center gap-4 bg-white/[0.02] border border-white/5 p-2 rounded-2xl w-full md:w-auto">
                    <div className="flex-1 px-4 py-2 text-center border-r border-white/5">
                        <p className="text-[8px] font-black tracking-widest text-zinc-600 uppercase">Projection</p>
                        <p className="text-sm md:text-lg font-black text-white">12MO</p>
                    </div>
                    <div className="flex-1 px-4 py-2 text-center">
                        <p className="text-[8px] font-black tracking-widest text-zinc-600 uppercase">State</p>
                        <p className={cn(
                            "text-sm md:text-lg font-black uppercase italic",
                            isLoading ? "text-amber-500 animate-pulse" : "text-emerald-500"
                        )}>
                            {isLoading ? 'Recalculating...' : 'Synchronized'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Battle Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-4">
                {/* Scenario A */}
                <div className="relative group">
                    <div className="absolute -inset-[2px] bg-gradient-to-r from-indigo-500/20 to-transparent rounded-[2rem] md:rounded-[2.5rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative premium-glass p-5 md:p-8 border border-white/10 rounded-[2rem] md:rounded-[2.5rem] space-y-6 md:space-y-8 overflow-hidden">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-black text-xs">A</div>
                                <h3 className="text-xl font-black text-white uppercase tracking-tight italic">Future Alpha</h3>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">End Net Worth</p>
                                <p className="text-2xl font-black text-indigo-400">₹{balanceA.toLocaleString()}</p>
                            </div>
                        </div>

                        {/* Sliders */}
                        <div className="space-y-6">
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                                        <TrendingDown className="w-3 h-3" /> Lifestyle Inflation
                                    </p>
                                    <p className={cn(
                                        "text-xs font-black",
                                        scenarioA.monthlySpendAdjustment > 0 ? "text-rose-400" : "text-emerald-400"
                                    )}>
                                        {scenarioA.monthlySpendAdjustment > 0 ? '+' : ''}₹{scenarioA.monthlySpendAdjustment.toLocaleString()}/mo
                                    </p>
                                </div>
                                <Slider
                                    defaultValue={[0]}
                                    min={-50000}
                                    max={100000}
                                    step={5000}
                                    onValueChange={([val]: number[]) => setScenarioA(prev => ({ ...prev, monthlySpendAdjustment: val }))}
                                    className="pt-2"
                                />
                                <div className="flex justify-between text-[8px] font-black text-zinc-700 uppercase">
                                    <span>Extreme Discipline</span>
                                    <span>Neutral</span>
                                    <span>Aggressive Spending</span>
                                </div>
                            </div>
                        </div>

                        {/* One-time Events */}
                        <div className="space-y-4 pt-4">
                            <div className="flex items-center justify-between">
                                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                                    <Zap className="w-3 h-3" /> One-Time Spikes
                                </p>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 text-[9px] font-black bg-white/5 hover:bg-white/10 text-white rounded-full px-3"
                                    onClick={() => addEvent('A')}
                                >
                                    <Plus className="w-2.5 h-2.5 mr-1" /> ADD IMPACT
                                </Button>
                            </div>

                            <AnimatePresence>
                                <div className="space-y-3">
                                    {scenarioA.oneTimeEvents.map(event => (
                                        <motion.div
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 10 }}
                                            key={event.id}
                                            className="flex items-center gap-3 bg-white/[0.03] border border-white/5 p-3 rounded-xl group/item"
                                        >
                                            <input
                                                value={event.name}
                                                onChange={(e) => updateEvent('A', event.id, { name: e.target.value })}
                                                className="bg-transparent border-none text-xs font-bold text-white focus:ring-0 p-0 w-24 shrink-0"
                                            />
                                            <div className="flex-1 flex items-center gap-2">
                                                <Slider
                                                    defaultValue={[3]}
                                                    min={0}
                                                    max={11}
                                                    step={1}
                                                    onValueChange={([val]: number[]) => updateEvent('A', event.id, { monthIndex: val })}
                                                />
                                                <span className="text-[8px] font-black text-zinc-600 uppercase w-8">M{event.monthIndex + 1}</span>
                                            </div>
                                            <input
                                                type="number"
                                                value={Math.abs(event.amount)}
                                                onChange={(e) => updateEvent('A', event.id, { amount: -Number(e.target.value) })}
                                                className="bg-transparent border-none text-xs font-black text-rose-400 focus:ring-0 p-0 w-20 text-right"
                                            />
                                            <button
                                                onClick={() => removeEvent('A', event.id)}
                                                className="text-zinc-700 hover:text-rose-500 transition-colors"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </motion.div>
                                    ))}
                                </div>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>

                {/* Scenario B */}
                <div className="relative group">
                    <div className="absolute -inset-[2px] bg-gradient-to-r from-pink-500/20 to-transparent rounded-[2rem] md:rounded-[2.5rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative premium-glass p-5 md:p-8 border border-white/10 rounded-[2rem] md:rounded-[2.5rem] space-y-6 md:space-y-8 overflow-hidden">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-pink-500/20 flex items-center justify-center text-pink-400 font-black text-xs">B</div>
                                <h3 className="text-xl font-black text-white uppercase tracking-tight italic">Future Beta</h3>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">End Net Worth</p>
                                <p className="text-2xl font-black text-pink-400">₹{balanceB.toLocaleString()}</p>
                            </div>
                        </div>

                        {/* Sliders */}
                        <div className="space-y-6">
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                                        <TrendingDown className="w-3 h-3" /> Lifestyle Inflation
                                    </p>
                                    <p className={cn(
                                        "text-xs font-black",
                                        scenarioB.monthlySpendAdjustment > 0 ? "text-rose-400" : "text-emerald-400"
                                    )}>
                                        {scenarioB.monthlySpendAdjustment > 0 ? '+' : ''}₹{scenarioB.monthlySpendAdjustment.toLocaleString()}/mo
                                    </p>
                                </div>
                                <Slider
                                    defaultValue={[0]}
                                    min={-50000}
                                    max={100000}
                                    step={5000}
                                    onValueChange={([val]: number[]) => setScenarioB(prev => ({ ...prev, monthlySpendAdjustment: val }))}
                                    className="pt-2"
                                />
                                <div className="flex justify-between text-[8px] font-black text-zinc-700 uppercase">
                                    <span>Extreme Discipline</span>
                                    <span>Neutral</span>
                                    <span>Aggressive Spending</span>
                                </div>
                            </div>
                        </div>

                        {/* One-time Events */}
                        <div className="space-y-4 pt-4">
                            <div className="flex items-center justify-between">
                                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                                    <Zap className="w-3 h-3" /> One-Time Spikes
                                </p>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 text-[9px] font-black bg-white/5 hover:bg-white/10 text-white rounded-full px-3"
                                    onClick={() => addEvent('B')}
                                >
                                    <Plus className="w-2.5 h-2.5 mr-1" /> ADD IMPACT
                                </Button>
                            </div>

                            <AnimatePresence>
                                <div className="space-y-3">
                                    {scenarioB.oneTimeEvents.map(event => (
                                        <motion.div
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 10 }}
                                            key={event.id}
                                            className="flex items-center gap-3 bg-white/[0.03] border border-white/5 p-3 rounded-xl group/item"
                                        >
                                            <input
                                                value={event.name}
                                                onChange={(e) => updateEvent('B', event.id, { name: e.target.value })}
                                                className="bg-transparent border-none text-xs font-bold text-white focus:ring-0 p-0 w-24 shrink-0"
                                            />
                                            <div className="flex-1 flex items-center gap-2">
                                                <Slider
                                                    defaultValue={[3]}
                                                    min={0}
                                                    max={11}
                                                    step={1}
                                                    onValueChange={([val]: number[]) => updateEvent('B', event.id, { monthIndex: val })}
                                                />
                                                <span className="text-[8px] font-black text-zinc-600 uppercase w-8">M{event.monthIndex + 1}</span>
                                            </div>
                                            <input
                                                type="number"
                                                value={Math.abs(event.amount)}
                                                onChange={(e) => updateEvent('B', event.id, { amount: -Number(e.target.value) })}
                                                className="bg-transparent border-none text-xs font-black text-rose-400 focus:ring-0 p-0 w-20 text-right"
                                            />
                                            <button
                                                onClick={() => removeEvent('B', event.id)}
                                                className="text-zinc-700 hover:text-rose-500 transition-colors"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </motion.div>
                                    ))}
                                </div>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>

            {/* Battle Projection */}
            <div className="px-4">
                <div className="premium-glass p-4 md:p-8 border border-white/10 rounded-[2rem] md:rounded-[2.5rem]">
                    {projectionData ? (
                        <WealthWaterfallChart data={projectionData} />
                    ) : (
                        <div className="h-[400px] flex items-center justify-center">
                            <p className="text-[10px] font-black text-zinc-700 uppercase tracking-widest animate-pulse">Initializing Battle Projection...</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Impact Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-4">
                <div className="p-6 rounded-3xl bg-indigo-500/5 border border-indigo-500/10 space-y-2">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Alpha vs Baseline</p>
                    <div className="flex items-end justify-between">
                        <p className="text-2xl font-black text-white italic tracking-tighter">
                            {balanceA > baselineBalance ? '+' : ''}₹{(balanceA - baselineBalance).toLocaleString()}
                        </p>
                        <p className={cn(
                            "text-[10px] font-black uppercase tracking-widest",
                            balanceA > baselineBalance ? "text-emerald-500" : "text-rose-500"
                        )}>
                            {balanceA > baselineBalance ? 'Growth Optimized' : 'Wealth Dilution'}
                        </p>
                    </div>
                </div>

                <div className="p-6 rounded-3xl bg-pink-500/5 border border-pink-500/10 space-y-2">
                    <p className="text-[10px] font-black text-pink-400 uppercase tracking-[0.2em]">Beta vs Baseline</p>
                    <div className="flex items-end justify-between">
                        <p className="text-2xl font-black text-white italic tracking-tighter">
                            {balanceB > baselineBalance ? '+' : ''}₹{(balanceB - baselineBalance).toLocaleString()}
                        </p>
                        <p className={cn(
                            "text-[10px] font-black uppercase tracking-widest",
                            balanceB > baselineBalance ? "text-emerald-500" : "text-rose-500"
                        )}>
                            {balanceB > baselineBalance ? 'Growth Optimized' : 'Wealth Dilution'}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
