'use client'

import { AlertTriangle, Target, TrendingUp, XCircle, ArrowRight, HelpCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency, cn } from '@/lib/utils'

interface WishlistItem {
    id: string
    itemName: string
    price: number
    priority: number
    requiredMonthlySavings?: number
    targetDate?: Date | null
}

interface ConsolidatedWishlistAnalysisProps {
    items: WishlistItem[]
    monthlyIncome: number
    essentialExpenses: number
    savingsGoal: number
    netDiscretionary: number
}

export function ConsolidatedWishlistAnalysis({
    items,
    monthlyIncome,
    essentialExpenses,
    savingsGoal,
    netDiscretionary
}: ConsolidatedWishlistAnalysisProps) {
    if (items.length < 2) return null // Only show when 2+ items

    // Calculate TOTAL required monthly savings across ALL items
    const totalRequiredMonthlySavings = items.reduce((sum, item) => {
        return sum + (item.requiredMonthlySavings ?? 0)
    }, 0)

    // Calculate total wishlist value
    const totalWishlistValue = items.reduce((sum, item) => sum + item.price, 0)

    // Check for priority conflicts (same priority on different items)
    const priorityGroups = items.reduce((acc, item) => {
        acc[item.priority] = (acc[item.priority] || []).concat(item)
        return acc
    }, {} as Record<number, WishlistItem[]>)

    const conflictingPriorities = Object.entries(priorityGroups)
        .filter(([_, group]) => group.length > 1)
        .map(([priority, group]) => ({
            priority: Number(priority),
            items: group
        }))

    const hasPriorityConflict = conflictingPriorities.length > 0

    // REALITY CHECK: Is the total achievable?
    const capacityExceeded = totalRequiredMonthlySavings > netDiscretionary
    const excessAmount = Math.max(0, totalRequiredMonthlySavings - netDiscretionary)
    const feasibilityRatio = netDiscretionary > 0
        ? Math.min(100, Math.round((netDiscretionary / totalRequiredMonthlySavings) * 100))
        : 0

    // Status determination
    const status: 'impossible' | 'stretched' | 'feasible' =
        capacityExceeded && feasibilityRatio < 50 ? 'impossible' :
            capacityExceeded ? 'stretched' : 'feasible'

    // Calculate realistic timeline if we use ALL discretionary income
    const monthsToCompleteAll = netDiscretionary > 0
        ? Math.ceil(totalWishlistValue / netDiscretionary)
        : Infinity

    const getStatusConfig = () => {
        switch (status) {
            case 'impossible':
                return {
                    icon: XCircle,
                    color: 'text-rose-400',
                    bgColor: 'bg-rose-500/10',
                    borderColor: 'border-rose-500/30',
                    title: '🪞 Reality Check: Wishlist is Mathematically Impossible',
                    subtitle: `Your wishlist items together require ₹${formatCurrency(totalRequiredMonthlySavings)}/month, but you only have ₹${formatCurrency(netDiscretionary)}/month available after essentials.`
                }
            case 'stretched':
                return {
                    icon: AlertTriangle,
                    color: 'text-amber-400',
                    bgColor: 'bg-amber-500/10',
                    borderColor: 'border-amber-500/30',
                    title: '⚠️ Wishlist is Stretched Beyond Capacity',
                    subtitle: `Combined target savings exceed your capacity by ₹${formatCurrency(excessAmount)}/month. Consider prioritizing.`
                }
            default:
                return {
                    icon: TrendingUp,
                    color: 'text-emerald-400',
                    bgColor: 'bg-emerald-500/10',
                    borderColor: 'border-emerald-500/30',
                    title: '✓ Wishlist Goals Are Achievable',
                    subtitle: `You can allocate ₹${formatCurrency(totalRequiredMonthlySavings)}/month across all items within your capacity.`
                }
        }
    }

    const config = getStatusConfig()
    const Icon = config.icon

    return (
        <Card className={cn(
            "border-l-4 overflow-hidden mb-6",
            config.borderColor,
            config.bgColor
        )}>
            <CardContent className="pt-6 space-y-4">
                {/* Header */}
                <div className="flex items-start gap-3">
                    <Icon className={cn("w-5 h-5 shrink-0 mt-0.5", config.color)} />
                    <div className="flex-1">
                        <h3 className={cn("text-sm font-bold mb-1", config.color)}>
                            {config.title}
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            {config.subtitle}
                        </p>
                    </div>
                </div>

                {/* Financial Breakdown */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-zinc-900/50 p-3 rounded-lg border border-white/5">
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Total Wishlist</p>
                        <p className="text-sm font-bold text-white">{formatCurrency(totalWishlistValue)}</p>
                    </div>
                    <div className="bg-zinc-900/50 p-3 rounded-lg border border-white/5">
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Required/Month</p>
                        <p className={cn("text-sm font-bold", capacityExceeded ? "text-rose-400" : "text-emerald-400")}>
                            {formatCurrency(totalRequiredMonthlySavings)}
                        </p>
                    </div>
                    <div className="bg-zinc-900/50 p-3 rounded-lg border border-white/5">
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Your Capacity</p>
                        <p className="text-sm font-bold text-blue-400">{formatCurrency(netDiscretionary)}</p>
                    </div>
                    <div className="bg-zinc-900/50 p-3 rounded-lg border border-white/5">
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Feasibility</p>
                        <p className={cn("text-sm font-bold",
                            feasibilityRatio >= 100 ? "text-emerald-400" :
                                feasibilityRatio >= 50 ? "text-amber-400" : "text-rose-400"
                        )}>
                            {feasibilityRatio}%
                        </p>
                    </div>
                </div>

                {/* Priority Conflict Warning */}
                {hasPriorityConflict && (
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
                        <HelpCircle className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs font-bold text-purple-400 mb-1">Priority Conflict Detected</p>
                            <p className="text-[11px] text-slate-400">
                                {conflictingPriorities.map(cp => (
                                    <span key={cp.priority}>
                                        Priority {cp.priority}: {cp.items.map(i => i.itemName).join(' & ')}
                                    </span>
                                ))}
                                <br />
                                <span className="text-purple-300">Consider adjusting priorities to get a clear savings order.</span>
                            </p>
                        </div>
                    </div>
                )}

                {/* Smart Recommendation */}
                <div className={cn(
                    "p-4 rounded-lg border",
                    status === 'impossible' ? "bg-rose-500/5 border-rose-500/20" :
                        status === 'stretched' ? "bg-amber-500/5 border-amber-500/20" :
                            "bg-emerald-500/5 border-emerald-500/20"
                )}>
                    <div className="flex items-center gap-2 mb-2">
                        <Target className={cn("w-4 h-4", config.color)} />
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Smart Recommendation</p>
                    </div>

                    {status === 'impossible' ? (
                        <div className="text-sm text-slate-300 leading-relaxed space-y-2">
                            <p>
                                <span className="text-rose-400 font-bold">Hard Truth:</span> With ₹{formatCurrency(monthlyIncome)} monthly income and ₹{formatCurrency(essentialExpenses)} in essential expenses,
                                you have ₹{formatCurrency(netDiscretionary)} available for wishlist goals.
                            </p>
                            <p>
                                Your {items.length} items need ₹{formatCurrency(totalRequiredMonthlySavings)}/month combined -
                                that's <span className="text-rose-400 font-bold">{Math.round((excessAmount / netDiscretionary) * 100)}% more</span> than you have.
                            </p>
                            <p className="text-emerald-400">
                                <ArrowRight className="w-3 h-3 inline mr-1" />
                                <strong>Option 1:</strong> Focus on your #1 priority first, complete it, then move to the next.
                            </p>
                            <p className="text-blue-400">
                                <ArrowRight className="w-3 h-3 inline mr-1" />
                                <strong>Option 2:</strong> If you save ₹{formatCurrency(netDiscretionary)}/month, you can complete ALL items in ~{monthsToCompleteAll} months sequentially.
                            </p>
                        </div>
                    ) : status === 'stretched' ? (
                        <div className="text-sm text-slate-300 leading-relaxed space-y-2">
                            <p>
                                Your combined target requires ₹{formatCurrency(excessAmount)} more per month than available.
                                You're at <span className="text-amber-400 font-bold">{feasibilityRatio}%</span> of required capacity.
                            </p>
                            <p className="text-emerald-400">
                                <ArrowRight className="w-3 h-3 inline mr-1" />
                                <strong>Suggestion:</strong> Extend your target dates or prioritize ONE item at a time.
                            </p>
                        </div>
                    ) : (
                        <div className="text-sm text-slate-300 leading-relaxed">
                            <p>
                                <span className="text-emerald-400 font-bold">You're in good shape!</span> Your wishlist items can be achieved
                                within your monthly discretionary capacity. Keep following your plan.
                            </p>
                        </div>
                    )}
                </div>

                {/* Per-Item Breakdown */}
                {(status === 'impossible' || status === 'stretched') && (
                    <div className="space-y-2">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Item Breakdown (By Priority)</p>
                        {items
                            .sort((a, b) => a.priority - b.priority)
                            .map((item, idx) => (
                                <div key={item.id} className="flex items-center justify-between text-xs p-2 rounded bg-zinc-900/30 border border-white/5">
                                    <div className="flex items-center gap-2">
                                        <Badge variant="outline" className="text-[10px] h-5 px-1.5">P{item.priority}</Badge>
                                        <span className="text-slate-300">{item.itemName}</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-white font-medium">{formatCurrency(item.requiredMonthlySavings ?? 0)}/mo</span>
                                    </div>
                                </div>
                            ))}
                        <div className="flex items-center justify-between text-xs p-2 rounded bg-rose-500/10 border border-rose-500/20">
                            <span className="text-rose-400 font-bold">Total Required</span>
                            <span className="text-rose-400 font-bold">{formatCurrency(totalRequiredMonthlySavings)}/mo</span>
                        </div>
                        <div className="flex items-center justify-between text-xs p-2 rounded bg-blue-500/10 border border-blue-500/20">
                            <span className="text-blue-400 font-bold">Your Capacity</span>
                            <span className="text-blue-400 font-bold">{formatCurrency(netDiscretionary)}/mo</span>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
