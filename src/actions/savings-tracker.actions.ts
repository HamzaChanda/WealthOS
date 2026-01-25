'use server'

import { prisma } from '@/lib/prisma'

export interface MonthlySavingsStatus {
    monthlyCapacity: number // Total available per month (e.g., ₹8000)
    usedThisMonth: number   // Already spent (from transactions)
    remaining: number       // What's left
    daysIntoMonth: number   // How many days passed
    daysInMonth: number     // Total days in month
    percentageUsed: number  // 0-100%
    status: 'safe' | 'warning' | 'critical' | 'exceeded' // Health indicator
    projectedShortfall: number // If negative, how much over budget
    // NEW: Realistic expense tracking
    essentialExpenses: number // Rent, utilities, food, etc.
    netDiscretionary: number  // What's truly available after essentials
    wishlistImpact: {
        affectedItems: number
        averageDelay: number // Days delayed
    }
}

export async function getMonthlySavingsStatus(userId: string): Promise<MonthlySavingsStatus> {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) throw new Error('User not found')

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    const daysInMonth = endOfMonth.getDate()
    const daysIntoMonth = now.getDate()

    // Get this month's transactions
    const monthTransactions = await prisma.transaction.findMany({
        where: {
            userId,
            date: { gte: startOfMonth }
        }
    })

    const monthIncome = monthTransactions
        .filter((t: any) => t.type === 'INCOME')
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    const monthExpenses = monthTransactions
        .filter((t: any) => t.type === 'EXPENSE')
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    // NEW: Calculate essential expenses separately (RENT, UTILITIES, FOOD, HEALTHCARE, TRANSPORT)
    const essentialCategories = ['RENT', 'UTILITIES', 'FOOD', 'HEALTHCARE', 'TRANSPORT']
    const essentialExpenses = monthTransactions
        .filter((t: any) => t.type === 'EXPENSE' && (t.isEssential === true || essentialCategories.includes(t.category)))
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    // Calculate monthly capacity using ACTUAL current month's income from transactions
    // This ensures the wishlist budget reflects real income added as transactions
    const effectiveMonthlyIncome = monthIncome

    const sideSavingsGoal = user.sideSavingsGoal ?? 0

    // NEW: Net Discretionary = Income - Essential Expenses - Savings Goal
    // This is what's TRULY available for wishlist/lifestyle spending
    const netDiscretionary = Math.max(0, effectiveMonthlyIncome - essentialExpenses - sideSavingsGoal)

    // Capacity now considers essential expenses for realistic planning
    const monthlyCapacity = Math.max(0, effectiveMonthlyIncome - sideSavingsGoal)

    // Calculate what's been used (expenses eat into capacity)
    const usedThisMonth = monthExpenses
    const remaining = monthlyCapacity - usedThisMonth // Allow negative to show overspending
    const percentageUsed = monthlyCapacity > 0 ? (usedThisMonth / monthlyCapacity) * 100 : 0

    // Determine status
    let status: 'safe' | 'warning' | 'critical' | 'exceeded' = 'safe'
    if (percentageUsed >= 100) status = 'exceeded'
    else if (percentageUsed >= 90) status = 'critical'
    else if (percentageUsed >= 75) status = 'warning'

    // Calculate wishlist impact
    const activeWishlist = await prisma.wishlistItem.findMany({
        where: { userId, isPurchased: false },
        orderBy: { priority: 'asc' }
    })

    const projectedShortfall = usedThisMonth - monthlyCapacity

    // If over budget, calculate delay based on net discretionary (realistic daily savings)
    const dailyCapacity = netDiscretionary / 30
    const delayDays = projectedShortfall > 0 && dailyCapacity > 0
        ? Math.ceil(projectedShortfall / dailyCapacity)
        : 0

    return {
        monthlyCapacity,
        usedThisMonth,
        remaining,
        daysIntoMonth,
        daysInMonth,
        percentageUsed: Math.round(percentageUsed),
        status,
        projectedShortfall,
        essentialExpenses,
        netDiscretionary,
        wishlistImpact: {
            affectedItems: activeWishlist.length,
            averageDelay: delayDays
        }
    }
}

