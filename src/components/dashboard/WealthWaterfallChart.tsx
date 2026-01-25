'use client'

import React from 'react'
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceDot,
    Line
} from 'recharts'
import { WealthProjectionData, ProjectionPoint } from '@/types'
import { TrendingUp, Target, CreditCard, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface WealthWaterfallChartProps {
    data: WealthProjectionData
}

const CustomTooltip = ({ active, payload, label, scenarios, colors }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload as ProjectionPoint

        return (
            <div className="premium-glass p-4 border border-white/10 rounded-2xl shadow-2xl space-y-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{label}</p>
                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-8">
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span className="text-xs font-medium text-zinc-400">Baseline</span>
                        </div>
                        <span className="text-sm font-bold text-white">₹{data.netWorth.toLocaleString()}</span>
                    </div>

                    {scenarios?.map((scenario: any, idx: number) => {
                        const scenarioValue = payload.find((p: any) => p.dataKey === `scenario_${scenario.id}`)?.value
                        if (scenarioValue === undefined) return null

                        return (
                            <div key={scenario.id} className="flex items-center justify-between gap-8 border-t border-white/5 pt-2">
                                <div className="flex items-center gap-2">
                                    <div
                                        className="w-1.5 h-1.5 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.2)]"
                                        style={{ backgroundColor: colors[idx % colors.length] }}
                                    />
                                    <span className="text-xs font-medium text-zinc-400">{scenario.name}</span>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold" style={{ color: colors[idx % colors.length] }}>₹{scenarioValue.toLocaleString()}</p>
                                    <p className={cn(
                                        "text-[9px] font-black uppercase",
                                        scenarioValue > data.netWorth ? "text-emerald-400" : "text-rose-400"
                                    )}>
                                        {scenarioValue > data.netWorth ? '↑' : '↓'}
                                        ₹{Math.abs(scenarioValue - data.netWorth).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        )
                    })}

                    <div className="flex items-center justify-between gap-8 border-t border-white/5 pt-2">
                        <span className="text-xs font-medium text-zinc-400">Monthly Salary</span>
                        <span className="text-sm font-bold text-white/50">₹{data.salary.toLocaleString()}</span>
                    </div>
                </div>
                {data.isMilestone && (
                    <div className="mt-2 bg-indigo-500/20 border border-indigo-500/30 rounded-lg p-2 flex items-center gap-2">
                        <Target className="w-3 h-3 text-indigo-400" />
                        <span className="text-[10px] font-bold text-indigo-300 uppercase">Goal: {data.milestoneName}</span>
                    </div>
                )}
            </div>
        )
    }
    return null
}

export function WealthWaterfallChart({ data }: WealthWaterfallChartProps) {
    const [isMounted, setIsMounted] = React.useState(false)

    React.useEffect(() => {
        setIsMounted(true)
    }, [])

    if (!data || !data.points.length || !isMounted) return (
        <div className="h-[350px] w-full flex items-center justify-center bg-white/[0.02] border border-white/5 rounded-[2rem] animate-pulse">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-700">Initializing Manifestation...</p>
        </div>
    )

    const milestones = data.points.filter(p => p.isMilestone)

    const chartData = data.points.map((p, i) => {
        const point: any = { ...p }
        if (data.simulatedPoints) {
            point.simulatedNetWorth = data.simulatedPoints[i].netWorth
        }
        data.scenarios?.forEach(scenario => {
            point[`scenario_${scenario.id}`] = scenario.points[i].netWorth
        })
        return point
    })

    const scenarioColors = ['#818cf8', '#f472b6', '#34d399', '#fbbf24']

    return (
        <div className="space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-4 text-center lg:text-left">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">
                        <TrendingUp className="w-3 h-3" /> Predictive Wealth Waterfall
                    </div>
                    <h2 className="text-3xl md:text-4xl font-black text-white tracking-tighter">
                        12-Month <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-indigo-400">Manifestation</span>
                    </h2>
                    <p className="text-xs md:text-sm text-zinc-500 font-medium max-w-md mx-auto lg:mx-0">
                        This projection incorporates your current spending velocity and upcoming skill-up raises.
                    </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 lg:flex lg:flex-wrap gap-3 md:gap-4">
                    <div className="p-3 md:p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-center sm:min-w-[120px]">
                        <p className="text-[8px] md:text-[9px] font-black uppercase tracking-widest text-zinc-500 mb-1">Baseline</p>
                        <p className="text-lg md:text-xl font-bold text-white">₹{data.projectedEndBalance.toLocaleString()}</p>
                    </div>
                    {data.scenarios?.map((scenario, idx) => (
                        <div key={scenario.id} className="p-3 md:p-4 rounded-2xl border bg-white/[0.02] text-center sm:min-w-[120px]" style={{ borderColor: `${scenarioColors[idx % scenarioColors.length]}33` }}>
                            <p className="text-[8px] md:text-[9px] font-black uppercase tracking-widest mb-1 text-zinc-400">{scenario.name}</p>
                            <p className="text-lg md:text-xl font-bold" style={{ color: scenarioColors[idx % scenarioColors.length] }}>
                                ₹{scenario.points[11].netWorth.toLocaleString()}
                            </p>
                        </div>
                    ))}
                    <div className="p-3 md:p-4 rounded-2xl bg-zinc-500/10 border border-zinc-500/20 text-center sm:min-w-[120px]">
                        <p className="text-[8px] md:text-[9px] font-black uppercase tracking-widest text-zinc-500 mb-1">Total Growth</p>
                        <p className="text-lg md:text-xl font-bold text-zinc-400">+₹{data.totalGrowth.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            <div className="h-[350px] md:h-[400px] w-full relative">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <AreaChart data={chartData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorNetWorth" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                            {data.scenarios?.map((scenario, idx) => (
                                <linearGradient key={scenario.id} id={`colorScenario_${scenario.id}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={scenarioColors[idx % scenarioColors.length]} stopOpacity={0.1} />
                                    <stop offset="95%" stopColor={scenarioColors[idx % scenarioColors.length]} stopOpacity={0} />
                                </linearGradient>
                            ))}
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                        <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#71717a', fontSize: 10, fontWeight: 700 }}
                            padding={{ left: 10, right: 10 }}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#71717a', fontSize: 10, fontWeight: 700 }}
                            tickFormatter={(v) => `₹${v / 1000}k`}
                        />
                        <Tooltip content={<CustomTooltip scenarios={data.scenarios} colors={scenarioColors} />} cursor={{ stroke: '#ffffff10', strokeWidth: 1 }} />

                        <Area
                            type="monotone"
                            dataKey="netWorth"
                            stroke="#10b981"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorNetWorth)"
                            animationDuration={2000}
                        />

                        {data.scenarios?.map((scenario, idx) => (
                            <Area
                                key={scenario.id}
                                type="monotone"
                                dataKey={`scenario_${scenario.id}`}
                                stroke={scenarioColors[idx % scenarioColors.length]}
                                strokeWidth={2}
                                strokeDasharray="4 4"
                                fillOpacity={1}
                                fill={`url(#colorScenario_${scenario.id})`}
                                animationDuration={1000}
                            />
                        ))}

                        {/* Milestone markers */}
                        {milestones.map((point, i) => (
                            <ReferenceDot
                                key={i}
                                x={point.month}
                                y={point.netWorth}
                                r={6}
                                fill="#6366f1"
                                stroke="#fff"
                                strokeWidth={2}
                            />
                        ))}
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Legend / Timeline Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-white/5">
                {milestones.slice(0, 3).map((m, i) => (
                    <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={i}
                        className="flex items-center gap-4 group"
                    >
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                            <Target className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Milestone Unlocked</p>
                            <p className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">{m.milestoneName}</p>
                            <p className="text-[10px] font-medium text-emerald-500">ETA: {m.month}</p>
                        </div>
                    </motion.div>
                ))}

                {milestones.length === 0 && (
                    <div className="col-span-full py-4 text-center">
                        <p className="text-xs text-zinc-600 font-bold uppercase tracking-widest">No goals affordable in current 12-month trajectory. Skill-up to accelerate.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
