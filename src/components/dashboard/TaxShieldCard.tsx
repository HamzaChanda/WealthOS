'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, ArrowRight, TrendingUp, Landmark, Calculator } from 'lucide-react'
import { cn, formatCurrency } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'

interface TaxReport {
    totalInvested: number
    limitReachedPercent: number
    annualTaxSaved: number
    monthlyTakeHomeIncrease: number
    remainingLimit: number
}

export function TaxShieldCard({ report }: { report: TaxReport | null }) {
    if (!report) return null;

    return (
        <Card className="bento-card col-span-1 border-emerald-500/20 bg-emerald-500/5 relative overflow-hidden group h-full">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-emerald-500/10 transition-colors duration-500" />

            <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between space-y-0">
                <div>
                    <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-emerald-400" />
                        Tax Shield (80C)
                    </CardTitle>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight mt-1">Reclaimed Wealth Tracker</p>
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-full text-[10px] font-bold text-emerald-400 uppercase tracking-tighter">
                    FY {new Date().getFullYear()}-{new Date().getFullYear() + 1}
                </div>
            </CardHeader>

            <CardContent className="p-4 pt-6 space-y-4">
                <div className="p-4 rounded-2xl bg-zinc-950/50 border border-white/5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-10">
                        <TrendingUp className="w-12 h-12 text-emerald-400" />
                    </div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Annual Tax Saved</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-emerald-400">{formatCurrency(report.annualTaxSaved)}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-1">
                        Take-home increase: <span className="text-emerald-500/80 font-bold">+{formatCurrency(report.monthlyTakeHomeIncrease)}/mo</span>
                    </p>
                </div>

                <div className="space-y-3">
                    <div>
                        <div className="flex justify-between items-center mb-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">80C Limit Utilization</span>
                            <span className="text-[10px] font-bold text-slate-300">{report.limitReachedPercent.toFixed(0)}%</span>
                        </div>
                        <Progress value={report.limitReachedPercent} className="h-1.5 bg-zinc-900" />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div className="p-2 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                            <p className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter mb-0.5">Total Invested</p>
                            <p className="text-[11px] font-bold text-slate-300">{formatCurrency(report.totalInvested)}</p>
                        </div>
                        <div className="p-2 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                            <p className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter mb-0.5">Remaining GAP</p>
                            <p className="text-[11px] font-bold text-slate-300">{formatCurrency(report.remainingLimit)}</p>
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => window.location.href = '/dashboard/transactions'}
                    className="w-full mt-2 py-2.5 text-[10px] font-bold uppercase tracking-widest bg-zinc-900 border border-white/5 rounded-xl text-slate-400 hover:text-white hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all flex items-center justify-center gap-2 group/btn"
                >
                    Optimize Tax Shield
                    <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                </button>
            </CardContent>
        </Card>
    )
}
