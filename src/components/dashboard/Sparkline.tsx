'use client'

import React from 'react'
import { LineChart, Line, ResponsiveContainer } from 'recharts'

interface SparklineProps {
    data: number[]
    color?: string
}

export function Sparkline({ data, color = "#6366f1" }: SparklineProps) {
    const chartData = data.map((value, index) => ({ value, index }))

    return (
        <div className="h-full w-full min-h-[40px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <LineChart data={chartData}>
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke={color}
                        strokeWidth={2}
                        dot={false}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    )
}
