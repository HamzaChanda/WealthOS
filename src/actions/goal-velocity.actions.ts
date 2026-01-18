'use server'

import { prisma } from '@/lib/prisma'
import { getDailyNetSavings } from '@/actions/wishlist.actions'

export interface GoalVelocity {
    id: string
    itemName: string
    price: number
    savedAmount: number
    progressPercent: number
    daysRemaining: number
    estimatedDate: Date
    velocity: 'ACCELERATING' | 'STEADY' | 'SLOWING'
    velocityDelta: number // % change from last week
    dailySavingsRate: number
    priority: number
    milestones: {
        percent: number
        date: Date
        reached: boolean
    }[]
}

export async function getGoalVelocityData(userId: string): Promise<GoalVelocity[]> {
    const [wishlist, dailySavings, recentTransactions] = await Promise.all([
        prisma.wishlistItem.findMany({
            where: { userId, isPurchased: false },
            orderBy: { priority: 'asc' }
        }),
        getDailyNetSavings(userId),
        prisma.transaction.findMany({
            where: {
                userId,
                type: 'EXPENSE',
                date: { gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) }
            },
            orderBy: { date: 'desc' }
        })
    ])

    // Calculate weekly spending patterns for velocity trend
    const thisWeekExpenses = recentTransactions
        .filter((t: any) => new Date(t.date) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    const lastWeekExpenses = recentTransactions
        .filter((t: any) => {
            const date = new Date(t.date)
            return date >= new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) &&
                date < new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        })
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    // If spending decreased, savings velocity is accelerating
    const velocityDelta = lastWeekExpenses > 0
        ? ((lastWeekExpenses - thisWeekExpenses) / lastWeekExpenses) * 100
        : 0

    let velocity: GoalVelocity['velocity'] = 'STEADY'
    if (velocityDelta > 10) velocity = 'ACCELERATING'
    else if (velocityDelta < -10) velocity = 'SLOWING'

    return wishlist.map((item: any) => {
        const savedAmount = item.savedAmount || 0
        const progressPercent = Math.min(100, (savedAmount / item.price) * 100)
        const remaining = Math.max(0, item.price - savedAmount)
        const daysRemaining = dailySavings > 0 ? Math.ceil(remaining / dailySavings) : 999

        const estimatedDate = new Date()
        estimatedDate.setDate(estimatedDate.getDate() + daysRemaining)

        // Generate milestones (25%, 50%, 75%, 100%)
        const milestones = [25, 50, 75, 100].map(percent => {
            const targetAmount = (item.price * percent) / 100
            const daysToMilestone = dailySavings > 0
                ? Math.ceil(Math.max(0, targetAmount - savedAmount) / dailySavings)
                : 999
            const milestoneDate = new Date()
            milestoneDate.setDate(milestoneDate.getDate() + daysToMilestone)

            return {
                percent,
                date: milestoneDate,
                reached: savedAmount >= targetAmount
            }
        })

        return {
            id: item.id,
            itemName: item.itemName,
            price: item.price,
            savedAmount,
            progressPercent,
            daysRemaining,
            estimatedDate,
            velocity,
            velocityDelta,
            dailySavingsRate: dailySavings,
            priority: item.priority,
            milestones
        }
    })
}
