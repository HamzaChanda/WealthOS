'use server'

import { prisma } from '@/lib/prisma'
import { calculateSubscriptionImpact } from '@/lib/utils/subscription-math'

export async function getSubscriptionLeakageReport(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            wishlist: { where: { isPurchased: false }, orderBy: { priority: 'asc' }, take: 1 }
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
    const detailedLeaks = subscriptions.map((sub: any) => ({
        name: sub.description,
        monthlyAmount: sub.amount,
        ...calculateSubscriptionImpact(sub.amount, user, topItem)
    }));

    const totalAnnualLeak = detailedLeaks.reduce((sum: number, leak: any) => sum + leak.annualCost, 0);
    const totalDaysDelayed = detailedLeaks.reduce((sum: number, leak: any) => sum + leak.daysDelayedPerYear, 0);

    return {
        targetName: topItem.itemName,
        totalAnnualLeak,
        totalDaysDelayed,
        detailedLeaks
    };
}
