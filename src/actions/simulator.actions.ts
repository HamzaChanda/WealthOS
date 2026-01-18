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
        message: `Mastering "${activeSkill}" could bring you ${simulation.daysSaved} days closer to your ${user.wishlist[0].itemName}!`,
        aiInsight: {
            projectSuggestion: {
                name: `Advanced ${activeSkill} Dashboard`,
                description: `Build a real-time monitor using ${activeSkill} principles to prove mastery and increase your market value.`,
                skills: [activeSkill, "Full Stack", "Architecture"]
            },
            savingTip: {
                tip: `By mastering ${activeSkill}, you're projected to earn ₹${parseFloat(simulation.projectedSalary).toLocaleString()} annually. If you maintain your current lifestyle, you could save an additional ₹${((parseFloat(simulation.projectedSalary) - user.monthlySalary * 12) / 12).toFixed(0)} per month.`,
                potentialSavings: Math.round((parseFloat(simulation.projectedSalary) - user.monthlySalary * 12) / 12)
            },
            studyHoursToEarn: 40,
            motivationalMessage: `The bridge between your current CTC and the ${user.wishlist[0].itemName} is built with the bricks of "${activeSkill}". Keep pushing.`
        }
    };
}
