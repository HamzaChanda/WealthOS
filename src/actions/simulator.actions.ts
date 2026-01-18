'use server'

import { prisma } from '@/lib/prisma'
import { simulatePurchaseAcceleration } from '@/lib/utils/career-simulator'

export async function getSkillImpactSimulation(userId: string, skillName?: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            wishlist: {
                where: { isPurchased: false },
                orderBy: { priority: 'asc' },
                take: 1
            },
            skillLogs: {
                where: { status: 'IN_PROGRESS' },
                orderBy: { lastUpdated: 'desc' },
                take: 1
            }
        }
    });

    if (!user || !user.wishlist[0]) return null;

    const activeSkill = skillName || user.skillLogs[0]?.skillName || "System Design";

    // Default to 15% increase for simulation
    const simulation = simulatePurchaseAcceleration(user, user.wishlist[0], 15);

    return {
        skillName: activeSkill,
        targetItem: user.wishlist[0].itemName,
        ...simulation,
        message: `Mastering "${activeSkill}" could bring you ${simulation.daysSaved} days closer to your ${user.wishlist[0].itemName}!`
    };
}
