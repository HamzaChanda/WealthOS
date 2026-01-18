'use client'

import { AlertTriangle, TrendingDown, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, cn } from '@/lib/utils'

interface MonthlySavingsBudgetAlertProps {
    monthlyCapacity: number
    usedThisMonth: number
    remaining: number
    percentageUsed: number
    status: 'safe' | 'warning' | 'critical' | 'exceeded'
    wishlistImpact: {
        affectedItems: number
        averageDelay: number
    }
}

export function MonthlySavingsBudgetAlert({
    monthlyCapacity,
    usedThisMonth,
    remaining,
    percentageUsed,
    status,
    wishlistImpact
}: MonthlySavingsBudgetAlertProps) {

    const getStatusConfig = () => {
        switch (status) {
            case 'exceeded':
                return {
                    icon: XCircle,
                    color: 'text-rose-400',
                    bgColor: 'bg-rose-500/10',
                    borderColor: 'border-rose-500/30',
                    barColor: 'bg-rose-500',
                    message: 'Monthly Wishlist Budget Exceeded!',
                    description: `You've spent ${formatCurrency(usedThisMonth)} of your ${formatCurrency(monthlyCapacity)} monthly capacity. Your wishlist timeline will be delayed.`
                }
            case 'critical':
                return {
                    icon: AlertTriangle,
                    color: 'text-amber-400',
                    bgColor: 'bg-amber-500/10',
                    borderColor: 'border-amber-500/30',
                    barColor: 'bg-amber-500',
                    message: 'Critical: Budget Almost Depleted',
                    description: `Only ${formatCurrency(remaining)} left for wishlist this month! Any new expenses will delay your goals.`
                }
            case 'warning':
                return {
                    icon: TrendingDown,
                    color: 'text-yellow-400',
                    bgColor: 'bg-yellow-500/10',
                    borderColor: 'border-yellow-500/30',
                    barColor: 'bg-yellow-500',
                    message: 'Wishlist Budget Running Low',
                    description: `${formatCurrency(remaining)} remaining of ${formatCurrency(monthlyCapacity)} monthly capacity. Be mindful of new expenses.`
                }
            default:
                return {
                    icon: CheckCircle2,
                    color: 'text-emerald-400',
                    bgColor: 'bg-emerald-500/10',
                    borderColor: 'border-emerald-500/30',
                    barColor: 'bg-emerald-500',
                    message: 'On Track With Savings',
                    description: `${formatCurrency(remaining)} available for wishlist goals this month.`
                }
        }
    }

    const config = getStatusConfig()
    const Icon = config.icon

    // Don't show alert if everything is safe
    if (status === 'safe') return null

    return (
        <Card className={cn(
            "border-l-4 overflow-hidden",
            config.borderColor,
            config.bgColor
        )}>
            <CardContent className="pt-6 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                        <Icon className={cn("w-5 h-5 shrink-0 mt-0.5", config.color)} />
                        <div className="flex-1">
                            <h3 className={cn("text-sm font-semibold mb-1", config.color)}>
                                {config.message}
                            </h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                {config.description}
                            </p>
                        </div>
                    </div>
                    <Badge variant="outline" className={cn(
                        "text-[10px] shrink-0",
                        config.borderColor,
                        config.color
                    )}>
                        {percentageUsed}% Used
                    </Badge>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Monthly Capacity Used</span>
                        <span className="font-medium">
                            {formatCurrency(usedThisMonth)} / {formatCurrency(monthlyCapacity)}
                        </span>
                    </div>
                    <Progress
                        value={Math.min(percentageUsed, 100)}
                        className="h-2"
                    />
                </div>

                {/* Wishlist Impact */}
                {wishlistImpact.affectedItems > 0 && (
                    <div className={cn(
                        "flex items-center gap-2 text-xs p-3 rounded-lg border",
                        config.bgColor,
                        config.borderColor
                    )}>
                        <Clock className={cn("w-3.5 h-3.5", config.color)} />
                        <span className="text-slate-300">
                            {status === 'exceeded' ? (
                                <>
                                    <span className="font-semibold">{wishlistImpact.affectedItems} wishlist items</span>
                                    {' '}delayed by ~{wishlistImpact.averageDelay} days
                                </>
                            ) : (
                                <>
                                    {formatCurrency(remaining)} protects <span className="font-semibold">{wishlistImpact.affectedItems} wishlist goals</span>
                                </>
                            )}
                        </span>
                    </div>
                )}

                {/* Action Message */}
                {status === 'exceeded' && (
                    <div className="pt-2 border-t border-white/5">
                        <p className="text-[10px] text-slate-400">
                            💡 <strong>Tip:</strong> Reduce non-essential expenses this month to get back on track for next month.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
