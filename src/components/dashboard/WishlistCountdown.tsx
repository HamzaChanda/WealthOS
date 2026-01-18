'use client'

import { Clock, Target, Calendar, ChevronRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { formatCurrency, calculateProgress, cn } from '@/lib/utils'

interface WishlistCountdownProps {
    items?: {
        id: string
        name: string
        price: number
        daysRemaining: number
    }[]
    dailyNetSavings: number
}

export function WishlistCountdown({ items = [], dailyNetSavings }: WishlistCountdownProps) {
    if (items.length === 0) {
        return (
            <div className="bento-card border-0 flex flex-col items-center justify-center text-center">
                <div className="p-4 rounded-full bg-slate-500/5 mb-4">
                    <Target className="w-10 h-10 text-slate-500/20" strokeWidth={1} />
                </div>
                <p className="text-sm font-bold text-slate-500">No active acquisition targets.</p>
                <p className="text-xs text-slate-600 mt-1">Add items to activate the countdown.</p>
            </div>
        )
    }

    return (
        <div className="bento-card border-0 inner-glow">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20">
                        <Target className="w-4 h-4 text-rose-400" strokeWidth={1.5} />
                    </div>
                    <p className="label-muted">Acquisition Timeline</p>
                </div>
                <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-1.5">
                    <div className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-bold text-emerald-400 tracking-tight">
                        {formatCurrency(dailyNetSavings)}/d Velocity
                    </span>
                </div>
            </div>

            <div className="space-y-8">
                {items.slice(0, 3).map((item) => {
                    const isReady = item.daysRemaining <= 0

                    return (
                        <div key={item.id} className="group relative">
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <h4 className="text-sm font-bold text-white group-hover:text-rose-400 transition-colors">{item.name}</h4>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">{formatCurrency(item.price)} Budget</p>
                                </div>
                                <div className="text-right">
                                    <div className={cn(
                                        "flex items-center gap-2 justify-end px-2 py-1 rounded-md transition-colors",
                                        isReady ? "bg-emerald-500/10 text-emerald-400" : "bg-zinc-800/50 text-slate-300"
                                    )}>
                                        <Clock className="w-3 h-3" />
                                        <span className="text-[10px] font-black tracking-widest uppercase">
                                            {isReady ? 'ACQUIRABLE' : `${item.daysRemaining} days`}
                                        </span>
                                    </div>
                                    <p className="text-[9px] font-bold text-slate-600 uppercase tracking-tighter mt-1">Projection</p>
                                </div>
                            </div>
                            <div className="progress-slim">
                                <div
                                    className={cn(
                                        "h-full rounded-full transition-all duration-1000",
                                        isReady ? "progress-gradient-emerald" : "bg-gradient-to-r from-rose-600 to-rose-400/80"
                                    )}
                                    style={{ width: isReady ? '100%' : '0%' }}
                                />
                            </div>
                        </div>
                    )
                })}
            </div>

            {items.length > 3 && (
                <button className="w-full mt-8 py-3 border-t border-white/5 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 hover:text-white transition-all flex items-center justify-center gap-2">
                    Open Full Strategy <ChevronRight className="w-3 h-3 group-hover:translate-x-1" />
                </button>
            )}
        </div>
    )
}
