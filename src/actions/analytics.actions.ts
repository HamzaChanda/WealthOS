'use server'

import { prisma } from '@/lib/prisma'
import { startOfDay, subDays } from 'date-fns'

interface CorrelationData {
    date: string
    skillHours: number
    savings: number
}

export async function getBurnoutCorrelationData(userId: string): Promise<CorrelationData[]> {
    const thirtyDaysAgo = subDays(new Date(), 30)

    // 1. Fetch Productivity Logs
    const workLogs = await prisma.workLog.findMany({
        where: { userId, date: { gte: thirtyDaysAgo } },
        orderBy: { date: 'asc' }
    })

    // 2. Fetch Luxury Expenses
    const luxuryTransactions = await prisma.transaction.findMany({
        where: {
            userId,
            type: 'EXPENSE',
            isEssential: false,
            date: { gte: thirtyDaysAgo }
        }
    })

    // 3. Map into Chart Data
    const chartData = workLogs.map((log: any) => {
        const dateStr = log.date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })

        // Sum luxury spending for that specific day
        const dailyLuxurySpent = luxuryTransactions
            .filter((t: any) => startOfDay(new Date(t.date)).getTime() === startOfDay(new Date(log.date)).getTime())
            .reduce((sum: number, t: any) => sum + t.amount, 0)

        return {
            date: dateStr,
            skillHours: log.productivityScore, // Mapping productivity to the green line
            savings: dailyLuxurySpent // Mapping spending to the indigo line
        }
    })

    return chartData
}
