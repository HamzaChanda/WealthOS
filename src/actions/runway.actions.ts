'use server'

import { prisma } from '@/lib/prisma'

export async function getRunwayData(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            assets: true,
            transactions: {
                where: {
                    type: 'EXPENSE',
                    date: {
                        gte: new Date(new Date().setMonth(new Date().getMonth() - 3))
                    }
                }
            }
        }
    })

    if (!user) throw new Error('User not found')

    // 1. Calculate Monthly Burn Rate
    // If no transactions, fallback to a sensible default or the user's known expenses
    const totalExpenses = user.transactions.reduce((acc: number, t: any) => acc + t.amount, 0)
    const avgMonthlyBurn = totalExpenses > 0 ? totalExpenses / 3 : (user.monthlySalary * 0.7) // Fallback to 70% of salary

    // 2. Aggregate Liquid Assets
    // We count CASH_EQUIVALENT and 50% of CRYPTO/STOCK (liquidity hair-cut)
    const liquidAssets = user.assets.reduce((acc: number, asset: any) => {
        if (asset.type === 'CASH_EQUIVALENT') return acc + asset.value
        if (asset.type === 'CRYPTO' || asset.type === 'STOCK') return acc + (asset.value * 0.5)
        return acc
    }, 0)

    // 3. Calculate Runway
    const monthsOfRunway = avgMonthlyBurn > 0 ? (liquidAssets / avgMonthlyBurn) : 0

    // 4. Determine Stability Tier
    let stabilityTier = 'VULNERABLE'
    if (monthsOfRunway >= 24) stabilityTier = 'INVINCIBLE'
    else if (monthsOfRunway >= 12) stabilityTier = 'FORTIFIED'
    else if (monthsOfRunway >= 6) stabilityTier = 'STABLE'
    else if (monthsOfRunway >= 3) stabilityTier = 'SURVIVAL'

    return {
        monthsOfRunway: Math.round(monthsOfRunway * 10) / 10,
        burnRate: Math.round(avgMonthlyBurn),
        liquidCapital: Math.round(liquidAssets),
        stabilityTier,
        dailyBurn: Math.round(avgMonthlyBurn / 30)
    }
}
