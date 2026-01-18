'use server'

import { prisma } from '@/lib/prisma';
import { calculateArbitrageImpact } from '@/lib/utils/arbitrage-math';

/**
 * Fetches arbitrage analytics for a specific user.
 * 
 * @param userId - Unique identifier of the user
 * @returns Analytics summary of side-project efficiency and time profits.
 */
export async function getArbitrageAnalytics(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId }
    });

    if (!user) return null;

    // Fetch freelance transactions from the current financial cycle
    // (Assuming current month for simplicity, or we can look at all time)
    const freelanceTransactions = await prisma.transaction.findMany({
        where: {
            userId,
            category: 'FREELANCE',
            effortHours: { not: null }
        },
        orderBy: { date: 'desc' }
    });

    if (freelanceTransactions.length === 0) {
        return {
            totalFreelanceIncome: 0,
            totalEffortHours: 0,
            avgEfficiency: "0.00",
            totalDaysSaved: "0.0",
            topProject: null,
            recentArbitrage: []
        };
    }

    let totalIncome = 0;
    let totalHours = 0;
    const projectStats: Record<string, { income: number; hours: number }> = {};

    const recentArbitrage = freelanceTransactions.slice(0, 5).map((tx: any) => {
        const impact = calculateArbitrageImpact(tx.amount, tx.effortHours || 0, user);

        totalIncome += tx.amount;
        totalHours += (tx.effortHours || 0);

        // Group by project if projectId exists, else by description
        const pId = tx.projectId || tx.description;
        if (!projectStats[pId]) projectStats[pId] = { income: 0, hours: 0 };
        projectStats[pId].income += tx.amount;
        projectStats[pId].hours += (tx.effortHours || 0);

        return {
            id: tx.id,
            description: tx.description,
            amount: tx.amount,
            hours: tx.effortHours,
            date: tx.date,
            ...impact
        };
    });

    // Total stats
    const totalImpact = calculateArbitrageImpact(totalIncome, totalHours, user);

    // Find top-earning project (by ROI)
    let topProject = null;
    let maxRatio = 0;

    for (const [name, stats] of Object.entries(projectStats)) {
        const impact = calculateArbitrageImpact(stats.income, stats.hours, user);
        const ratio = parseFloat(impact.efficiency);
        if (ratio > maxRatio) {
            maxRatio = ratio;
            topProject = { name, efficiency: impact.efficiency, totalEarned: stats.income };
        }
    }

    return {
        totalFreelanceIncome: totalIncome,
        totalEffortHours: totalHours,
        avgEfficiency: totalImpact.efficiency,
        totalDaysSaved: totalImpact.daysSaved,
        topProject,
        recentArbitrage
    };
}
