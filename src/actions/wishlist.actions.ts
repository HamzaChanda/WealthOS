'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { WishlistCalculation, OpportunityCostResult, WishlistInput } from '@/types'
import { getTotalAssetValue } from './assets.actions'
import { getMonthlySavingsStatus } from './savings-tracker.actions'
import { getTotalNetBalance } from './financial.actions'

// Calculate average daily net savings from last 30 days (REALISTIC - considering essential living costs)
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

    // 2. Separate essential from non-essential expenses for realistic capacity
    const essentialCategories = ['RENT', 'UTILITIES', 'FOOD', 'HEALTHCARE', 'TRANSPORT']
    const essentialExpenses = transactions
        .filter((t: any) => t.type === 'EXPENSE' && (t.isEssential === true || essentialCategories.includes(t.category)))
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    // 3. Use actual transaction income directly
    const effectiveIncome = totalIncome

    // 4. REALISTIC Daily Net Savings = (Income - Essential Expenses - Savings Goal) / 30
    // This represents what a person can ACTUALLY save toward wishlist items
    // after covering their essential living costs
    const realisticMonthlySavingsCapacity = Math.max(0, effectiveIncome - essentialExpenses - (user.sideSavingsGoal ?? 0))
    return realisticMonthlySavingsCapacity / 30
}

export async function calculateWishlistCountdown(userId: string): Promise<WishlistCalculation[]> {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) throw new Error('User not found')

    const dailyNetSavings = await getDailyNetSavings(userId)
    const transactionBalance = await getTotalNetBalance(userId)
    const assetValue = await getTotalAssetValue(userId) // Equity/Others

    // Available Funds = Current Cash (Transaction Balance) + Liquid Assets
    const rawLiquidBalance = transactionBalance + assetValue

    // Get current month's overspending/deficit
    const savingsStatus = await getMonthlySavingsStatus(userId)
    const currentMonthDeficit = Math.max(0, savingsStatus.usedThisMonth - savingsStatus.monthlyCapacity)

    // Effective balance is what's left after covering this month's overspending
    const liquidBalance = Math.max(-100000000, rawLiquidBalance - currentMonthDeficit)

    // Get unpurchased wishlist items sorted by priority
    const wishlistItems = await prisma.wishlistItem.findMany({
        where: { userId, isPurchased: false },
        orderBy: [{ priority: 'asc' }, { createdAt: 'asc' }]
    })

    if (dailyNetSavings === 0 && liquidBalance === 0) {
        return wishlistItems.map((item: any) => ({
            id: item.id,
            itemId: item.id,
            itemName: item.itemName,
            price: item.price,
            priority: item.priority,
            estimatedDays: -1,
            estimatedDate: new Date('9999-12-31'),
            dailyNetSavings: 0,
            progressPercentage: 0,
            category: item.category,
            isPurchased: item.isPurchased,
            createdAt: item.createdAt,
            targetDate: item.targetDate
        }))
    }

    // Calculate cumulative time for each item (prioritized purchasing)
    let cumulativeAmount = 0
    const calculations: WishlistCalculation[] = []

    for (const item of wishlistItems) {
        cumulativeAmount += item.price

        // Effective price is what's left after applying our current liquid balance
        const effectivePrice = Math.max(0, cumulativeAmount - liquidBalance)
        const daysNeeded = dailyNetSavings > 0 ? Math.ceil(effectivePrice / dailyNetSavings) : (effectivePrice > 0 ? -1 : 0)

        const estimatedDate = daysNeeded === -1
            ? new Date('9999-12-31')
            : new Date(Date.now() + daysNeeded * 24 * 60 * 60 * 1000)

        // Calculate progress: how much of the item price is covered by current balance + savings so far
        // For sequential items, balance is applied to the first items first.
        const previousItemsTotal = cumulativeAmount - item.price
        const balanceAllocatedToThisItem = Math.max(0, Math.min(item.price, liquidBalance - previousItemsTotal))

        const daysSinceStart = Math.floor((Date.now() - item.createdAt.getTime()) / (1000 * 60 * 60 * 24))
        const savingsAllocatedToThisItem = Math.max(0, daysSinceStart * dailyNetSavings)

        const totalAllocated = balanceAllocatedToThisItem + savingsAllocatedToThisItem
        const progressPercentage = Math.min(Math.round((totalAllocated / item.price) * 100), 100)

        // Calculate Required Monthly Savings if target date exists
        let requiredMonthlySavings = 0
        if (item.targetDate) {
            const now = new Date()
            const target = new Date(item.targetDate)
            const diffMonths = Math.max(1, (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth()))
            requiredMonthlySavings = Math.max(0, (item.price - balanceAllocatedToThisItem) / diffMonths)
        }

        calculations.push({
            id: item.id,
            itemId: item.id,
            itemName: item.itemName,
            price: item.price,
            priority: item.priority,
            estimatedDays: daysNeeded,
            estimatedDate,
            dailyNetSavings,
            progressPercentage,
            requiredMonthlySavings, // Added to return type
            category: item.category,
            isPurchased: item.isPurchased,
            createdAt: item.createdAt,
            targetDate: item.targetDate,
            liquidBalance // Pass this for AI/UI awareness
        } as any)

        // Update the wishlist item with calculated values
        await prisma.wishlistItem.update({
            where: { id: item.id },
            data: {
                estimatedDays: daysNeeded,
                estimatedDate: daysNeeded === -1 ? null : estimatedDate
            }
        })
    }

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
