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
            date: { gte: startOfMonth, lte: now }
        }
    })

    const monthIncome = monthTransactions
        .filter((t: any) => t.type === 'INCOME')
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    const monthExpenses = monthTransactions
        .filter((t: any) => t.type === 'EXPENSE')
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    // Calculate monthly capacity
    let effectiveMonthlyIncome = monthIncome
    if (monthIncome === 0) {
        // Use profile salary
        const baseSalary = user.monthlySalary ?? 0
        const taxRate = user.taxRate ?? 0
        effectiveMonthlyIncome = baseSalary * (1 - taxRate / 100)
    }

    const sideSavingsGoal = user.sideSavingsGoal ?? 0
    const monthlyCapacity = Math.max(0, effectiveMonthlyIncome - sideSavingsGoal)

    // Calculate what's been used (expenses eat into capacity)
    const usedThisMonth = monthExpenses
    const remaining = Math.max(0, monthlyCapacity - usedThisMonth)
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

    // If over budget, calculate delay
    const dailyCapacity = monthlyCapacity / 30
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
        wishlistImpact: {
            affectedItems: activeWishlist.length,
            averageDelay: delayDays
        }
    }
}
