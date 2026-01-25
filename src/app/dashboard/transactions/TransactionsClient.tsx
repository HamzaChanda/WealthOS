'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    Plus,
    Trash2,
    ArrowUpRight,
    ArrowDownRight,
    Filter,
    MoreVertical,
    Search,
    Wallet,
    ArrowUp,
    ArrowDown,
    Pencil
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TransactionForm } from '@/components/forms/TransactionForm'
import { toast } from 'sonner'
import { addTransaction, updateTransaction, deleteTransaction } from '@/actions/financial.actions'
import { formatCurrency, formatDate, cn } from '@/lib/utils'
import { TransactionCategory, TransactionType } from '@/types'

interface Transaction {
    id: string
    amount: number
    description: string
    category: TransactionCategory
    type: TransactionType
    isEssential: boolean
    date: Date
}

interface TransactionsClientProps {
    userId: string
    transactions: Transaction[]
    monthlySalary: number
}

export function TransactionsClient({ userId, transactions, monthlySalary }: TransactionsClientProps) {
    const router = useRouter()
    const [showForm, setShowForm] = useState(false)
    const [editingTx, setEditingTx] = useState<Transaction | null>(null)
    const [filter, setFilter] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL')

    const handleSubmit = async (data: any) => {
        let result: any
        if (editingTx) {
            result = await updateTransaction(userId, editingTx.id, data)
        } else {
            result = await addTransaction(userId, data)
        }
        setShowForm(false)
        setEditingTx(null)
        router.refresh()

        if (result?.burnoutAlert?.isAlert) {
            toast.warning("🚨 Revenge Spending Detected", {
                description: result.burnoutAlert.message,
                duration: 8000,
            })
        }

        if (result?.momentumFeedback) {
            const { type, message } = result.momentumFeedback
            if (type === 'PROFIT') {
                toast.success("🚀 Momentum Gained!", {
                    description: message,
                    duration: 6000,
                })
            } else {
                toast("⌛ Opportunity Cost", {
                    description: message,
                    duration: 6000,
                })
            }
        } else if (result?.lifeHourCost) {
            const { hours, isSignificant } = result.lifeHourCost
            toast(isSignificant ? "⚠️ Significant Opportunity Cost" : "⌛ Life-Hour Opportunity Cost", {
                description: `This luxury expense cost you ${hours} hours of your professional life.`,
                duration: 6000,
            })
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this transaction?')) return
        try {
            await deleteTransaction(userId, id)
            toast.success('Transaction deleted')
            router.refresh()
        } catch (error) {
            toast.error('Failed to delete transaction')
        }
    }

    const filteredTransactions = transactions.filter(t =>
        filter === 'ALL' || t.type === filter
    )

    const totalIncome = transactions
        .filter(t => t.type === 'INCOME')
        .reduce((sum, t) => sum + t.amount, 0)

    const totalExpense = transactions
        .filter(t => t.type === 'EXPENSE')
        .reduce((sum, t) => sum + t.amount, 0)

    const netBalance = totalIncome - totalExpense

    return (
        <div className="main-with-sidebar space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-medium">Transactions</h1>
                    <p className="text-sm text-muted-foreground">Manage your finances and analyze spending patterns.</p>
                </div>
                <Button onClick={() => setShowForm(true)} size="sm" className="w-full md:w-auto">
                    <Plus className="w-4 h-4 mr-1" /> Add Transaction
                </Button>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-muted-foreground">Net Balance</span>
                            <div className={cn(
                                "p-1.5 rounded-full",
                                netBalance >= 0 ? "bg-emerald-500/10" : "bg-rose-500/10"
                            )}>
                                {netBalance >= 0 ? <ArrowUp className="w-3 h-3 text-emerald-500" /> : <ArrowDown className="w-3 h-3 text-rose-500" />}
                            </div>
                        </div>
                        <p className="text-2xl font-semibold tracking-tight">{formatCurrency(netBalance)}</p>
                    </CardContent>
                </Card>

                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-muted-foreground">Total Income</span>
                            <div className="p-1.5 rounded-full bg-emerald-500/10">
                                <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                            </div>
                        </div>
                        <p className="text-2xl font-semibold tracking-tight text-emerald-500">{formatCurrency(totalIncome)}</p>
                    </CardContent>
                </Card>

                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-muted-foreground">Total Expenses</span>
                            <div className="p-1.5 rounded-full bg-rose-500/10">
                                <ArrowDownRight className="w-3 h-3 text-rose-500" />
                            </div>
                        </div>
                        <p className="text-2xl font-semibold tracking-tight text-rose-500">{formatCurrency(totalExpense)}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters & List */}
            <Card className="overflow-hidden border-border/50 bg-card/40 backdrop-blur-sm">
                <CardHeader className="p-4 py-3 flex flex-row items-center justify-between bg-accent/20">
                    <div className="flex items-center gap-2">
                        {(['ALL', 'INCOME', 'EXPENSE'] as const).map(f => (
                            <Button
                                key={f}
                                variant={filter === f ? "secondary" : "ghost"}
                                size="sm"
                                onClick={() => setFilter(f)}
                                className="text-xs h-8"
                            >
                                {f}
                            </Button>
                        ))}
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Search className="w-4 h-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Filter className="w-4 h-4 text-muted-foreground" />
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {filteredTransactions.length === 0 ? (
                        <div className="p-12 text-center text-muted-foreground">
                            <Wallet className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p className="text-sm">No transactions found.</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-border/50">
                            {filteredTransactions.map(tx => (
                                <div
                                    key={tx.id}
                                    className="group flex flex-col sm:flex-row sm:items-center justify-between p-5 sm:p-4 px-6 gap-4 sm:gap-0 hover:bg-accent/30 transition-colors border-b border-border/10 last:border-0"
                                >
                                    <div className="flex items-center gap-4 flex-1">
                                        <div className={cn(
                                            "w-10 h-10 rounded-full flex items-center justify-center border",
                                            tx.type === 'INCOME' ? "bg-emerald-500/5 border-emerald-500/10" : "bg-rose-500/5 border-rose-500/10"
                                        )}>
                                            {tx.type === 'INCOME' ? (
                                                <ArrowUp className="w-4 h-4 text-emerald-500" />
                                            ) : (
                                                <ArrowDown className="w-4 h-4 text-rose-500" />
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium">{tx.description}</p>
                                            <div className="flex flex-wrap items-center gap-2 mt-0.5">
                                                <span className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider font-medium">
                                                    {tx.category.replace('_', ' ')}
                                                </span>
                                                <span className="text-[10px] text-muted-foreground/50">•</span>
                                                <span className="text-[10px] sm:text-xs text-muted-foreground">
                                                    {formatDate(new Date(tx.date))}
                                                </span>
                                                {tx.type === 'EXPENSE' && !tx.isEssential && (
                                                    <Badge variant="outline" className="text-[9px] h-4 py-0 border-rose-500/30 text-rose-500/70 ml-1">
                                                        LUXURY
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 w-full sm:w-auto mt-2 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/5">
                                        <p className={cn(
                                            "text-base sm:text-sm font-black tracking-tighter sm:tracking-tight",
                                            tx.type === 'INCOME' ? "text-emerald-500" : "text-white"
                                        )}>
                                            {tx.type === 'INCOME' ? '+' : '-'}{formatCurrency(tx.amount)}
                                        </p>
                                        <div className="flex items-center gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-muted-foreground hover:text-white"
                                                onClick={() => { setEditingTx(tx); setShowForm(true); }}
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-muted-foreground hover:text-rose-500"
                                                onClick={() => handleDelete(tx.id)}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <Card className="w-full max-w-md border-border/50 shadow-2xl">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-lg">{editingTx ? 'Edit' : 'Add'} Transaction</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <TransactionForm
                                onSubmit={handleSubmit}
                                onClose={() => { setShowForm(false); setEditingTx(null); }}
                                monthlySalary={monthlySalary}
                                initialData={editingTx ? {
                                    ...editingTx,
                                    category: editingTx.category as TransactionCategory,
                                    type: editingTx.type as TransactionType
                                } : undefined}
                            />
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
