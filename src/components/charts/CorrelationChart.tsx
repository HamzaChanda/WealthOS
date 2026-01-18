'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { CorrelationData } from '@/types'

interface CorrelationChartProps {
    data: CorrelationData[]
}

export function CorrelationChart({ data }: CorrelationChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="glass-card p-6">
                <h2 className="text-lg font-semibold mb-4">Savings vs Skill Acquisition</h2>
                <div className="h-64 flex items-center justify-center text-[var(--text-muted)]">
                    No data yet. Start tracking to see correlations!
                </div>
            </div>
        )
    }

    return (
        <div className="glass-card p-6">
            <h2 className="text-lg font-semibold mb-4">Savings vs Skill Acquisition (30 Days)</h2>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                        <XAxis
                            dataKey="date"
                            stroke="var(--text-muted)"
                            fontSize={12}
                            tickLine={false}
                        />
                        <YAxis
                            yAxisId="left"
                            stroke="var(--text-muted)"
                            fontSize={12}
                            tickLine={false}
                            tickFormatter={(value) => `₹${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`}
                        />
                        <YAxis
                            yAxisId="right"
                            orientation="right"
                            stroke="var(--text-muted)"
                            fontSize={12}
                            tickLine={false}
                            tickFormatter={(value) => `${value}h`}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'var(--bg-card)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '8px',
                                color: 'var(--text-primary)'
                            }}
                            formatter={(value: any, name?: string) => [
                                (name || '') === 'Savings' ? `₹${(value || 0).toLocaleString()}` : `${value || 0}h`,
                                name || ''
                            ]}
                        />
                        <Legend
                            wrapperStyle={{ color: 'var(--text-secondary)' }}
                        />
                        <Line
                            yAxisId="left"
                            type="monotone"
                            dataKey="savings"
                            name="Savings"
                            stroke="#6366f1"
                            strokeWidth={2}
                            dot={{ fill: '#6366f1', strokeWidth: 0, r: 3 }}
                            activeDot={{ r: 5, fill: '#6366f1' }}
                        />
                        <Line
                            yAxisId="right"
                            type="monotone"
                            dataKey="skillHours"
                            name="Skill Hours"
                            stroke="#4ade80"
                            strokeWidth={2}
                            strokeDasharray="5 5"
                            dot={{ fill: '#4ade80', strokeWidth: 0, r: 3 }}
                            activeDot={{ r: 5, fill: '#4ade80' }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}
