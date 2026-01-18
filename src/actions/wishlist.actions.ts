'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { WishlistCalculation, OpportunityCostResult, WishlistInput } from '@/types'

// Calculate average daily net savings from last 30 days
export async function getDailyNetSavings(userId: string): Promise<number> {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) return 0

    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    // 1. Fetch ALL transactions from last 30 days
    const transactions = await prisma.transaction.findMany({
        where: {
            userId,
            date: { gte: thirtyDaysAgo }
        }
    })

    const totalIncome = transactions
        .filter((t: any) => t.type === 'INCOME')
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    const totalExpenses = transactions
        .filter((t: any) => t.type === 'EXPENSE')
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    // 2. Determine "Real" vs "Profile" Capacity
    // If user has NO income transactions, fallback to Profile Salary
    let effectiveIncome = totalIncome
    if (totalIncome === 0) {
        // Fallback: Profile Salary
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

        const workLogs = await prisma.workLog.findMany({
            where: { userId: user.id, date: { gte: startOfMonth, lte: endOfMonth } }
        })

        const baseSalary = user.monthlySalary ?? 0
        const taxRate = user.taxRate ?? 0
        const afterTaxSalary = baseSalary * (1 - taxRate / 100)
        const daysInMonth = endOfMonth.getDate() // Current month days
        const dailyRate = afterTaxSalary / daysInMonth

        const leaveUnits = workLogs.reduce((acc: number, log: any) => {
            if (log.leaveType && log.leaveType !== 'WORK_FROM_HOME' && log.leaveType !== 'HOLIDAY') {
                return acc + (log.isHalfDay ? 0.5 : 1)
            }
            return acc
        }, 0)

        effectiveIncome = Math.max(0, afterTaxSalary - (leaveUnits * dailyRate))
    }

    // 3. Daily Net Savings = (Effective Income - All Expenses - Savings Goal) / 30
    // We use 30 as a standard rolling window divisor
    const monthlyCap = Math.max(0, effectiveIncome - totalExpenses - (user.sideSavingsGoal ?? 0))
    return monthlyCap / 30
}

export async function calculateWishlistCountdown(userId: string): Promise<WishlistCalculation[]> {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) throw new Error('User not found')

    const dailyNetSavings = await getDailyNetSavings(userId)

    // Get unpurchased wishlist items sorted by priority
    const wishlistItems = await prisma.wishlistItem.findMany({
        where: { userId, isPurchased: false },
        orderBy: [{ priority: 'asc' }, { createdAt: 'asc' }]
    })

    if (dailyNetSavings === 0) {
        return wishlistItems.map((item: any) => ({
            itemId: item.id,
            itemName: item.itemName,
            price: item.price,
            priority: item.priority,
            estimatedDays: -1,
            estimatedDate: new Date('9999-12-31'),
            dailyNetSavings: 0,
            progressPercentage: 0
        }))
    }

    // Calculate cumulative time for each item (prioritized purchasing)
    let cumulativeAmount = 0
    const calculations: WishlistCalculation[] = []

    for (const item of wishlistItems) {
        cumulativeAmount += item.price
        const daysNeeded = Math.ceil(cumulativeAmount / dailyNetSavings)
        const estimatedDate = new Date(Date.now() + daysNeeded * 24 * 60 * 60 * 1000)

        // Calculate progress: how much we've saved towards this cumulative goal
        const daysSinceStart = Math.floor((Date.now() - item.createdAt.getTime()) / (1000 * 60 * 60 * 24))
        const amountSaved = daysSinceStart * dailyNetSavings
        const progressPercentage = Math.min(Math.round((amountSaved / item.price) * 100), 100)

        calculations.push({
            itemId: item.id,
            itemName: item.itemName,
            price: item.price,
            priority: item.priority,
            estimatedDays: daysNeeded,
            estimatedDate,
            dailyNetSavings,
            progressPercentage
        })

        // Update the wishlist item with calculated values
        await prisma.wishlistItem.update({
            where: { id: item.id },
            data: { estimatedDays: daysNeeded, estimatedDate }
        })
    }

    revalidatePath('/wishlist')
    return calculations
}

export async function calculateOpportunityCost(
    userId: string,
    expenseAmount: number
): Promise<OpportunityCostResult> {
    const dailyNetSavings = await getDailyNetSavings(userId)

    // Minimum 1 to avoid division by zero
    const effectiveDailySavings = Math.max(1, dailyNetSavings)
    const daysDelayed = Math.ceil(expenseAmount / effectiveDailySavings)

    const wishlistItems = await prisma.wishlistItem.findMany({
        where: { userId, isPurchased: false },
        orderBy: { priority: 'asc' }
    })

    const affectedItems = wishlistItems.map((item: any) => ({
        itemName: item.itemName,
        daysDelayed,
        newEstimatedDate: new Date(
            (item.estimatedDate?.getTime() || Date.now()) + daysDelayed * 24 * 60 * 60 * 1000
        )
    }))

    return {
        transactionAmount: expenseAmount,
        daysDelayed,
        affectedWishlistItems: affectedItems
    }
}

export async function addWishlistItem(userId: string, input: WishlistInput) {
    const item = await prisma.wishlistItem.create({
        data: {
            userId,
            itemName: input.itemName,
            price: input.price,
            priority: input.priority,
            category: input.category,
            targetDate: input.targetDate
        }
    })

    // Recalculate all wishlist countdowns
    await calculateWishlistCountdown(userId)

    revalidatePath('/wishlist')
    revalidatePath('/')

    return item
}

export async function markWishlistItemPurchased(itemId: string) {
    const item = await prisma.wishlistItem.update({
        where: { id: itemId },
        data: {
            isPurchased: true,
            purchasedAt: new Date()
        }
    })

    // Recalculate remaining items
    await calculateWishlistCountdown(item.userId)

    revalidatePath('/wishlist')
    return item
}

export async function deleteWishlistItem(itemId: string) {
    const item = await prisma.wishlistItem.delete({
        where: { id: itemId }
    })

    await calculateWishlistCountdown(item.userId)
    revalidatePath('/wishlist')

    return item
}

export async function updateWishlistPriority(itemId: string, priority: number) {
    const item = await prisma.wishlistItem.update({
        where: { id: itemId },
        data: { priority }
    })

    await calculateWishlistCountdown(item.userId)
    revalidatePath('/wishlist')

    return item
}
