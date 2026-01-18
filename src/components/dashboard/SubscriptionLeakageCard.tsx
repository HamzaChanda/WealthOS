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
}

interface SubscriptionReport {
    targetName: string
    totalAnnualLeak: number
    totalDaysDelayed: number
    detailedLeaks: Leak[]
}

export function SubscriptionLeakageCard({ report }: { report: SubscriptionReport | null }) {
    if (!report || report.detailedLeaks.length === 0) return null;

    return (
        <Card className="bento-card col-span-1 border-amber-500/20 bg-amber-500/5 relative overflow-hidden group h-full">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-amber-500/10 transition-colors duration-500" />

            <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between space-y-0">
                <div>
                    <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <ZapOff className="w-4 h-4 text-amber-400" />
                        Subscription Leakage
                    </CardTitle>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight mt-1">Opportunity Cost Analysis</p>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded-full text-[10px] font-bold text-amber-400 uppercase tracking-tighter">
                    {report.detailedLeaks.length} Active Leaks
                </div>
            </CardHeader>

            <CardContent className="p-4 pt-6 space-y-4">
                <div className="p-4 rounded-2xl bg-zinc-950/50 border border-white/5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-10">
                        <Ghost className="w-12 h-12 text-amber-400" />
                    </div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Total Goal Delay</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-amber-400">{report.totalDaysDelayed} Days / Year</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-1">
                        Impact on: <span className="text-amber-500/80 font-bold">{report.targetName}</span>
                    </p>
                </div>

                <div className="space-y-1.5">
                    {report.detailedLeaks.slice(0, 3).map((leak, i) => (
                        <div key={i} className="flex justify-between items-center p-2 rounded-xl bg-white/[0.02] border border-white/[0.05] group/item hover:bg-white/[0.05] transition-all">
                            <div className="flex flex-col">
                                <span className="text-xs font-bold text-slate-300">{leak.name}</span>
                                <span className="text-[9px] text-slate-500 font-medium tracking-tight">₹{leak.monthlyAmount}/mo</span>
                            </div>
                            <div className="text-right">
                                <span className="text-[10px] font-bold text-rose-400/90">+{leak.daysDelayedPerYear} days</span>
                                <div className="text-[8px] text-slate-500 font-black uppercase tracking-tighter">delay</div>
                            </div>
                        </div>
                    ))}
                </div>

                <button
                    onClick={() => window.location.href = '/dashboard/transactions'}
                    className="w-full mt-2 py-2.5 text-[10px] font-bold uppercase tracking-widest bg-zinc-900 border border-white/5 rounded-xl text-slate-400 hover:text-white hover:border-amber-500/30 hover:bg-amber-500/5 transition-all flex items-center justify-center gap-2 group/btn"
                >
                    Optimize Subscriptions
                    <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                </button>
            </CardContent>
        </Card>
    )
}
