'use server'

import { prisma } from '@/lib/prisma'
import { getRunwayData } from '@/actions/runway.actions'
import { getCareerRoadmap } from '@/actions/roadmap.actions'
import { getDailyNetSavings } from '@/actions/wishlist.actions'

export interface BriefInsight {
    id: string
    type: 'OPPORTUNITY' | 'WARNING' | 'MILESTONE' | 'ACTION'
    title: string
    description: string
    impact?: string
    ctaLabel?: string
    ctaHref?: string
    icon: string
}

export interface WeeklyBrief {
    greeting: string
    status: 'OPTIMAL' | 'STEADY' | 'CAUTION' | 'RECOVERY'
    statusMessage: string
    insights: BriefInsight[]
    generatedAt: Date
}

export async function generateWeeklyBrief(userId: string): Promise<WeeklyBrief> {
    // 1. Fetch all relevant data in parallel
    const [user, runway, roadmap, dailySavings, recentTransactions, topWishlist] = await Promise.all([
        prisma.user.findUnique({
            where: { id: userId },
            include: {
                workLogs: {
                    orderBy: { date: 'desc' },
                    take: 7
                }
            }
        }),
        getRunwayData(userId),
        getCareerRoadmap(userId),
        getDailyNetSavings(userId),
        prisma.transaction.findMany({
            where: {
                userId,
                date: {
                    gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                }
            },
            orderBy: { date: 'desc' }
        }),
        prisma.wishlistItem.findFirst({
            where: { userId, isPurchased: false },
            orderBy: { priority: 'asc' }
        })
    ])

    if (!user) throw new Error('User not found')

    const insights: BriefInsight[] = []

    // 2. Calculate key metrics
    const avgProductivity = user.workLogs.length > 0
        ? user.workLogs.reduce((sum: number, log: any) => sum + (log.productivityScore || 5), 0) / user.workLogs.length
        : 5

    const thisMonthSpending = recentTransactions
        .filter((t: any) => t.type === 'EXPENSE')
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    const lastMonthStart = new Date()
    lastMonthStart.setMonth(lastMonthStart.getMonth() - 1)
    lastMonthStart.setDate(1)
    const lastMonthEnd = new Date(lastMonthStart.getFullYear(), lastMonthStart.getMonth() + 1, 0)

    const lastMonthSpending = recentTransactions
        .filter((t: any) => t.type === 'EXPENSE' && new Date(t.date) >= lastMonthStart && new Date(t.date) <= lastMonthEnd)
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    const spendingDelta = lastMonthSpending > 0
        ? ((thisMonthSpending - lastMonthSpending) / lastMonthSpending) * 100
        : 0

    const inProgressSkills = roadmap?.nodes?.filter((n: any) => n.status === 'IN_PROGRESS') || []
    const completedSkills = roadmap?.nodes?.filter((n: any) => n.status === 'COMPLETED') || []

    // 3. Determine overall status
    let status: WeeklyBrief['status'] = 'STEADY'
    let statusMessage = "You're maintaining momentum. Keep pushing forward."

    if (runway?.runwayMonths >= 3 && avgProductivity >= 7) {
        status = 'OPTIMAL'
        statusMessage = "Your financial shield is strong. This is the perfect window for strategic investments."
    } else if (runway?.runwayMonths < 1 || avgProductivity < 4) {
        status = 'RECOVERY'
        statusMessage = "Focus on stabilization. Cut discretionary spending and rebuild your buffer."
    } else if (spendingDelta > 20 || runway?.runwayMonths < 2) {
        status = 'CAUTION'
        statusMessage = "Warning signs detected. Consider tightening your spending this week."
    }

    // 4. Generate insights based on data patterns

    // Optimal window for skill investment
    if (status === 'OPTIMAL' && inProgressSkills.length > 0) {
        const topSkill = inProgressSkills[0]
        insights.push({
            id: 'skill-push',
            type: 'OPPORTUNITY',
            title: 'Optimal Learning Window',
            description: `Your liquidity is healthy and productivity peaked this week. Push for "${topSkill.name}" mastery to accelerate your goals.`,
            impact: topWishlist ? `Could save ${Math.round(dailySavings * 30)} days toward ${topWishlist.itemName}` : undefined,
            ctaLabel: 'Open Roadmap',
            ctaHref: '/dashboard/roadmap',
            icon: 'Zap'
        })
    }

    // Spending warning
    if (spendingDelta > 15) {
        insights.push({
            id: 'spending-spike',
            type: 'WARNING',
            title: 'Spending Spike Detected',
            description: `Your spending is up ${Math.round(spendingDelta)}% compared to last month. Review recent transactions for potential leaks.`,
            ctaLabel: 'Review Transactions',
            ctaHref: '/dashboard/transactions',
            icon: 'AlertTriangle'
        })
    }

    // Goal proximity milestone
    if (topWishlist && topWishlist.estimatedDays && topWishlist.estimatedDays <= 30) {
        insights.push({
            id: 'goal-close',
            type: 'MILESTONE',
            title: 'Goal Within Reach',
            description: `You're only ${topWishlist.estimatedDays} days away from "${topWishlist.itemName}". Stay focused and avoid impulse purchases.`,
            ctaLabel: 'View Wishlist',
            ctaHref: '/dashboard/wishlist',
            icon: 'Target'
        })
    }

    // Skill completion opportunity
    if (completedSkills.length > 0 && inProgressSkills.length === 0) {
        insights.push({
            id: 'skill-start',
            type: 'ACTION',
            title: 'Ready for Next Level',
            description: `You've completed ${completedSkills.length} skills. Start a new skill to maintain your career velocity.`,
            ctaLabel: 'Browse Skills',
            ctaHref: '/dashboard/skills',
            icon: 'BookOpen'
        })
    }

    // Low runway warning
    if (runway?.runwayMonths < 2) {
        insights.push({
            id: 'runway-low',
            type: 'WARNING',
            title: 'Runway Buffer Low',
            description: `Your emergency buffer is at ${runway?.runwayMonths || 0} months. Consider increasing savings before discretionary spending.`,
            ctaLabel: 'View Budget',
            ctaHref: '/dashboard/budget',
            icon: 'Shield'
        })
    }

    // Fallback insight if none generated
    if (insights.length === 0) {
        insights.push({
            id: 'status-quo',
            type: 'ACTION',
            title: 'Maintain Course',
            description: "You're on track. Continue your current habits and check back next week for new insights.",
            icon: 'CheckCircle'
        })
    }

    return {
        greeting: `Good ${getTimeOfDay()}, ${user.name?.split(' ')[0] || 'Commander'}`,
        status,
        statusMessage,
        insights: insights.slice(0, 3), // Limit to 3 insights
        generatedAt: new Date()
    }
}

function getTimeOfDay(): string {
    const hour = new Date().getHours()
    if (hour < 12) return 'morning'
    if (hour < 17) return 'afternoon'
    return 'evening'
}
