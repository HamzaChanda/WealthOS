'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Shield, TrendingUp, Zap, ChevronRight, CheckCircle, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { TaxOptimizationPlan, TaxInvestment } from '@/actions/tax-optimizer.actions'

interface TaxShieldAuditorProps {
    data: TaxOptimizationPlan
    className?: string
}

const priorityColors = {
    HIGH: 'from-rose-500 to-red-600',
    MEDIUM: 'from-amber-500 to-orange-600',
    LOW: 'from-emerald-500 to-teal-600'
}

const priorityBg = {
    HIGH: 'bg-rose-500/10 border-rose-500/20',
    MEDIUM: 'bg-amber-500/10 border-amber-500/20',
    LOW: 'bg-emerald-500/10 border-emerald-500/20'
}

export function TaxShieldAuditor({ data, className }: TaxShieldAuditorProps) {
    const circumference = 2 * Math.PI * 40
    const progress = (data.utilizationPercent / 100) * circumference

    return (
        <div className={cn(
            "premium-glass rounded-[2rem] border border-white/5 p-6",
            className
        )}>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
                        <Shield className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white">Tax Shield Auditor</h3>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">FY 2024-25</p>
                    </div>
                </div>
                <div className={cn(
                    "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border",
                    data.recommendedRegime === 'OLD'
                        ? 'bg-indigo-500/10 border-indigo-500/20'
                        : 'bg-cyan-500/10 border-cyan-500/20'
                )}>
                    <span className={cn(
                        "bg-gradient-to-r bg-clip-text text-transparent",
                        data.recommendedRegime === 'OLD'
                            ? 'from-indigo-400 to-violet-500'
                            : 'from-cyan-400 to-blue-500'
                    )}>
                        {data.recommendedRegime} Regime
                    </span>
                </div>
            </div>

            {/* Shield Meter & Summary */}
            <div className="grid grid-cols-2 gap-6 mb-6">
                {/* Utilization Gauge */}
                <div className="flex flex-col items-center justify-center">
                    <div className="relative w-24 h-24">
                        <svg className="w-full h-full -rotate-90">
                            <circle
                                cx="48"
                                cy="48"
                                r="40"
                                strokeWidth="8"
                                stroke="rgb(39 39 42 / 0.5)"
                                fill="none"
                            />
                            <motion.circle
                                cx="48"
                                cy="48"
                                r="40"
                                strokeWidth="8"
                                stroke="url(#shieldGradient)"
                                fill="none"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                initial={{ strokeDashoffset: circumference }}
                                animate={{ strokeDashoffset: circumference - progress }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                            />
                            <defs>
                                <linearGradient id="shieldGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#10b981" />
                                    <stop offset="100%" stopColor="#14b8a6" />
                                </linearGradient>
                            </defs>
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-xl font-black text-white">{data.utilizationPercent}%</span>
                            <span className="text-[8px] font-bold text-zinc-500 uppercase">Utilized</span>
                        </div>
                    </div>
                    <p className="text-[10px] text-zinc-500 text-center mt-2">
                        ₹{(data.totalDeductions / 1000).toFixed(0)}K of ₹{(data.maxPossibleDeductions / 1000).toFixed(0)}K
                    </p>
                </div>

                {/* Quick Stats */}
                <div className="space-y-3">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                        <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">Potential Savings</p>
                        <p className="text-lg font-black text-emerald-400">₹{(data.totalPotentialSavings / 1000).toFixed(1)}K</p>
                    </div>
                    <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                        <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">Monthly Impact</p>
                        <p className="text-lg font-black text-cyan-400">+₹{data.monthlyImpact.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            {/* Regime Comparison */}
            <div className="grid grid-cols-2 gap-3 mb-6">
                <div className={cn(
                    "p-3 rounded-xl border",
                    data.recommendedRegime === 'OLD'
                        ? 'bg-indigo-500/10 border-indigo-500/30'
                        : 'bg-white/5 border-white/5'
                )}>
                    <div className="flex items-center gap-2 mb-1">
                        {data.recommendedRegime === 'OLD' && <CheckCircle className="w-3 h-3 text-emerald-400" />}
                        <p className="text-[9px] font-bold text-zinc-400 uppercase">Old Regime</p>
                    </div>
                    <p className="text-sm font-black text-white">₹{(data.oldRegimeTax / 1000).toFixed(0)}K</p>
                </div>
                <div className={cn(
                    "p-3 rounded-xl border",
                    data.recommendedRegime === 'NEW'
                        ? 'bg-cyan-500/10 border-cyan-500/30'
                        : 'bg-white/5 border-white/5'
                )}>
                    <div className="flex items-center gap-2 mb-1">
                        {data.recommendedRegime === 'NEW' && <CheckCircle className="w-3 h-3 text-emerald-400" />}
                        <p className="text-[9px] font-bold text-zinc-400 uppercase">New Regime</p>
                    </div>
                    <p className="text-sm font-black text-white">₹{(data.newRegimeTax / 1000).toFixed(0)}K</p>
                </div>
            </div>

            {/* Investment Opportunities */}
            {data.investments.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Zap className="w-3 h-3 text-amber-400" />
                        <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Optimization Opportunities</p>
                    </div>
                    <div className="space-y-2">
                        {data.investments.slice(0, 3).map((investment, index) => (
                            <InvestmentCard key={investment.id} investment={investment} index={index} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

function InvestmentCard({ investment, index }: { investment: TaxInvestment; index: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + index * 0.1 }}
            className={cn(
                "p-4 rounded-xl border",
                priorityBg[investment.priority]
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={cn(
                            "px-2 py-0.5 rounded text-[8px] font-black uppercase bg-gradient-to-r text-white",
                            priorityColors[investment.priority]
                        )}>
                            {investment.priority}
                        </span>
                        <span className="text-[9px] font-bold text-zinc-500">{investment.section}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white mb-1">{investment.name}</h4>
                    <p className="text-[10px] text-zinc-400 leading-relaxed">{investment.description}</p>
                </div>
                <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-emerald-400">+₹{(investment.potentialSaving / 1000).toFixed(1)}K</p>
                    <p className="text-[9px] text-zinc-500">Invest ₹{(investment.suggestedAmount / 1000).toFixed(0)}K</p>
                </div>
            </div>
        </motion.div>
    )
}
