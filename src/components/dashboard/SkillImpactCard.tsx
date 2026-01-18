'use client'

import React from 'react'
import { Rocket, Target, Zap, TrendingUp } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface SkillImpactCardProps {
    data: {
        skillName: string
        targetItem: string
        currentDays: number
        projectedDays: number
        daysSaved: number
        projectedSalary: string
        accelerationPercentage: string
        message: string
    } | null
}

export function SkillImpactCard({ data }: SkillImpactCardProps) {
    if (!data) return null

    return (
        <div className="glass-card p-6 overflow-hidden relative">
            {/* Background Decorative Element */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />

            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white tracking-tight">Growth Catalyst</h3>
                    <p className="text-xs text-slate-400 font-medium">ROI of your current focus</p>
                </div>
            </div>

            <div className="mb-6">
                <h4 className="text-emerald-400 font-bold text-xl mb-1">{data.skillName}</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                    Mastering this skill projects a jump to <span className="text-white font-bold">₹{parseFloat(data.projectedSalary).toLocaleString()}</span> annual CTC.
                </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                    <div className="flex items-center gap-2 mb-1">
                        <Target className="w-3 h-3 text-indigo-400" />
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Target Item</span>
                    </div>
                    <p className="text-sm font-bold text-white truncate">{data.targetItem}</p>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                    <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="w-3 h-3 text-emerald-400" />
                        <span className="text-[10px] uppercase font-bold text-emerald-500/60 tracking-wider">Acceleration</span>
                    </div>
                    <p className="text-sm font-bold text-emerald-400">{data.accelerationPercentage}% Faster</p>
                </div>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-between">
                <div>
                    <span className="text-[10px] uppercase font-bold text-indigo-300 tracking-widest block mb-1">Time Saved</span>
                    <p className="text-2xl font-black text-white italic">-{data.daysSaved} DAYS</p>
                </div>
                <Rocket className="w-8 h-8 text-indigo-400 opacity-50" />
            </div>

            <p className="mt-4 text-[10px] text-slate-500 font-medium text-center">
                *Based on weighted market demand for {data.skillName}
            </p>
        </div>
    )
}
