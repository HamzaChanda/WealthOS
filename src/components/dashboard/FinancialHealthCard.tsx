'use client'

import { CircleDollarSign, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { SafeToSpendResult } from '@/types'

interface FinancialHealthCardProps {
    data: SafeToSpendResult
    luxuryPercentage: number
    savingsProgress: number
}

export function FinancialHealthCard({ data, luxuryPercentage, savingsProgress }: FinancialHealthCardProps) {
    const getBudgetStatus = () => {
        if (data.budgetUsedPercentage < 50) return { color: 'success', label: 'Healthy' }
        if (data.budgetUsedPercentage < 80) return { color: 'warning', label: 'Caution' }
        return { color: 'danger', label: 'Alert' }
    }

    const status = getBudgetStatus()

    return (
        <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
                        <CircleDollarSign className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-lg font-semibold">Financial Health</h2>
                </div>
                <span className={`badge badge-${status.color}`}>{status.label}</span>
            </div>

            <div className="mb-6">
                <p className="text-sm text-[var(--text-secondary)] mb-1">Safe to Spend Today</p>
                <p className="stat-value gradient-text">{formatCurrency(data.dailyBudget)}</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">{data.daysRemaining} days remaining</p>
            </div>

            <div className="space-y-4">
                <div>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="text-[var(--text-secondary)]">Monthly Budget</span>
                        <span>{data.budgetUsedPercentage}%</span>
                    </div>
                    <div className="progress-bar">
                        <div
                            className={`progress-fill ${data.budgetUsedPercentage > 80 ? 'danger' : data.budgetUsedPercentage > 50 ? 'warning' : 'primary'}`}
                            style={{ width: `${Math.min(data.budgetUsedPercentage, 100)}%` }}
                        />
                    </div>
                </div>

                <div>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="text-[var(--text-secondary)]">Savings Goal</span>
                        <span>{savingsProgress}%</span>
                    </div>
                    <div className="progress-bar">
                        <div className="progress-fill success" style={{ width: `${savingsProgress}%` }} />
                    </div>
                </div>

                <div>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="text-[var(--text-secondary)]">Luxury Spending</span>
                        <span>{luxuryPercentage}%</span>
                    </div>
                    <div className="progress-bar">
                        <div
                            className={`progress-fill ${luxuryPercentage > 25 ? 'danger' : luxuryPercentage > 15 ? 'warning' : 'success'}`}
                            style={{ width: `${luxuryPercentage}%` }}
                        />
                    </div>
                </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[var(--border-color)]">
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-[var(--text-muted)]">Month Spent</p>
                        <p className="font-semibold">{formatCurrency(data.spentThisMonth)}</p>
                    </div>
                    <div>
                        <p className="text-[var(--text-muted)]">Remaining</p>
                        <p className="font-semibold text-[var(--accent-success)]">{formatCurrency(data.remainingBudget)}</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
