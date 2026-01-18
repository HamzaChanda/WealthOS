'use server'

import { prisma } from '@/lib/prisma';
import { calculateSafeToSpend } from './financial.actions';
import { getGapModeStatus } from '@/lib/utils/gap-mode';

/**
 * Generates Gap Mode analytics for a specific user.
 * 
 * @param userId - Unique identifier of the user
 * @returns Analytics including gap status and survivor daily budget.
 */
export async function getGapModeAnalytics(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { paydayDate: true }
    });

    if (!user) return { isGapMode: false };

    const paydayDate = user.paydayDate || 7;
    const safeToSpend = await calculateSafeToSpend(userId);
    const gapStatus = getGapModeStatus(paydayDate);

    if (!gapStatus.isGapMode) {
        return {
            isGapMode: false,
            paydayDate,
            message: gapStatus.message
        };
    }

    // Survivor Daily Budget = Remaining Budget / Days until Payday
    // We use Math.max to avoid division by zero or negative days, 
    // though getGapModeStatus handles this logically.
    const divisor = Math.max(1, gapStatus.daysToPayday);
    const survivorDailyBudget = safeToSpend.remainingBudget / divisor;

    return {
        ...gapStatus,
        paydayDate,
        survivorDailyBudget,
        warning: survivorDailyBudget < 500
            ? "High Risk: Essential expenses may exceed remaining buffer before payday."
            : null
    };
}
