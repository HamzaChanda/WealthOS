'use client'

import React from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { Asset } from '@prisma/client'
import { cn } from '@/lib/utils'

interface AssetAllocationChartProps {
    assets: Asset[]
    className?: string
}

const COLORS: Record<string, string> = {
    EQUITY: '#818cf8',      // indigo-400
    CRYPTO: '#f472b6',      // pink-400
    STOCK: '#34d399',       // emerald-400
    CASH_EQUIVALENT: '#fbbf24', // amber-400
    OTHER: '#94a3b8'        // slate-400
}

export function AssetAllocationChart({ assets, className }: AssetAllocationChartProps) {
    const data = React.useMemo(() => {
        const groups = assets.reduce((acc: any, asset) => {
            acc[asset.type] = (acc[asset.type] || 0) + asset.value
            return acc
        }, {})

        return Object.entries(groups).map(([name, value]) => ({
            name,
            value: value as number
        })).sort((a, b) => b.value - a.value)
    }, [assets])

    if (assets.length === 0) return (
        <div className={cn("h-[300px] flex items-center justify-center border-2 border-dashed border-white/5 rounded-[2rem]", className)}>
            <p className="text-[10px] font-black uppercase text-zinc-700 tracking-widest italic">No Allocation Data</p>
        </div>
    )

    return (
        <div className={cn("h-[250px] sm:h-[300px] w-full", className)}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} aspect={1.5}>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        animationDuration={1500}
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#ffffff'} stroke="none" />
                        ))}
                    </Pie>
                    <Tooltip
                        content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                                const data = payload[0].payload
                                return (
                                    <div className="premium-glass p-3 border border-white/10 rounded-xl shadow-2xl">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-1">{data.name}</p>
                                        <p className="text-sm font-black text-white">₹{data.value.toLocaleString()}</p>
                                    </div>
                                )
                            }
                            return null
                        }}
                    />
                    <Legend
                        verticalAlign="bottom"
                        height={36}
                        content={({ payload }) => (
                            <div className="flex flex-wrap justify-center gap-4 mt-4">
                                {payload?.map((entry: any, index: number) => (
                                    <div key={`legend-${index}`} className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                                        <span className="text-[9px] font-black uppercase text-zinc-500 tracking-tighter">{entry.value}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    )
}
