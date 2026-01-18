'use server'

import { prisma } from '@/lib/prisma'
import { calculateDaysDelayed, detectBurnoutSpending } from '@/lib/utils/opportunity-cost'
import { calculateLiquidityStatus } from '@/lib/utils/finance-math'
import { getDailyNetSavings } from '@/actions/wishlist.actions'
import { z } from 'zod'

const DecisionSchema = z.object({
    price: z.number().positive(),
    category: z.string().min(1)
})

export async function evaluatePurchaseDecision(userId: string, uncontrolledPrice: number, category: string) {
    // 0. Validate Input
    const { price } = DecisionSchema.parse({ price: uncontrolledPrice, category })

    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            wishlist: {
                where: { isPurchased: false },
                orderBy: { priority: 'asc' },
                take: 1
            },
            workLogs: {
                orderBy: { date: 'desc' },
                take: 1
            }
        }
    })

    if (!user) throw new Error('User not found')

    // 1. Parallel Intelligence Gathering
    const [dailySavings, transactions] = await Promise.all([
        getDailyNetSavings(userId),
        prisma.transaction.findMany({
            where: {
                userId,
                date: {
                    gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
                }
            }
        })
    ])

    const currentSpent = transactions
        .filter((t: any) => t.type === 'EXPENSE')
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    // Simple heuristic for liquidity: (Monthly Income - Spent) vs Price
    const currentLiquidity = user.monthlySalary - currentSpent
    const targetItem = user.wishlist[0] ? { itemName: user.wishlist[0].itemName, price: user.wishlist[0].price } : undefined
    const recentProductivity = user.workLogs[0]?.productivityScore || 5

    const [opportunity, liquidity, burnout] = await Promise.all([
        Promise.resolve(calculateDaysDelayed(price, dailySavings, targetItem)),
        Promise.resolve(calculateLiquidityStatus(currentLiquidity, price, 7)),
        Promise.resolve(detectBurnoutSpending(recentProductivity, price))
    ])

    // 2. Recommendation Algorithm
    let verdict: 'CLEAR' | 'CAUTION' | 'NO-GO' = 'CLEAR'
    let message = "This purchase fits within your current momentum."

    if (liquidity.status === 'CRITICAL' || opportunity.severity === 'CRITICAL') {
        verdict = 'NO-GO'
        message = "Budget Buffer Warning: This purchase puts your financial baseline at risk."
    } else if (opportunity.severity === 'HIGH' || liquidity.status === 'BUFFER') {
        verdict = 'CAUTION'
        message = "Tactical Delay Recommended: This will significantly slow your roadmap."
    }

    if (burnout?.isAlert) {
        const accelerationSnippet = targetItem
            ? `instead to accelerate your ${targetItem.itemName} by ${opportunity.daysDelayed} days.`
            : "to stay on track."
        message = `Revenge spending detected. Finish the System Design module ${accelerationSnippet}`
    }

    return {
        verdict,
        message,
        analysis: {
            daysDelayed: opportunity.daysDelayed,
            formattedDays: opportunity.formattedDays,
            severity: opportunity.severity,
            liquidityStatus: liquidity.status,
            safeToSpend: liquidity.safeToSpend,
            isBurnoutRisk: !!burnout?.isAlert,
            impactPercentage: Math.min(100, (price / user.monthlySalary) * 100)
        }
    }
}
