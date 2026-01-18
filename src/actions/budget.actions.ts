'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { TransactionCategory } from '@prisma/client'

export interface BudgetInput {
    category: TransactionCategory
    monthlyLimit: number
    alertThreshold?: number
}

export interface BudgetWithStatus {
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

// Create or update a budget for a category
export async function createBudget(userId: string, input: BudgetInput) {
    const budget = await prisma.budget.upsert({
        where: {
            userId_category: {
                userId,
                category: input.category
            }
        },
        update: {
            monthlyLimit: input.monthlyLimit,
            alertThreshold: input.alertThreshold || 80,
            isActive: true
        },
        create: {
            userId,
            category: input.category,
            monthlyLimit: input.monthlyLimit,
            alertThreshold: input.alertThreshold || 80,
            spent: 0
        }
    })

    // Calculate and update spent amount
    await updateBudgetSpent(budget.id, userId)

    revalidatePath('/dashboard/budget')
    revalidatePath('/dashboard')

    return budget
}

// Update budget limit or alert threshold
export async function updateBudget(budgetId: string, updates: Partial<BudgetInput>) {
    const budget = await prisma.budget.update({
        where: { id: budgetId },
        data: updates
    })

    revalidatePath('/dashboard/budget')
    revalidatePath('/dashboard')

    return budget
}

// Delete a budget
export async function deleteBudget(budgetId: string) {
    await prisma.budget.delete({
        where: { id: budgetId }
    })

    revalidatePath('/dashboard/budget')
    revalidatePath('/dashboard')
}

// Calculate spent amount for a budget based on current month's transactions
export async function updateBudgetSpent(budgetId: string, userId: string) {
    const budget = await prisma.budget.findUnique({
        where: { id: budgetId }
    })

    if (!budget) return

    const spent = await calculateSpent(userId, budget.category)

    await prisma.budget.update({
        where: { id: budgetId },
        data: { spent }
    })

    return spent
}

// Calculate total spent for a category in the current month
export async function calculateSpent(userId: string, category: TransactionCategory): Promise<number> {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)

    const transactions = await prisma.transaction.findMany({
        where: {
            userId,
            category,
            type: 'EXPENSE',
            date: {
                gte: startOfMonth,
                lte: endOfMonth
            }
        }
    })

    return transactions.reduce((sum, t) => sum + t.amount, 0)
}

// Get all budgets with current status
export async function getBudgets(userId: string): Promise<BudgetWithStatus[]> {
    const budgets = await prisma.budget.findMany({
        where: { userId, isActive: true },
        orderBy: { category: 'asc' }
    })

    // Update spent for all budgets
    const budgetsWithStatus = await Promise.all(
        budgets.map(async (budget) => {
            const spent = await calculateSpent(userId, budget.category)

            // Update database with latest spent
            await prisma.budget.update({
                where: { id: budget.id },
                data: { spent }
            })

            const percentUsed = budget.monthlyLimit > 0 ? (spent / budget.monthlyLimit) * 100 : 0
            const remaining = Math.max(0, budget.monthlyLimit - spent)

            return {
                id: budget.id,
                category: budget.category,
                monthlyLimit: budget.monthlyLimit,
                spent,
                alertThreshold: budget.alertThreshold,
                percentUsed,
                remaining,
                isOverBudget: spent > budget.monthlyLimit,
                isNearLimit: percentUsed >= budget.alertThreshold,
                isActive: budget.isActive
            }
        })
    )

    return budgetsWithStatus
}

// Get budgets that are over limit or near limit (for alerts)
export async function getBudgetAlerts(userId: string) {
    const budgets = await getBudgets(userId)

    return budgets.filter(b => b.isOverBudget || b.isNearLimit)
}

// Get overall budget status summary
export async function getBudgetSummary(userId: string) {
    const budgets = await getBudgets(userId)

    const totalBudgeted = budgets.reduce((sum, b) => sum + b.monthlyLimit, 0)
    const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0)
    const totalRemaining = budgets.reduce((sum, b) => sum + b.remaining, 0)

    const budgetsOverLimit = budgets.filter(b => b.isOverBudget).length
    const budgetsNearLimit = budgets.filter(b => b.isNearLimit && !b.isOverBudget).length

    return {
        totalBudgeted,
        totalSpent,
        totalRemaining,
        percentUsed: totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0,
        budgetsOverLimit,
        budgetsNearLimit,
        totalBudgets: budgets.length
    }
}
