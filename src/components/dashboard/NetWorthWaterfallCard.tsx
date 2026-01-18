'use client'

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wallet, TrendingUp, AlertTriangle, Coins, LineChart, Building2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatNetWorth } from "@/lib/utils/portfolio-math"

interface NetWorthWaterfallCardProps {
    portfolio: {
        netWorth: number
        totalAssetValue: number
        liquidityRatio: string
        isIlliquid: boolean
        breakdown: {
            cash: number
            equity: number
            stocks: number
            crypto: number
        }
        assetCount: number
        topAsset: { name: string; value: number; type: string } | null
    } | null
}

export function NetWorthWaterfallCard({ portfolio }: NetWorthWaterfallCardProps) {
    if (!portfolio) return null;

    const { netWorth, breakdown, liquidityRatio, isIlliquid, assetCount, topAsset } = portfolio;

    // Calculate percentages for stacked bar
    const total = netWorth || 1;
    const cashPercent = (breakdown.cash / total) * 100;
    const equityPercent = (breakdown.equity / total) * 100;
    const stockPercent = (breakdown.stocks / total) * 100;
    const cryptoPercent = (breakdown.crypto / total) * 100;

    return (
        <Card className="bento-card border-none bg-zinc-900/40 inner-glow overflow-hidden group h-full">
            <CardContent className="p-5 flex flex-col h-full">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                            <Wallet className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Net Worth</p>
                            <p className="text-2xl font-black text-white tracking-tight">{formatNetWorth(netWorth)}</p>
                        </div>
                    </div>
                    {isIlliquid && (
                        <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-[9px] uppercase font-bold px-2 py-1 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            Low Liquidity
                        </Badge>
                    )}
                </div>

                {/* Waterfall Bar */}
                <div className="mb-6">
                    <div className="h-4 rounded-full overflow-hidden flex bg-zinc-800/60 border border-white/5">
                        {cashPercent > 0 && (
                            <div
                                className="h-full bg-emerald-500 transition-all duration-1000"
                                style={{ width: `${cashPercent}%` }}
                                title={`Cash: ${formatNetWorth(breakdown.cash)}`}
                            />
                        )}
                        {equityPercent > 0 && (
                            <div
                                className="h-full bg-blue-500 transition-all duration-1000"
                                style={{ width: `${equityPercent}%` }}
                                title={`Equity: ${formatNetWorth(breakdown.equity)}`}
                            />
                        )}
                        {stockPercent > 0 && (
                            <div
                                className="h-full bg-purple-500 transition-all duration-1000"
                                style={{ width: `${stockPercent}%` }}
                                title={`Stocks: ${formatNetWorth(breakdown.stocks)}`}
                            />
                        )}
                        {cryptoPercent > 0 && (
                            <div
                                className="h-full bg-amber-500 transition-all duration-1000"
                                style={{ width: `${cryptoPercent}%` }}
                                title={`Crypto: ${formatNetWorth(breakdown.crypto)}`}
                            />
                        )}
                    </div>
                    {/* Legend */}
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-[9px] font-bold uppercase tracking-widest text-zinc-500">
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>Cash</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-blue-500" />
                            <span>Equity</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-purple-500" />
                            <span>Stocks</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-amber-500" />
                            <span>Crypto</span>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-zinc-800/40 border border-white/5">
                        <div className="flex items-center gap-2 mb-1">
                            <Coins className="w-3.5 h-3.5 text-zinc-500" />
                            <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Liquidity</p>
                        </div>
                        <p className={cn(
                            "text-lg font-bold",
                            parseFloat(liquidityRatio) < 20 ? "text-amber-400" : "text-emerald-400"
                        )}>{liquidityRatio}%</p>
                    </div>
                    <div className="p-3 rounded-xl bg-zinc-800/40 border border-white/5">
                        <div className="flex items-center gap-2 mb-1">
                            <LineChart className="w-3.5 h-3.5 text-zinc-500" />
                            <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Assets</p>
                        </div>
                        <p className="text-lg font-bold text-white">{assetCount}</p>
                    </div>
                </div>

                {/* Top Asset */}
                {topAsset && (
                    <div className="mt-auto p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                        <div className="flex items-center gap-3">
                            <Building2 className="w-4 h-4 text-indigo-400" />
                            <div className="flex-1">
                                <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Top Asset</p>
                                <p className="text-sm font-medium text-white">{topAsset.name}</p>
                            </div>
                            <p className="text-sm font-bold text-indigo-400">{formatNetWorth(topAsset.value)}</p>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
