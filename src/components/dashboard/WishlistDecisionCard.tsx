'use client'

import { motion } from 'framer-motion'
import { calculatePurchaseImpact } from '@/lib/utils/finance-math'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, Clock, TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react'
import { cn, formatCurrency } from '@/lib/utils'

interface WishlistDecisionCardProps {
    itemName: string
    itemPrice: number
    monthlyIncome: number
    monthlyExpenses: number
    savingsGoal: number
    annualCTC: number
    cumulativeMonths?: number
    queuedMonths?: number
    createdAt?: Date
    paydayDate?: number
    currentLiquidity?: number
    targetDate?: Date | null
    requiredMonthlySavings?: number
}

export function WishlistDecisionCard({
    itemName,
    itemPrice,
    monthlyIncome,
    monthlyExpenses,
    savingsGoal,
    annualCTC,
    cumulativeMonths = 0,
    queuedMonths = 0,
    createdAt,
    paydayDate = 7,
    currentLiquidity,
    targetDate,
    requiredMonthlySavings: propRequiredMonthlySavings
}: WishlistDecisionCardProps) {
    // 1. Base Impact (Ideal Scenario) - without target date
    const impact = calculatePurchaseImpact(itemPrice, monthlyIncome, monthlyExpenses, savingsGoal)

    // 2. Target Date Scenario - if user specified a target
    const targetImpact = targetDate
        ? calculatePurchaseImpact(itemPrice, monthlyIncome, monthlyExpenses, savingsGoal, targetDate)
        : null

    // Use prop if available, otherwise use calculation
    const effectiveRequiredMonthlySavings = propRequiredMonthlySavings ?? targetImpact?.requiredMonthlySavings ?? 0

    // 2. Real-Time Affordability Check
    // If we have actual liquidity data, does it change the status?
    let realTimeStatus = impact.status
    let canBuyNow = false

    if (currentLiquidity !== undefined) {
        if (currentLiquidity >= itemPrice) {
            // We have enough CASH LEFT THIS MONTH to buy it!
            realTimeStatus = 'SAFE'
            canBuyNow = true
            impact.status = 'SAFE'
            impact.monthsToWait = 0
        } else if (currentLiquidity < itemPrice && impact.status === 'SAFE') {
            // Ideal stats say Safe, but we spent too much THIS month.
            // We must wait for next payday.
            realTimeStatus = 'SCHEDULED' // Or a new status "WAIT_FOR_PAYDAY"
            impact.status = 'SCHEDULED'
            impact.monthsToWait = 1 // Next cycle
        } else if (currentLiquidity < 0) {
            // We are in deficit. This is worse than scheduled.
            realTimeStatus = 'STALLED'
            impact.status = 'STALLED'
            impact.monthsToWait = -1
        }
    }

    // Override status if we can buy NOW
    if (canBuyNow) {
        impact.status = 'SAFE'
        impact.monthsToWait = 0
    }

    // Calculate Cumulative Impact for Pro Tip
    // Note: cumulativePrice was removed as it's not passed in props anymore
    let timeSaved = impact.timeSaved

    // Dynamic Time Calculation
    const now = new Date()
    const created = createdAt ? new Date(createdAt) : now
    const diffTime = Math.abs(now.getTime() - created.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    const monthsElapsed = Math.floor(diffDays / 30)

    const effectiveMonths = cumulativeMonths > 0 ? cumulativeMonths : impact.monthsToWait
    const isQueued = queuedMonths > 0

    const currentMonth = Math.min(effectiveMonths, monthsElapsed + 1)
    const progressPercent = Math.min(100, (currentMonth / effectiveMonths) * 100)
    const isOverdue = monthsElapsed >= effectiveMonths

    const requiredIncome = itemPrice + monthlyExpenses + savingsGoal
    const salaryHikeNeeded = Math.max(0, ((requiredIncome - monthlyIncome) / monthlyIncome) * 100)

    // Next Payday Countdown
    const currentDay = now.getDate()
    let nextPayday = new Date(now.getFullYear(), now.getMonth(), paydayDate)
    if (currentDay > paydayDate) {
        nextPayday.setMonth(nextPayday.getMonth() + 1)
    }
    const daysToPayday = Math.ceil((nextPayday.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    // Calculate System-Calculated Purchase Date (renamed from targetDate)
    let systemCalculatedDate = new Date(nextPayday)
    if (impact.status === 'SAFE' && (currentLiquidity === undefined || currentLiquidity >= itemPrice)) {
        systemCalculatedDate = now // Buy Today
    } else if (impact.status === 'SCHEDULED') {
        systemCalculatedDate = nextPayday // Next cycle
    } else {
        // Future goal: Add effectiveMonths to current date (aligned to payday)
        systemCalculatedDate.setMonth(systemCalculatedDate.getMonth() + (effectiveMonths - 1))
    }

    // Always show year for clarity (e.g., "Oct 7, 2027" instead of "Oct 7")
    const formattedSystemDate = systemCalculatedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    const formattedTargetDate = targetDate?.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'CRITICAL': return 'bg-rose-500/10 text-rose-500 border-rose-500/20'
            case 'MAJOR': return 'bg-amber-500/10 text-amber-500 border-amber-500/20'
            case 'SAFE': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
            case 'SCHEDULED': return 'bg-blue-500/10 text-blue-500 border-blue-500/20' // New Color
            case 'STALLED': return 'bg-zinc-800/50 text-zinc-400 border-zinc-700/50'
            default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20'
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'CRITICAL': return <AlertTriangle className="w-3.5 h-3.5 mr-1" />
            case 'MAJOR': return <Clock className="w-3.5 h-3.5 mr-1" />
            case 'SAFE': return <ShieldCheck className="w-3.5 h-3.5 mr-1" />
            case 'SCHEDULED': return <Clock className="w-3.5 h-3.5 mr-1" />
            case 'STALLED': return <AlertTriangle className="w-3.5 h-3.5 mr-1" />
            default: return null
        }
    }

    const statusLabel = impact.status === 'CRITICAL' ? 'Critical Impact' :
        impact.status === 'MAJOR' ? 'Major Impact' :
            impact.status === 'SCHEDULED' ? 'Scheduled' : // New Label
                impact.status === 'STALLED' ? 'Savings Stalled' : 'Safe Purchase'

    return (
        <Card className="bento-card border-0 overflow-hidden group">
            <CardHeader className="pb-4">
                <div className="flex items-center justify-between mb-2">
                    <CardTitle className="text-sm font-medium text-slate-400 uppercase tracking-widest">
                        Purchase Strategy: {itemName}
                    </CardTitle>
                    <Badge className={cn("px-3 py-1 h-7 text-[10px] font-bold uppercase tracking-wider transition-all duration-300", getStatusColor(impact.status))}>
                        {getStatusIcon(impact.status)}
                        {statusLabel}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Timeline Progress */}
                <div className="space-y-3">
                    <div className="flex justify-between items-end">
                        <div>
                            <p className="text-xs font-bold text-white uppercase tracking-widest">
                                {impact.status === 'STALLED' ? 'Status' : 'Purchase Plan'}
                            </p>
                            {/* Payday Countdown if Scheduled or Safe */}
                            {(impact.status === 'SCHEDULED') && (
                                <p className="text-[10px] text-blue-400 font-medium mt-0.5 flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> Wait for Payday ({daysToPayday} days)
                                </p>
                            )}

                            {isQueued && monthsElapsed < queuedMonths && ( // If still in queue duration
                                <p className="text-[10px] text-slate-500 mt-0.5">
                                    Starts after {Math.max(0, queuedMonths - monthsElapsed)} month{queuedMonths - monthsElapsed !== 1 ? 's' : ''} (Queued)
                                </p>
                            )}
                        </div>
                        <div className="space-y-1">
                            {/* System Calculated Date */}
                            <p className={cn("text-sm font-bold", impact.status === 'STALLED' ? "text-rose-400" : impact.status === 'SCHEDULED' ? "text-blue-400" : "text-indigo-400")}>
                                {impact.status === 'STALLED'
                                    ? 'Insufficient Income'
                                    : impact.status === 'SAFE'
                                        ? <span className="text-emerald-400">Ready to Buy Now!</span>
                                        : <span className="flex items-center gap-1">
                                            System: {formattedSystemDate}
                                        </span>
                                }
                            </p>

                            {/* User's Target Date */}
                            {targetDate && targetImpact && (
                                <div className={cn(
                                    "text-xs font-medium px-2 py-1 rounded-md border inline-block",
                                    targetImpact.isTargetAchievable
                                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                        : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                                )}>
                                    {targetImpact.isTargetAchievable ? '✓' : '⚠'} Your Goal: {formattedTargetDate} · Save {formatCurrency(effectiveRequiredMonthlySavings)}/mo
                                </div>
                            )}
                        </div>
                    </div>
                    {/* ... (Progress bar logic remains largely same, maybe tweak color) */}
                    <div className="h-2 bg-zinc-900 rounded-full overflow-hidden">
                        {isQueued && (
                            <div
                                style={{ width: `${(queuedMonths / effectiveMonths) * 100}%` }}
                                className="h-full bg-zinc-800 border-r border-zinc-700 float-left"
                            />
                        )}
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: impact.status === 'STALLED' ? '100%' : impact.status === 'SAFE' ? '100%' : `${progressPercent}%` }}
                            // If SCHEDULED but progress is 0, show smth? Actually progressPercent handles time elapsed.
                            transition={{ duration: 1.5, ease: "easeOut" }}
                            className={cn(
                                "h-full rounded-full",
                                impact.status === 'STALLED'
                                    ? "bg-zinc-800 striped-bar"
                                    : impact.status === 'SCHEDULED' ? "bg-blue-600"
                                        : impact.status === 'SAFE' ? "bg-emerald-500" : "bg-gradient-to-r from-indigo-600 to-blue-400"
                            )}
                        />
                    </div>
                </div>

                {/* AI Recommendation */}
                <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 relative overflow-hidden">
                    {/* ... (Header same) ... */}
                    <div className="absolute top-0 right-0 p-3 opacity-10">
                        <Sparkles className="w-12 h-12 text-indigo-400" />
                    </div>
                    <div className="flex gap-3 mb-3">
                        <div className="sparkle-icon-small">
                            <Sparkles className="w-3.5 h-3.5" />
                        </div>
                        <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em]">Decision Engine v1.0</h4>
                    </div>

                    <div className="text-sm text-slate-300 leading-relaxed font-medium">
                        {impact.status === 'STALLED' ? (
                            <>
                                Buying this is currently <span className="text-rose-400 font-bold">impossible</span>.
                                Your monthly expenses exceed your income by <span className="text-white font-bold">{formatCurrency(impact.deficit || 0)}</span>,
                                preventing any progress.
                                {targetDate && (
                                    <>
                                        <br /><br />Your target of <span className="text-amber-400">{formattedTargetDate}</span> is <span className="text-rose-400 font-bold">not achievable</span> with current income.
                                    </>
                                )}
                            </>
                        ) : impact.status === 'SCHEDULED' ? (
                            <>
                                {currentLiquidity !== undefined && currentLiquidity < itemPrice && calculatePurchaseImpact(itemPrice, monthlyIncome, monthlyExpenses, savingsGoal).status === 'SAFE' ? (
                                    <>
                                        <span className="text-amber-400 font-bold">Hold on!</span> You typically can afford this, but your <span className="text-white font-bold">current month's funds are depleted (Overspent by {formatCurrency(Math.abs(currentLiquidity))})</span>.
                                        <br />Wait for <span className="text-emerald-400 font-bold">Payday ({nextPayday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})</span> to replenish and start saving again.
                                        <br /><span className="text-[10px] text-slate-500 mt-2 block font-bold text-amber-500 underline underline-offset-4">⚠ Earliest possible buy: {formattedSystemDate}</span>
                                    </>
                                ) : (
                                    <>
                                        <span className="text-blue-400 font-bold">Recovery Mode:</span> You're currently over-budget, but your recurring income structure allows for eventual recovery.
                                        <br />Earliest purchase date: <span className="text-emerald-400 font-bold">{formattedSystemDate}</span>.
                                        <br /><span className="text-[10px] text-slate-500 mt-2 block italic text-rose-500/80">⚠ Early purchase is impossible; deficit must be cleared first.</span>
                                    </>
                                )}
                                {targetDate && targetImpact && (
                                    <>
                                        <br /><br />
                                        {currentLiquidity !== undefined && currentLiquidity < 0 ? (
                                            <span className="text-rose-400 font-bold">Reality Check:</span>
                                        ) : null}
                                        {' '}
                                        {targetImpact.isTargetAchievable ? (
                                            currentLiquidity !== undefined && currentLiquidity < 0 ? (
                                                <>Your target of <span className="text-emerald-400 font-bold">{formattedTargetDate}</span> is theoretically achievable (Save <span className="text-white font-bold">{formatCurrency(effectiveRequiredMonthlySavings)}/mo</span>), but <span className="text-rose-400 font-bold">your current overspending of {formatCurrency(Math.abs(currentLiquidity))} is jeopardizing it.</span> Stop non-essential spending immediately.</>
                                            ) : (
                                                <>✓ Your target of <span className="text-emerald-400 font-bold">{formattedTargetDate}</span> is <span className="text-emerald-400">achievable</span>! Save <span className="text-white font-bold">{formatCurrency(effectiveRequiredMonthlySavings)}/month</span>.</>
                                            )
                                        ) : (
                                            <>⚠ Your target of <span className="text-amber-400">{formattedTargetDate}</span> requires <span className="text-white font-bold">{formatCurrency(effectiveRequiredMonthlySavings)}/month</span>, which exceeds your available surplus.</>
                                        )}
                                    </>
                                )}
                            </>
                        ) : impact.status === 'SAFE' ? (
                            <>
                                <span className="text-emerald-400 font-bold">Green Light!</span> You have sufficient liquidity ({formatCurrency(currentLiquidity || (monthlyIncome - monthlyExpenses - savingsGoal))}) to buy this immediately without impacting your savings goals.
                                <br />Result: <span className="text-white font-bold">No Impact</span> on financial health.
                                {targetDate && targetImpact && (
                                    <>
                                        <br /><br />✓ Your target of <span className="text-emerald-400 font-bold">{formattedTargetDate}</span> is easily achievable - you can buy it now!
                                    </>
                                )}
                            </>
                        ) : (
                            // ... (Existing logic for Queue) ...
                            <>
                                {isQueued ? (
                                    <>
                                        This goal is <span className="text-amber-400 font-bold">queued</span>.
                                        {monthsElapsed < queuedMonths ? (
                                            <> You will start saving for this in <span className="text-white font-bold">{queuedMonths - monthsElapsed} months</span>.</>
                                        ) : (
                                            <> You are now actively saving for this item!</>
                                        )}
                                        <br />Projected purchase date: <span className="text-emerald-400 font-bold">{formattedSystemDate}</span>.
                                    </>
                                ) : (
                                    <>
                                        Buying this will consume <span className="text-white font-bold">{impact.impactPercentage}%</span> of your monthly liquidity.
                                        At your current pace, you can safely purchase this <br />on <span className="text-emerald-400 font-bold">{formattedSystemDate}</span>.
                                    </>
                                )}
                                {targetDate && targetImpact && (
                                    <>
                                        <br /><br />
                                        {targetImpact.isTargetAchievable ? (
                                            <>
                                                {targetDate < systemCalculatedDate ? (
                                                    // User wants it EARLIER than system date
                                                    <>✓ Your target of <span className="text-emerald-400 font-bold">{formattedTargetDate}</span> is <span className="text-emerald-400">achievable</span>!
                                                        You need to save <span className="text-white font-bold">{formatCurrency(effectiveRequiredMonthlySavings)}/month</span> (more than current rate) to get it earlier.</>
                                                ) : (
                                                    // User wants it LATER than system date (or same)
                                                    <>✓ Your target of <span className="text-emerald-400 font-bold">{formattedTargetDate}</span> is <span className="text-emerald-400">easily achievable</span>!
                                                        You only need <span className="text-white font-bold">{formatCurrency(effectiveRequiredMonthlySavings)}/month</span> (less than current rate) since you have more time.</>
                                                )}
                                            </>
                                        ) : (
                                            <>⚠ Your target of <span className="text-amber-400">{formattedTargetDate}</span> requires <span className="text-white font-bold">{formatCurrency(effectiveRequiredMonthlySavings)}/month</span>, exceeding available surplus by <span className="text-rose-400">{formatCurrency(effectiveRequiredMonthlySavings - (monthlyIncome - monthlyExpenses - savingsGoal))}</span>.</>
                                        )}
                                    </>
                                )}
                            </>
                        )}
                    </div>
                    {/* ... (Pro Tips) ... */}
                    {/* Pro Tips */}
                    {(impact.status === 'STALLED' || (typeof timeSaved === 'number' && timeSaved > 0) || timeSaved === 'Infinite') && (
                        <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
                            <p className="text-[11px] text-emerald-400/80 font-bold uppercase tracking-wider flex items-center">
                                <TrendingUp className="w-3.5 h-3.5 mr-2" />
                                {impact.status === 'STALLED'
                                    ? (impact.potentialMonths && impact.potentialMonths > 0
                                        ? `PRO TIP: Cutting luxury spending by 10% would allow purchase in ${impact.potentialMonths} months.`
                                        : "PRO TIP: Serious income restructuring or salary hike required.")
                                    : `PRO TIP: If you cut luxury spending by 10%, you can get it ${timeSaved === 'Infinite' ? 'much' : timeSaved} month${timeSaved !== 1 ? 's' : ''} earlier.`
                                }
                            </p>
                        </div>
                    )}
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-zinc-900/50 p-3 rounded-xl border border-white/5">
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Item Cost</p>
                        <p className="text-lg font-bold text-white">{formatCurrency(itemPrice)}</p>
                    </div>
                    <div className="bg-zinc-900/50 p-3 rounded-xl border border-white/5">
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Available Funds</p>
                        {currentLiquidity !== undefined ? (
                            <div>
                                <p className={cn("text-lg font-bold", currentLiquidity < 0 ? "text-slate-400" : "text-emerald-400")}>
                                    {formatCurrency(Math.max(0, currentLiquidity))}
                                </p>
                                {currentLiquidity < 0 && (
                                    <p className="text-[10px] text-rose-400 font-medium">
                                        Overspent by {formatCurrency(Math.abs(currentLiquidity))}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <p className={cn("text-lg font-bold", (monthlyIncome - monthlyExpenses - savingsGoal) < 0 ? "text-rose-400" : "text-emerald-400")}>
                                {formatCurrency(monthlyIncome - monthlyExpenses - savingsGoal)}
                            </p>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
