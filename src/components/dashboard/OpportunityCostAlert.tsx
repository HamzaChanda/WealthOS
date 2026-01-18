'use client'

import { AlertTriangle, Clock, X, TrendingDown } from 'lucide-react'
import { formatCurrency, cn } from '@/lib/utils'
import { calculateDaysDelayed } from '@/lib/utils/opportunity-cost'

interface OpportunityCostAlertProps {
    expenseAmount: number
    averageDailySavings: number
    targetItem: {
        itemName: string
        price: number
    }
    onDismiss?: () => void
    className?: string
}

export function OpportunityCostAlert({
    expenseAmount,
    averageDailySavings,
    targetItem,
    onDismiss,
    className
}: OpportunityCostAlertProps) {
    const impact = calculateDaysDelayed(expenseAmount, averageDailySavings, targetItem)

    if (!expenseAmount || expenseAmount <= 0) return null

    const severityColors = {
        LOW: {
            bg: 'from-emerald-500/10 to-emerald-500/5',
            border: 'border-emerald-500/20',
            icon: 'text-emerald-400',
            text: 'text-emerald-400'
        },
        MEDIUM: {
            bg: 'from-amber-500/10 to-amber-500/5',
            border: 'border-amber-500/20',
            icon: 'text-amber-400',
            text: 'text-amber-400'
        },
        HIGH: {
            bg: 'from-orange-500/10 to-orange-500/5',
            border: 'border-orange-500/20',
            icon: 'text-orange-400',
            text: 'text-orange-400'
        },
        CRITICAL: {
            bg: 'from-rose-500/10 to-rose-500/5',
            border: 'border-rose-500/20',
            icon: 'text-rose-400',
            text: 'text-rose-400'
        }
    }

    const colors = severityColors[impact.severity]

    return (
        <div
            className={cn(
                // Glassmorphism base
                "relative overflow-hidden rounded-2xl",
                "bg-gradient-to-br backdrop-blur-md",
                "border border-white/10",
                "shadow-[0_8px_32px_rgba(0,0,0,0.12)]",
                // Severity-specific gradients
                colors.bg,
                colors.border,
                className
            )}
        >
            {/* Glassmorphism shine effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />

            <div className="relative p-5">
                <div className="flex items-start gap-4">
                    {/* Icon container with glow */}
                    <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
                        "bg-gradient-to-br from-white/10 to-white/5",
                        "border border-white/10",
                        "shadow-lg"
                    )}>
                        <TrendingDown className={cn("w-6 h-6", colors.icon)} />
                    </div>

                    <div className="flex-1 min-w-0">
                        {/* Header */}
                        <div className="flex items-center gap-2 mb-1">
                            <span className={cn("text-xs font-bold uppercase tracking-widest", colors.text)}>
                                Opportunity Cost
                            </span>
                            {impact.severity === 'CRITICAL' && (
                                <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-bold uppercase">
                                    High Impact
                                </span>
                            )}
                        </div>

                        {/* Main message */}
                        <p className="text-white font-semibold text-base leading-snug">
                            This {formatCurrency(expenseAmount)} purchase delays your{' '}
                            <span className="text-white/90">{targetItem.itemName}</span> by{' '}
                            <span className={cn("font-bold", colors.text)}>
                                {impact.formattedDays}
                            </span>.
                        </p>

                        {/* Sub-message */}
                        <p className="text-white/50 text-xs mt-2 flex items-center gap-1.5">
                            <Clock className="w-3 h-3" />
                            Worth it for the experience, or reach your goal faster?
                        </p>
                    </div>

                    {/* Dismiss button */}
                    {onDismiss && (
                        <button
                            onClick={onDismiss}
                            className={cn(
                                "w-8 h-8 rounded-lg flex items-center justify-center",
                                "bg-white/5 hover:bg-white/10 border border-white/10",
                                "transition-all duration-200"
                            )}
                        >
                            <X className="w-4 h-4 text-white/40 hover:text-white/60" />
                        </button>
                    )}
                </div>

                {/* Progress indicator - how much of the goal this expense represents */}
                <div className="mt-4 pt-4 border-t border-white/5">
                    <div className="flex items-center justify-between text-xs text-white/40 mb-2">
                        <span>Impact on {targetItem.itemName}</span>
                        <span className="font-medium text-white/60">
                            {((expenseAmount / targetItem.price) * 100).toFixed(1)}% of goal
                        </span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div
                            className={cn(
                                "h-full rounded-full transition-all duration-500",
                                impact.severity === 'LOW' && "bg-emerald-500",
                                impact.severity === 'MEDIUM' && "bg-amber-500",
                                impact.severity === 'HIGH' && "bg-orange-500",
                                impact.severity === 'CRITICAL' && "bg-rose-500"
                            )}
                            style={{ width: `${Math.min(100, (expenseAmount / targetItem.price) * 100)}%` }}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
