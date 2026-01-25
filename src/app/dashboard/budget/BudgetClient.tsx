'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, TrendingUp, AlertTriangle, Check, Pencil, Trash2, DollarSign } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { TransactionCategory } from '@prisma/client'
import { createBudget, updateBudget, deleteBudget } from '@/actions/budget.actions'
import { cn, formatCurrency } from '@/lib/utils'

interface BudgetWithStatus {
    id: string
    category: TransactionCategory
    monthlyLimit: number
    spent: number
    alertThreshold: number
    percentUsed: number
    remaining: number
    isOverBudget: boolean
    isNearLimit: boolean
    isActive: boolean
}

interface BudgetSummary {
    totalBudgeted: number
    totalSpent: number
    totalRemaining: number
    percentUsed: number
    budgetsOverLimit: number
    budgetsNearLimit: number
    totalBudgets: number
}

interface BudgetClientProps {
    userId: string
    budgets: BudgetWithStatus[]
    summary: BudgetSummary
}

const EXPENSE_CATEGORIES: TransactionCategory[] = [
    'FOOD', 'TRANSPORT', 'UTILITIES', 'RENT', 'ENTERTAINMENT',
    'SHOPPING', 'HEALTHCARE', 'EDUCATION', 'SUBSCRIPTION', 'LUXURY', 'OTHER'
]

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
        SUBSCRIPTION: '🔄',
        OTHER: '📦'
    }
    return icons[category] || '📦'
}

export function BudgetClient({ userId, budgets, summary }: BudgetClientProps) {
    const router = useRouter()
    const [showForm, setShowForm] = useState(false)
    const [editingBudget, setEditingBudget] = useState<BudgetWithStatus | null>(null)
    const [category, setCategory] = useState<TransactionCategory>('FOOD')
    const [monthlyLimit, setMonthlyLimit] = useState('')
    const [alertThreshold, setAlertThreshold] = useState('80')

    const existingCategories = budgets.map(b => b.category)
    const availableCategories = EXPENSE_CATEGORIES.filter(cat => !existingCategories.includes(cat))

    const handleAdd = async () => {
        if (!monthlyLimit) return

        await createBudget(userId, {
            category,
            monthlyLimit: parseFloat(monthlyLimit),
            alertThreshold: parseFloat(alertThreshold)
        })

        setMonthlyLimit('')
        setAlertThreshold('80')
        setShowForm(false)
        router.refresh()
    }

    const handleEdit = async (budget: BudgetWithStatus) => {
        setEditingBudget(budget)
        setCategory(budget.category)
        setMonthlyLimit(budget.monthlyLimit.toString())
        setAlertThreshold(budget.alertThreshold.toString())
        setShowForm(true)
    }

    const handleUpdate = async () => {
        if (!editingBudget || !monthlyLimit) return

        await updateBudget(editingBudget.id, {
            monthlyLimit: parseFloat(monthlyLimit),
            alertThreshold: parseFloat(alertThreshold)
        })

        setEditingBudget(null)
        setMonthlyLimit('')
        setAlertThreshold('80')
        setShowForm(false)
        router.refresh()
    }

    const handleDelete = async (budgetId: string) => {
        await deleteBudget(budgetId)
        router.refresh()
    }

    const getProgressColor = (percentUsed: number, isOverBudget: boolean, isNearLimit: boolean) => {
        if (isOverBudget) return 'bg-rose-500'
        if (isNearLimit) return 'bg-amber-500'
        return 'bg-emerald-500'
    }

    return (
        <div className="main-with-sidebar space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-medium">Budget Management</h1>
                    <p className="text-sm text-muted-foreground">
                        Track and control your spending by category
                    </p>
                </div>
                <Button
                    onClick={() => {
                        if (availableCategories.length > 0) {
                            setCategory(availableCategories[0]);
                        }
                        setEditingBudget(null);
                        setShowForm(true);
                    }}
                    size="sm"
                    disabled={availableCategories.length === 0}
                    className="w-full md:w-auto"
                >
                    <Plus className="w-4 h-4 mr-1" /> Add Budget
                </Button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Total Budgeted</p>
                            <DollarSign className="w-4 h-4 text-blue-400" />
                        </div>
                        <p className="text-2xl font-bold">{formatCurrency(summary.totalBudgeted)}</p>
                    </CardContent>
                </Card>

                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Total Spent</p>
                            <TrendingUp className="w-4 h-4 text-amber-400" />
                        </div>
                        <p className="text-2xl font-bold">{formatCurrency(summary.totalSpent)}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                            {summary.percentUsed.toFixed(1)}% of budget
                        </p>
                    </CardContent>
                </Card>

                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Remaining</p>
                            <Check className="w-4 h-4 text-emerald-400" />
                        </div>
                        <p className="text-2xl font-bold text-emerald-400">{formatCurrency(summary.totalRemaining)}</p>
                    </CardContent>
                </Card>

                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Alerts</p>
                            <AlertTriangle className="w-4 h-4 text-rose-400" />
                        </div>
                        <div className="flex items-baseline gap-2">
                            <p className="text-2xl font-bold text-rose-400">{summary.budgetsOverLimit}</p>
                            <p className="text-sm text-muted-foreground">over</p>
                            <p className="text-xl font-bold text-amber-400">{summary.budgetsNearLimit}</p>
                            <p className="text-sm text-muted-foreground">near</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Budget Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {budgets.map(budget => (
                    <Card key={budget.id} className={cn(
                        "bento-card border-0 transition-all",
                        budget.isOverBudget && "border-rose-500/30 bg-rose-500/5",
                        budget.isNearLimit && !budget.isOverBudget && "border-amber-500/30 bg-amber-500/5"
                    )}>
                        <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">{getCategoryIcon(budget.category)}</span>
                                    <div>
                                        <CardTitle className="text-sm font-medium capitalize">
                                            {budget.category.toLowerCase().replace('_', ' ')}
                                        </CardTitle>
                                        <p className="text-xs text-muted-foreground">
                                            {formatCurrency(budget.monthlyLimit)}/month
                                        </p>
                                    </div>
                                </div>
                                {budget.isOverBudget && (
                                    <Badge className="bg-rose-500/20 text-rose-300 border-rose-500/30">
                                        Over
                                    </Badge>
                                )}
                                {budget.isNearLimit && !budget.isOverBudget && (
                                    <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30">
                                        {budget.percentUsed.toFixed(0)}%
                                    </Badge>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Progress Bar */}
                            <div>
                                <div className="flex justify-between mb-2 text-xs">
                                    <span className="text-slate-400">Spent: {formatCurrency(budget.spent)}</span>
                                    <span className={cn(
                                        "font-bold",
                                        budget.isOverBudget ? "text-rose-400" :
                                            budget.isNearLimit ? "text-amber-400" : "text-emerald-400"
                                    )}>
                                        {budget.remaining >= 0 ? formatCurrency(budget.remaining) : `-${formatCurrency(Math.abs(budget.remaining))}`} left
                                    </span>
                                </div>
                                <div className="h-2 bg-zinc-900 rounded-full overflow-hidden">
                                    <div
                                        className={cn(
                                            "h-full transition-all",
                                            getProgressColor(budget.percentUsed, budget.isOverBudget, budget.isNearLimit)
                                        )}
                                        style={{ width: `${Math.min(budget.percentUsed, 100)}%` }}
                                    />
                                </div>
                                {budget.isOverBudget && (
                                    <p className="text-xs text-rose-400 mt-2 flex items-center gap-1">
                                        <AlertTriangle className="w-3 h-3" />
                                        Over budget by {formatCurrency(Math.abs(budget.remaining))}
                                    </p>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                                <Button
                                    onClick={() => handleEdit(budget)}
                                    variant="outline"
                                    size="sm"
                                    className="flex-1 h-8 text-xs"
                                >
                                    <Pencil className="w-3 h-3 mr-1" /> Edit
                                </Button>
                                <Button
                                    onClick={() => handleDelete(budget.id)}
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 text-xs hover:text-rose-500"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {/* Empty State */}
                {budgets.length === 0 && (
                    <Card className="bento-card border-0 col-span-full">
                        <CardContent className="p-12 text-center">
                            <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p className="text-sm text-muted-foreground">No budgets set up yet.</p>
                            <p className="text-xs text-muted-foreground mt-1">
                                Click "Add Budget" to get started
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <Card className="w-full max-w-md border-border/50 shadow-2xl">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-lg">
                                {editingBudget ? 'Edit Budget' : 'New Budget'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground uppercase">Category</label>
                                <select
                                    value={category}
                                    onChange={e => setCategory(e.target.value as TransactionCategory)}
                                    disabled={!!editingBudget}
                                    className="w-full bg-zinc-900 text-white border border-zinc-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary capitalize hover:border-zinc-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {(editingBudget ? [editingBudget.category] : availableCategories).map(cat => (
                                        <option key={cat} value={cat} className="bg-zinc-900 text-white py-2">
                                            {getCategoryIcon(cat)} {cat.toLowerCase().replace('_', ' ')}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground uppercase">Monthly Limit (₹)</label>
                                <input
                                    type="number"
                                    value={monthlyLimit}
                                    onChange={e => setMonthlyLimit(e.target.value)}
                                    placeholder="0"
                                    className="w-full bg-zinc-900 text-white border border-zinc-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors placeholder:text-zinc-500"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground uppercase">
                                    Alert Threshold (%)
                                </label>
                                <input
                                    type="number"
                                    value={alertThreshold}
                                    onChange={e => setAlertThreshold(e.target.value)}
                                    min="0"
                                    max="100"
                                    className="w-full bg-zinc-900 text-white border border-zinc-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors placeholder:text-zinc-500"
                                />
                                <p className="text-xs text-muted-foreground">
                                    You'll be alerted when spending reaches this % of your limit
                                </p>
                            </div>
                            <div className="flex gap-2 pt-4">
                                <Button
                                    onClick={() => { setShowForm(false); setEditingBudget(null) }}
                                    variant="outline"
                                    className="flex-1"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={editingBudget ? handleUpdate : handleAdd}
                                    className="flex-1"
                                >
                                    {editingBudget ? 'Update' : 'Add Budget'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
