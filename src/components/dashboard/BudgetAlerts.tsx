'use client'

import { AlertTriangle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'
import Link from 'next/link'
import { TransactionCategory } from '@/types'
import { cn } from '@/lib/utils'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

interface BudgetAlert {
    id: string
    category: TransactionCategory
    monthlyLimit: number
    spent: number
    percentUsed: number
    remaining: number
    isOverBudget: boolean
    isNearLimit: boolean
}

interface BudgetAlertsProps {
    alerts: BudgetAlert[]
}

const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
        FOOD: '🍔',
        TRANSPORT: '🚗',
        UTILITIES: '💡',
        RENT: '🏠',
        ENTERTAINMENT: '🎮',
        SHOPPING: '🛍️',
        HEALTHCARE: '🏥',
        EDUCATION: '📚',
        LUXURY: '💎',
        INVESTMENT: '🏛️',
        SUBSCRIPTION: '🔄',
        OTHER: '📦'
    }
    return icons[category] || '📦'
}

export function BudgetAlerts({ alerts }: BudgetAlertsProps) {
    if (alerts.length === 0) return null

    // Sort by percentage used descending
    const sortedAlerts = [...alerts].sort((a, b) => b.percentUsed - a.percentUsed)

    return (
        <div className="bento-card p-4">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-rose-500/10">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                    </div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Budget Alerts</p>
                </div>
                <Link href="/dashboard/budget">
                    <Badge variant="outline" className="text-[10px] cursor-pointer hover:bg-accent h-5 px-2">
                        View All
                    </Badge>
                </Link>
            </div>

            {/* Compact horizontal chips */}
            <TooltipProvider>
                <div className="flex flex-wrap gap-2">
                    {sortedAlerts.map(alert => {
                        const isCritical = alert.percentUsed >= 90
                        const isOver = alert.isOverBudget

                        return (
                            <Tooltip key={alert.id}>
                                <TooltipTrigger asChild>
                                    <div
                                        className={cn(
                                            "flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium cursor-default transition-all border",
                                            isOver
                                                ? "bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-[0_0_10px_rgba(244,63,94,0.2)] animate-pulse"
                                                : isCritical
                                                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-[0_0_8px_rgba(245,158,11,0.15)]"
                                                    : "bg-zinc-800/50 text-slate-300 border-white/5"
                                        )}
                                    >
                                        <span>{getCategoryIcon(alert.category)}</span>
                                        <span className="capitalize">{alert.category.toLowerCase().replace('_', ' ')}</span>
                                        <span className={cn(
                                            "font-bold",
                                            isOver ? "text-rose-400" : isCritical ? "text-amber-400" : "text-slate-400"
                                        )}>
                                            {isOver ? 'OVER' : `${alert.percentUsed.toFixed(0)}%`}
                                        </span>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent side="bottom" className="bg-zinc-900 border-white/10">
                                    <div className="text-xs space-y-1 p-1">
                                        <p className="font-semibold capitalize">{alert.category.toLowerCase()}</p>
                                        <p className="text-slate-400">
                                            {formatCurrency(alert.spent)} / {formatCurrency(alert.monthlyLimit)}
                                        </p>
                                        <p className={isOver ? "text-rose-400" : isCritical ? "text-amber-400" : "text-slate-400"}>
                                            {alert.remaining >= 0
                                                ? `${formatCurrency(alert.remaining)} left`
                                                : `${formatCurrency(Math.abs(alert.remaining))} over`
                                            }
                                        </p>
                                    </div>
                                </TooltipContent>
                            </Tooltip>
                        )
                    })}
                </div>
            </TooltipProvider>
        </div>
    )
}
