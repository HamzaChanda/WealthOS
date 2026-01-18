'use server'

import { prisma } from '@/lib/prisma'
import { calculateSubscriptionImpact } from '@/lib/utils/subscription-math'

export async function getSubscriptionLeakageReport(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            wishlist: { where: { isPurchased: false }, orderBy: { priority: 'asc' }, take: 1 },
            assets: true
        }
    });

    if (!user || !user.wishlist[0]) return null;

    // Fetch recurring transactions categorized as SUBSCRIPTION
    const subscriptions = await prisma.transaction.groupBy({
        by: ['description', 'amount'],
        where: {
            userId,
            category: 'SUBSCRIPTION',
            type: 'EXPENSE'
        }
    });

    const topItem = user.wishlist[0];

    // Map each subscription to its behavioral impact
    const detailedLeaks = subscriptions.map((sub: any) => {
        const impact = calculateSubscriptionImpact(sub.amount, user as any, topItem);
        return {
            name: sub.description,
            monthlyAmount: sub.amount,
            ...impact,
            threeYearImpact: sub.amount * 36,
            fiveYearImpact: sub.amount * 60
        };
    });

    const totalAnnualLeak = detailedLeaks.reduce((sum: number, leak: any) => sum + leak.annualCost, 0);
    const totalDaysDelayed = detailedLeaks.reduce((sum: number, leak: any) => sum + leak.daysDelayedPerYear, 0);

    // Rerouting Advice
    const reroutingAdvice = totalDaysDelayed > 30
        ? `By plugging these leaks, you would reach "${topItem.itemName}" ${Math.floor(totalDaysDelayed / 30)} months earlier.`
        : `Cancelling these would save you ₹${totalAnnualLeak.toLocaleString()} per year.`;

    return {
        targetName: topItem.itemName,
        totalAnnualLeak,
        totalDaysDelayed,
        detailedLeaks,
        threeYearTotal: totalAnnualLeak * 3,
        fiveYearTotal: totalAnnualLeak * 5,
        reroutingAdvice
    };
}
