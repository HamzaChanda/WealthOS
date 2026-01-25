'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    Plus,
    Check,
    ShoppingBag,
    Clock,
    Trash2,
    Target,
    ChevronRight,
    TrendingUp,
    Package,
    AlertTriangle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import {
    addWishlistItem,
    markWishlistItemPurchased,
    deleteWishlistItem
} from '@/actions/wishlist.actions'
import { formatCurrency, cn } from '@/lib/utils'

import { WishlistDecisionCard } from '@/components/dashboard/WishlistDecisionCard'
import { MonthlySavingsBudgetAlert } from '@/components/dashboard/MonthlySavingsBudgetAlert'
import { ConsolidatedWishlistAnalysis } from '@/components/dashboard/ConsolidatedWishlistAnalysis'
import type { MonthlySavingsStatus } from '@/actions/savings-tracker.actions'

interface WishlistItem {
    id: string
    itemName: string
    price: number
    priority: number
    category: string
    isPurchased: boolean
    createdAt: Date
    targetDate: Date | null
    purchasedAt?: Date | null
    estimatedDate?: Date | null
    estimatedDays?: number
    progressPercentage?: number
    requiredMonthlySavings?: number
}

interface WishlistClientProps {
    userId: string
    wishlist: WishlistItem[]
    dailyNetSavings: number
    monthlyIncome: number
    monthlyExpenses: number
    savingsGoal: number
    annualCTC: number
    paydayDate: number
    currentLiquidity: number
    savingsStatus: MonthlySavingsStatus
}

export function WishlistClient({
    userId,
    wishlist,
    dailyNetSavings,
    monthlyIncome,
    monthlyExpenses,
    savingsGoal,
    annualCTC,
    paydayDate,
    currentLiquidity,
    savingsStatus
}: WishlistClientProps) {
    const router = useRouter()
    const [showForm, setShowForm] = useState(false)
    const [itemName, setItemName] = useState('')
    const [price, setPrice] = useState('')
    const [priority, setPriority] = useState(3)
    const [category, setCategory] = useState('General')
    const [targetTimeline, setTargetTimeline] = useState<'auto' | 'this-year' | 'next-year' | 'custom'>('auto')
    const [customDate, setCustomDate] = useState('')


    const handleAdd = async () => {
        if (!itemName || !price) return

        // Calculate target date based on selection
        let targetDate: Date | undefined = undefined
        const now = new Date()

        if (targetTimeline === 'this-year') {
            // End of current year
            targetDate = new Date(now.getFullYear(), 11, 31)
        } else if (targetTimeline === 'next-year') {
            // End of next year
            targetDate = new Date(now.getFullYear() + 1, 11, 31)
        } else if (targetTimeline === 'custom' && customDate) {
            targetDate = new Date(customDate)
        }

        await addWishlistItem(userId, {
            itemName,
            price: parseFloat(price),
            priority,
            category,
            targetDate
        })
        setItemName('')
        setPrice('')
        setPriority(3)
        setTargetTimeline('auto')
        setCustomDate('')
        setShowForm(false)
        router.refresh()
    }

    const handlePurchase = async (id: string) => {
        await markWishlistItemPurchased(id)
        router.refresh()
    }

    const handleDelete = async (id: string) => {
        await deleteWishlistItem(id)
        router.refresh()
    }

    const activeItems = wishlist.filter(w => !w.isPurchased)
    const purchasedItems = wishlist.filter(w => w.isPurchased)

    // Calculate total wishlist cost per year and check against annual income
    const yearlyTotals = activeItems.reduce((acc, item) => {
        const targetYear = item.targetDate ? new Date(item.targetDate).getFullYear() : new Date().getFullYear()
        if (!acc[targetYear]) {
            acc[targetYear] = { total: 0, items: [] }
        }
        acc[targetYear].total += item.price
        acc[targetYear].items.push(item.itemName)
        return acc
    }, {} as Record<number, { total: number, items: string[] }>)

    const yearlyWarnings = Object.entries(yearlyTotals)
        .filter(([year, data]) => data.total > annualCTC)
        .map(([year, data]) => ({
            year,
            total: data.total,
            deficit: data.total - annualCTC,
            items: data.items
        }))

    // Use server-provided estimates
    const itemsWithEstimate = activeItems.map(item => {
        const daysNeeded = item.estimatedDays ?? -1

        return {
            ...item,
            daysNeeded,
            cumulativeMonths: daysNeeded > 0 ? Math.ceil(daysNeeded / 30) : 0,
            queuedMonths: 0 // We can leave this as 0 or calculate if needed, but the server handles cumulative logic now
        }
    })

    return (
        <div className="main-with-sidebar space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-medium">Wishlist</h1>
                    <p className="text-sm text-muted-foreground">
                        Track goals and visualize the time remaining until purchase.
                    </p>
                </div>
                <Button onClick={() => setShowForm(true)} size="sm" className="w-full md:w-auto">
                    <Plus className="w-4 h-4 mr-1" /> Add Goal
                </Button>
            </div>

            {/* Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-lg bg-emerald-500/10">
                                <TrendingUp className="w-4 h-4 text-emerald-500" strokeWidth={1.5} />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Daily Capacity</p>
                                <p className="text-lg font-semibold tracking-tight">{formatCurrency(dailyNetSavings)} / day</p>
                            </div>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Based on your net savings over the last 30 days.
                        </p>
                    </CardContent>
                </Card>

                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-lg bg-blue-500/10">
                                <Target className="w-4 h-4 text-blue-500" strokeWidth={1.5} />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Total Active Goals</p>
                                <p className="text-lg font-semibold tracking-tight">{activeItems.length} Items</p>
                            </div>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {purchasedItems.length} goals achieved so far.
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Monthly Savings Budget Alert */}
            <MonthlySavingsBudgetAlert
                monthlyCapacity={savingsStatus.monthlyCapacity}
                usedThisMonth={savingsStatus.usedThisMonth}
                remaining={savingsStatus.remaining}
                percentageUsed={savingsStatus.percentageUsed}
                status={savingsStatus.status}
                wishlistImpact={savingsStatus.wishlistImpact}
            />

            {/* NEW: Consolidated Analysis - Shows reality check when multiple items exceed capacity */}
            <ConsolidatedWishlistAnalysis
                items={activeItems.map(item => ({
                    id: item.id,
                    itemName: item.itemName,
                    price: item.price,
                    priority: item.priority,
                    requiredMonthlySavings: item.requiredMonthlySavings,
                    targetDate: item.targetDate
                }))}
                monthlyIncome={monthlyIncome}
                essentialExpenses={savingsStatus.essentialExpenses}
                savingsGoal={savingsGoal}
                netDiscretionary={savingsStatus.netDiscretionary}
            />

            {/* Yearly Income Warnings */}
            {yearlyWarnings.length > 0 && (
                <div className="space-y-3">
                    {yearlyWarnings.map(warning => (
                        <Card key={warning.year} className="border-rose-500/30 bg-rose-500/5">
                            <CardContent className="pt-6">
                                <div className="flex items-start gap-4">
                                    <div className="p-2 rounded-lg bg-rose-500/10 shrink-0">
                                        <AlertTriangle className="w-5 h-5 text-rose-500" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-2">
                                            <h3 className="text-sm font-bold text-rose-400 uppercase tracking-wider">
                                                ⚠ {warning.year} Income Exceeded
                                            </h3>
                                            <Badge className="bg-rose-500/20 text-rose-300 border-rose-500/30">
                                                Critical
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-slate-300 mb-3">
                                            Your wishlist items for <span className="text-white font-bold">{warning.year}</span> total{' '}
                                            <span className="text-rose-400 font-bold">{formatCurrency(warning.total)}</span>, which exceeds your annual income of{' '}
                                            <span className="text-white font-bold">{formatCurrency(annualCTC)}</span> by{' '}
                                            <span className="text-rose-400 font-bold">{formatCurrency(warning.deficit)}</span>.
                                        </p>
                                        <div className="bg-zinc-900/50 rounded-lg p-3 border border-white/5">
                                            <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-bold">
                                                Items for {warning.year}:
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {warning.items.map((itemName, idx) => (
                                                    <Badge key={idx} variant="outline" className="text-xs">
                                                        {itemName}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-xs text-amber-400 mt-3 flex items-center gap-2">
                                            <TrendingUp className="w-3.5 h-3.5" />
                                            Consider spreading these items across multiple years or adjusting priorities.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Active Items */}
            <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                    <h2 className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" /> Active Goals (Sequential)
                    </h2>
                    <span className="text-xs text-muted-foreground">{activeItems.length} total</span>
                </div>

                {activeItems.length === 0 ? (
                    <Card className="border-border/50 bg-card/40 backdrop-blur-sm">
                        <CardContent className="p-12 text-center text-muted-foreground">
                            <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p className="text-sm">Your wishlist is empty.</p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {itemsWithEstimate.map((item, index) => (
                            <div key={item.id} className="space-y-4">
                                <WishlistDecisionCard
                                    itemName={item.itemName}
                                    itemPrice={item.price}
                                    monthlyIncome={monthlyIncome}
                                    monthlyExpenses={monthlyExpenses}
                                    savingsGoal={savingsGoal}
                                    annualCTC={annualCTC}
                                    cumulativeMonths={item.cumulativeMonths}
                                    queuedMonths={item.queuedMonths}
                                    createdAt={item.createdAt}
                                    paydayDate={paydayDate}
                                    currentLiquidity={currentLiquidity}
                                    targetDate={item.targetDate}
                                    requiredMonthlySavings={item.requiredMonthlySavings}
                                />
                                <div className="flex items-center gap-3 px-2">
                                    <Button
                                        onClick={() => handlePurchase(item.id)}
                                        variant="outline"
                                        size="sm"
                                        className="h-8 text-[10px] font-bold uppercase tracking-widest border-emerald-500/20 hover:bg-emerald-500/10 hover:text-emerald-500"
                                    >
                                        <Check className="w-3.5 h-3.5 mr-1.5" /> Mark Purchased
                                    </Button>
                                    <Button
                                        onClick={() => handleDelete(item.id)}
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 text-[10px] font-bold uppercase tracking-widest hover:text-rose-500"
                                    >
                                        <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Purchased Items - Achieved Goals */}
            {purchasedItems.length > 0 && (
                <div className="space-y-4 pt-4">
                    <div className="flex items-center justify-between px-2">
                        <h2 className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                            <Package className="w-3.5 h-3.5" /> Achieved Goals
                        </h2>
                        <span className="text-xs text-muted-foreground">{purchasedItems.length} total</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {purchasedItems.map(item => {
                            // Calculate if purchased earlier/later than system estimate
                            const purchasedDate = item.purchasedAt ? new Date(item.purchasedAt) : new Date()
                            const systemEstimate = item.estimatedDate ? new Date(item.estimatedDate) : null
                            const targetDate = item.targetDate ? new Date(item.targetDate) : null

                            const purchasedEarly = systemEstimate && purchasedDate < systemEstimate
                            const metTarget = targetDate && purchasedDate <= targetDate

                            return (
                                <Card key={item.id} className="bento-card border-0 border-l-4 border-l-emerald-500/50 overflow-hidden group hover:border-l-emerald-500 transition-all">
                                    <CardContent className="pt-6 space-y-3">
                                        {/* Header */}
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                                                    <h3 className="text-sm font-semibold text-white line-clamp-1">
                                                        {item.itemName}
                                                    </h3>
                                                </div>
                                                <p className="text-lg font-bold text-emerald-400">
                                                    {formatCurrency(item.price)}
                                                </p>
                                            </div>
                                            {metTarget && (
                                                <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-[10px] shrink-0">
                                                    On Time
                                                </Badge>
                                            )}
                                        </div>

                                        {/* Purchase Date */}
                                        <div className="bg-zinc-900/50 rounded-lg p-3 border border-white/5">
                                            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-1">
                                                Purchased On
                                            </p>
                                            <p className="text-xs text-white font-medium">
                                                {item.purchasedAt
                                                    ? new Date(item.purchasedAt).toLocaleDateString('en-IN', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric'
                                                    })
                                                    : 'Date not recorded'
                                                }
                                            </p>
                                        </div>

                                        {/* Timeline Comparison */}
                                        {(systemEstimate || targetDate) && (
                                            <div className="space-y-2">
                                                {systemEstimate && (
                                                    <div className="flex items-center justify-between text-xs">
                                                        <span className="text-slate-400">System Estimate:</span>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-slate-300 font-medium">
                                                                {systemEstimate.toLocaleDateString('en-IN', {
                                                                    month: 'short',
                                                                    day: 'numeric',
                                                                    year: 'numeric'
                                                                })}
                                                            </span>
                                                            {purchasedEarly && (
                                                                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[9px] px-1.5 py-0 h-4">
                                                                    Early!
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                                {targetDate && (
                                                    <div className="flex items-center justify-between text-xs">
                                                        <span className="text-slate-400">Your Target:</span>
                                                        <span className="text-slate-300 font-medium">
                                                            {targetDate.toLocaleDateString('en-IN', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric'
                                                            })}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Achievement Message */}
                                        <div className="pt-2 border-t border-white/5">
                                            <p className="text-[10px] text-emerald-400/70 flex items-center gap-1.5">
                                                <TrendingUp className="w-3 h-3" />
                                                {purchasedEarly
                                                    ? "Achieved ahead of schedule!"
                                                    : metTarget
                                                        ? "Met your target timeline!"
                                                        : "Goal accomplished!"
                                                }
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </div>
            )}

            {/* Add Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <Card className="w-full max-w-md border-border/50 shadow-2xl">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-lg">New Goal</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground uppercase">Item Name</label>
                                <input
                                    type="text"
                                    value={itemName}
                                    onChange={e => setItemName(e.target.value)}
                                    placeholder="e.g., MacBook Pro"
                                    className="w-full bg-zinc-900 text-white border border-zinc-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors placeholder:text-zinc-500"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground uppercase">Price (₹)</label>
                                <input
                                    type="number"
                                    value={price}
                                    onChange={e => setPrice(e.target.value)}
                                    placeholder="0"
                                    className="w-full bg-zinc-900 text-white border border-zinc-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors placeholder:text-zinc-500"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground uppercase">Priority (1-5)</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map(p => (
                                        <button
                                            key={p}
                                            type="button"
                                            onClick={() => setPriority(p)}
                                            className={cn(
                                                "flex-1 py-1.5 rounded-lg text-xs font-medium border transition-all",
                                                priority === p
                                                    ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                                                    : "bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800 hover:border-zinc-600 hover:text-white"
                                            )}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground uppercase">Category</label>
                                <input
                                    type="text"
                                    value={category}
                                    onChange={e => setCategory(e.target.value)}
                                    placeholder="e.g., Electronics"
                                    className="w-full bg-zinc-900 text-white border border-zinc-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors placeholder:text-zinc-500"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground uppercase">Target Timeline</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {(['auto', 'this-year', 'next-year', 'custom'] as const).map(option => (
                                        <button
                                            key={option}
                                            type="button"
                                            onClick={() => setTargetTimeline(option)}
                                            className={cn(
                                                "py-2 rounded-lg text-xs font-medium border transition-all",
                                                targetTimeline === option
                                                    ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                                                    : "bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800 hover:border-zinc-600 hover:text-white"
                                            )}
                                        >
                                            {option === 'auto' ? 'Auto Calculate' :
                                                option === 'this-year' ? 'This Year (2026)' :
                                                    option === 'next-year' ? 'Next Year (2027)' : 'Custom Date'}
                                        </button>
                                    ))}
                                </div>
                                {targetTimeline === 'custom' && (
                                    <input
                                        type="date"
                                        value={customDate}
                                        onChange={e => setCustomDate(e.target.value)}
                                        min={new Date().toISOString().split('T')[0]}
                                        className="w-full bg-zinc-900 text-white border border-zinc-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors mt-2 [color-scheme:dark]"
                                    />
                                )}
                            </div>
                            <div className="flex gap-2 pt-4">
                                <Button onClick={() => setShowForm(false)} variant="outline" className="flex-1">
                                    Cancel
                                </Button>
                                <Button onClick={handleAdd} className="flex-1">
                                    Add to List
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
