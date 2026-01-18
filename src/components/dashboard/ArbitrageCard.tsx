'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Rocket, Clock, Zap, Target, TrendingUp } from 'lucide-react'
import { cn, formatCurrency } from '@/lib/utils'

interface ArbitrageCardProps {
    analytics: {
        totalFreelanceIncome: number
        totalEffortHours: number
        avgEfficiency: string
        totalDaysSaved: string
        topProject: {
            name: string
            efficiency: string
            totalEarned: number
        } | null
        recentArbitrage: any[]
    }
}

export function ArbitrageCard({ analytics }: ArbitrageCardProps) {
    if (!analytics || analytics.totalFreelanceIncome === 0) {
        return (
            <Card className="bento-card border-0 overflow-hidden bg-zinc-900/50">
                <CardContent className="h-full flex flex-col items-center justify-center p-6 text-center">
                    <Zap className="w-10 h-10 text-slate-700 mb-4" />
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest">Arbitrage Engine</h3>
                    <p className="text-xs text-slate-600 mt-2 max-w-[200px]">Log freelance hours to see how side-hustles accelerate your freedom.</p>
                </CardContent>
            </Card>
        )
    }

    const efficiency = parseFloat(analytics.avgEfficiency)
    const isHighROI = efficiency > 1.5

    return (
        <Card className="bento-card border-0 overflow-hidden group relative">
            {/* Background Glow */}
            <div className={cn(
                "absolute -top-24 -right-24 w-48 h-48 blur-[80px] rounded-full opacity-20 transition-colors duration-1000",
                isHighROI ? "bg-indigo-500" : "bg-blue-500"
            )} />

            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                            <Rocket className="w-4 h-4" />
                        </div>
                        <CardTitle className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Freelance Arbitrage</CardTitle>
                    </div>
                    <Badge className={cn(
                        "text-[10px] font-bold px-2 py-0.5 border duration-500 transition-all",
                        isHighROI
                            ? "bg-indigo-500/20 text-indigo-400 border-indigo-500/30"
                            : "bg-blue-500/20 text-blue-400 border-blue-500/30"
                    )}>
                        {efficiency}X ROI
                    </Badge>
                </div>
            </CardHeader>

            <CardContent className="space-y-6 pt-2">
                {/* Main Metric */}
                <div>
                    <div className="flex items-baseline gap-2">
                        <h2 className="text-4xl font-black text-white tracking-tighter">
                            {analytics.totalDaysSaved}
                        </h2>
                        <span className="text-sm font-bold text-indigo-400 uppercase tracking-widest">Days Saved</span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium mt-1 leading-relaxed">
                        Side-hustles are earning you <span className="text-white">Time Profit</span>. You've accelerated your primary goal by {analytics.totalDaysSaved} full days.
                    </p>
                </div>

                {/* Efficiency Stats */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-zinc-900/50 border border-white/5">
                        <div className="flex items-center gap-1.5 mb-1">
                            <Clock className="w-3 h-3 text-slate-500" />
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total Effort</span>
                        </div>
                        <p className="text-lg font-bold text-white">{analytics.totalEffortHours} <span className="text-[10px] text-slate-500">hrs</span></p>
                    </div>
                    <div className="p-3 rounded-xl bg-zinc-900/50 border border-white/5">
                        <div className="flex items-center gap-1.5 mb-1">
                            <TrendingUp className="w-3 h-3 text-emerald-500" />
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Time Payout</span>
                        </div>
                        <p className="text-lg font-bold text-white">{formatCurrency(analytics.totalFreelanceIncome)}</p>
                    </div>
                </div>

                {/* Top Project Insight */}
                {analytics.topProject && (
                    <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 to-transparent border border-indigo-500/10 relative overflow-hidden">
                        <div className="flex items-center gap-2 mb-2">
                            <Zap className="w-3.5 h-3.5 text-indigo-400" />
                            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Top ROI Project</span>
                        </div>
                        <div className="flex justify-between items-end">
                            <div>
                                <p className="text-sm font-bold text-white mb-0.5 truncate max-w-[140px]">{analytics.topProject.name}</p>
                                <p className="text-[10px] text-slate-500 font-medium">{analytics.topProject.efficiency}x day job rate</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs font-bold text-indigo-400">+{formatCurrency(analytics.topProject.totalEarned)}</p>
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
