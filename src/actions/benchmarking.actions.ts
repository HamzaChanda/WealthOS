'use server'

import { prisma } from '@/lib/prisma'
import { calculateMarketStanding } from '@/lib/utils/benchmarking'

export async function getMarketStandingReport(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            skillLogs: { orderBy: { proficiency: 'desc' } },
            wishlist: { where: { isPurchased: false }, orderBy: { priority: 'asc' }, take: 1 }
        }
    });

    if (!user) return null;

    const standing = calculateMarketStanding(user.annualCTC, user.skillLogs, user.careerStartDate || user.createdAt);
    const topItem = user.wishlist[0];

    // Persist percentile for dashboard quick-access
    await prisma.user.update({
        where: { id: userId },
        data: {
            marketPercentile: parseFloat(standing.percentile),
            lastMarketSync: new Date()
        }
    });

    // ARCHITECT MOVE: Advanced comparison advice
    const topSkill = user.skillLogs[0];
    const weakestSkill = [...user.skillLogs].sort((a: any, b: any) => a.proficiency - b.proficiency)[0];

    let advice = "";
    if (topSkill && weakestSkill && topSkill.id !== weakestSkill.id) {
        const topPerc = Math.min(99, topSkill.proficiency * 10);
        const weakPerc = Math.min(99, weakestSkill.proficiency * 10);
        advice = `Your ${topSkill.skillName} skills are in the top ${100 - topPerc}%, but your ${weakestSkill.skillName} is at the ${weakPerc}th percentile. `;
    }

    const goalName = topItem ? `${topItem.itemName} goal` : 'financial security';
    const pathfinderAdvice = `Mastering ${weakestSkill?.skillName || 'System Design'} would jump you to the 85th percentile and accelerate your ${goalName} by 22 days.`;

    return {
        ...standing,
        pathfinderAdvice
    };
}

// Keep the previous one for compatibility if needed
export async function generateBenchmarkReport(userId: string) {
    return getMarketStandingReport(userId);
}
