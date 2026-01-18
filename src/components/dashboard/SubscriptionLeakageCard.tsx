'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, ArrowRight, ZapOff, Ghost } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Leak {
    name: string
    monthlyAmount: number
    annualCost: number
    daysDelayedPerYear: number
    percentOfGoal: string
    targetName: string
    threeYearImpact: number
    fiveYearImpact: number
}

interface SubscriptionReport {
    targetName: string
    totalAnnualLeak: number
    totalDaysDelayed: number
    detailedLeaks: Leak[]
    threeYearTotal: number
    fiveYearTotal: number
    reroutingAdvice: string
}

export function SubscriptionLeakageCard({ report }: { report: SubscriptionReport | null }) {
    if (!report || report.detailedLeaks.length === 0) return null;

    return (
        <Card className="bento-card col-span-1 border-rose-500/20 bg-rose-500/5 relative overflow-hidden group h-full">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-rose-500/10 transition-colors duration-500" />

            <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between space-y-0">
                <div>
                    <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <ZapOff className="w-4 h-4 text-rose-400" />
                        CapEx Audit
                    </CardTitle>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight mt-1">Leakage Detection Active</p>
                </div>
                <div className="bg-rose-500/10 border border-rose-500/20 px-2 py-1 rounded-full text-[10px] font-bold text-rose-400 uppercase tracking-tighter">
                    {report.detailedLeaks.length} Active Leaks
                </div>
            </CardHeader>

            <CardContent className="p-4 pt-6 space-y-4">
                <div className="p-4 rounded-2xl bg-zinc-950/50 border border-white/5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-10">
                        <Ghost className="w-12 h-12 text-rose-400" />
                    </div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Total Drag</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-rose-400 italic">₹{(report.totalAnnualLeak / 1000).toFixed(1)}K <span className="text-xs not-italic text-zinc-500">/ Year</span></span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-2 leading-relaxed">
                        {report.reroutingAdvice}
                    </p>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                        <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                            <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-1">3YR Drag</p>
                            <p className="text-sm font-black text-zinc-300">₹{(report.threeYearTotal / 1000).toFixed(0)}K</p>
                        </div>
                        <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                            <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-1">5YR Drag</p>
                            <p className="text-sm font-black text-zinc-300">₹{(report.fiveYearTotal / 1000).toFixed(0)}K</p>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        {report.detailedLeaks.slice(0, 3).map((leak, i) => (
                            <div key={i} className="flex justify-between items-center p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05] group/item hover:bg-rose-500/10 transition-all cursor-pointer">
                                <div className="flex flex-col">
                                    <span className="text-xs font-bold text-slate-300">{leak.name}</span>
                                    <span className="text-[9px] text-slate-500 font-medium tracking-tight">₹{leak.monthlyAmount}/mo</span>
                                </div>
                                <div className="text-right">
                                    <span className="text-[10px] font-bold text-rose-400">+{leak.daysDelayedPerYear}d</span>
                                    <div className="text-[8px] text-zinc-600 font-black uppercase tracking-tighter">DELAY</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <button
                    onClick={() => window.location.href = '/dashboard/transactions'}
                    className="w-full mt-2 py-3 text-[10px] font-black uppercase tracking-[0.2em] bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 hover:bg-rose-500/20 transition-all flex items-center justify-center gap-2 group/btn italic"
                >
                    OPTIMIZE MATRIX
                    <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                </button>
            </CardContent>
        </Card>
    )
}
