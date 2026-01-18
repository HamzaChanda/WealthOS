'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    RefreshCw,
    AlertTriangle,
    Calendar,
    DollarSign,
    TrendingDown,
    Zap,
    X,
    Check
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { RecurringExpense } from '@/actions/statement-parser.actions'

interface RecurringExpensesProps {
    expenses: RecurringExpense[]
}

const FREQUENCY_LABELS = {
    MONTHLY: 'Monthly',
    QUARTERLY: 'Quarterly',
    YEARLY: 'Yearly'
}

const FREQUENCY_COLORS = {
    MONTHLY: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    QUARTERLY: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    YEARLY: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
}

export default function RecurringExpenses({ expenses }: RecurringExpensesProps) {
    const [dismissed, setDismissed] = useState<Set<string>>(new Set())

    const totalMonthly = expenses.reduce((sum, e) => {
        if (e.frequency === 'MONTHLY') return sum + e.amount
        if (e.frequency === 'QUARTERLY') return sum + e.amount / 3
        return sum + e.amount / 12
    }, 0)

    const visibleExpenses = expenses.filter(e => !dismissed.has(e.description))

    if (visibleExpenses.length === 0) {
        return (
            <div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/5">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                        <Check className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                        <h3 className="font-bold text-white">No Recurring Leaks</h3>
                        <p className="text-sm text-zinc-500">All your subscriptions look intentional</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/5">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500/20 to-orange-500/20 flex items-center justify-center">
                        <RefreshCw className="w-5 h-5 text-rose-400" />
                    </div>
                    <div>
                        <h3 className="font-bold text-white">Recurring Expenses</h3>
                        <p className="text-sm text-zinc-500">{visibleExpenses.length} detected</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-black text-rose-400">₹{totalMonthly.toLocaleString()}</p>
                    <p className="text-xs text-zinc-500">per month</p>
                </div>
            </div>

            {/* List */}
            <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                    {visibleExpenses.slice(0, 5).map((expense, idx) => (
                        <motion.div
                            key={expense.description}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20, height: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <p className="font-medium text-white truncate max-w-[200px]">
                                            {expense.description}
                                        </p>
                                        <span className={cn(
                                            'px-2 py-0.5 rounded-full text-[10px] font-bold border',
                                            FREQUENCY_COLORS[expense.frequency]
                                        )}>
                                            {FREQUENCY_LABELS[expense.frequency]}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3 mt-1 text-xs text-zinc-500">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            Next: {new Date(expense.nextExpected).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <TrendingDown className="w-3 h-3" />
                                            ₹{expense.totalSpent.toLocaleString()} total
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <p className="font-bold text-white">₹{expense.amount.toLocaleString()}</p>
                                    {expense.canCancel && (
                                        <button
                                            onClick={() => setDismissed(prev => new Set([...prev, expense.description]))}
                                            className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-zinc-500 hover:text-rose-400 transition-colors"
                                            title="Dismiss"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Footer Tip */}
            {visibleExpenses.some(e => e.canCancel) && (
                <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                        <p className="text-xs text-amber-300">
                            <span className="font-semibold">Tip:</span> Review subscriptions marked with X - you might save ₹{Math.round(totalMonthly * 0.3).toLocaleString()}/month
                        </p>
                    </div>
                </div>
            )}
        </div>
    )
}
