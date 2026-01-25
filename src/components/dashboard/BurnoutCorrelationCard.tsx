'use client'

import React from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Area, AreaChart } from 'recharts'
import { Brain, Wallet, AlertCircle } from 'lucide-react'

interface CorrelationData {
    date: string
    skillHours: number
    savings: number
}

interface BurnoutCorrelationCardProps {
    data: CorrelationData[]
}

export function BurnoutCorrelationCard({ data }: BurnoutCorrelationCardProps) {
    return (
        <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                        <Brain className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white tracking-tight">Focus vs. Spend</h3>
                        <p className="text-xs text-slate-400 font-medium">Revenge spending correlation tracker</p>
                    </div>
                </div>
            </div>

            <div className="h-64 w-full min-h-[250px]">
                <ResponsiveContainer width="100%" height="100%" minWidth={0} aspect={2}>
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="focusGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis
                            dataKey="date"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#94a3b8', fontSize: 10 }}
                        />
                        <YAxis hide />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                            itemStyle={{ fontSize: '12px' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="savings"
                            name="Luxury Spend"
                            stroke="#818cf8"
                            fillOpacity={1}
                            fill="url(#spendGradient)"
                            strokeWidth={2}
                        />
                        <Area
                            type="monotone"
                            dataKey="skillHours"
                            name="Productivity"
                            stroke="#34d399"
                            fillOpacity={1}
                            fill="url(#focusGradient)"
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-4 flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="text-xs text-slate-400 font-medium">Productivity</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-400" />
                    <span className="text-xs text-slate-400 font-medium">Luxury Spending</span>
                </div>
            </div>

            <div className="mt-6 p-3 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-orange-400 mt-0.5" />
                <p className="text-xs text-orange-200/80 leading-relaxed">
                    Correlation detected: High spending often follows low-productivity days. Watch out for compensatory consumption.
                </p>
            </div>
        </div>
    )
}
