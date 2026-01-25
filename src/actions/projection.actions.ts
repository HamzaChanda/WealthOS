'use server'

import { prisma } from '@/lib/prisma'
import { getTaxonomyForRole, SkillNodeData } from '@/lib/constants/skill-taxonomy'
import { WealthProjectionData, ProjectionPoint, SimulationParams } from '@/types'
import { addMonths, format } from 'date-fns'

export async function getWealthProjection(
    userId: string,
    simulation?: SimulationParams,
    additionalScenarios?: { id: string, name: string, params: SimulationParams }[]
): Promise<WealthProjectionData> {
    try {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                skillLogs: true,
                wishlist: {
                    where: { isPurchased: false },
                    orderBy: { priority: 'asc' }
                },
                transactions: {
                    where: {
                        date: {
                            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
                        }
                    }
                },
                assets: true
            }
        })

        if (!user) throw new Error('User not found')

        // 1. Calculate Initial State
        const startingNetWorth = user.assets.reduce((acc: number, asset: any) => acc + asset.value, 0)

        const currentMonthlyIncome = user.monthlySalary
        const monthlyExpenses = user.transactions
            .filter((t: any) => t.type === 'EXPENSE')
            .reduce((acc: number, t: any) => acc + t.amount, 0)

        const weeklyLearningHours = (user as any).weeklyLearningHours || 10

        // 2. Identify Skills to be Mastered
        const taxonomy = getTaxonomyForRole(user.careerLevel)
        const getRoadmapNodes = () => taxonomy.map(skill => {
            const userLog = user.skillLogs.find((l: any) => l.skillName.toLowerCase() === skill.name.toLowerCase())
            return {
                ...skill,
                isMastered: userLog?.status === 'MASTERED' || userLog?.status === 'COMPLETED',
                hoursLeft: skill.studyHoursRequired - (userLog?.hoursLearned || 0)
            }
        }).filter(s => !s.isMastered)
            .sort((a, b) => a.level - b.level)

        // 3. Projection Helper
        const runProjection = (params: SimulationParams = { monthlySpendAdjustment: 0, oneTimeEvents: [] }) => {
            const points: ProjectionPoint[] = []
            let cumulativeNetWorth = startingNetWorth
            let currentAnnualCTC = user.annualCTC
            let currentMonthlySalary = user.monthlySalary
            let totalHoursLearned = 0
            const roadmapNodes = getRoadmapNodes()

            const activeExpenses = monthlyExpenses + params.monthlySpendAdjustment

            for (let i = 0; i < 12; i++) {
                const currentDate = addMonths(new Date(), i)
                const monthLabel = format(currentDate, 'MMM yyyy')

                // Apply salary increases from mastered skills
                const availableHours = weeklyLearningHours * 4
                totalHoursLearned += availableHours

                let upliftThisMonth = 0
                for (const skill of roadmapNodes) {
                    if (skill.hoursLeft > 0 && totalHoursLearned >= skill.studyHoursRequired) {
                        upliftThisMonth += skill.salaryUplift
                        skill.hoursLeft = 0
                    }
                }

                if (upliftThisMonth > 0) {
                    currentAnnualCTC += upliftThisMonth
                    currentMonthlySalary = currentAnnualCTC / 12
                }

                // Calculate Monthly Savings
                let monthlySavings = Math.max(0, currentMonthlySalary - activeExpenses)

                // One-time events (negative amount for purchase/expense)
                const eventsThisMonth = params.oneTimeEvents.filter(e => e.monthIndex === i)
                const eventImpact = eventsThisMonth.reduce((acc: number, e: any) => acc + e.amount, 0)

                cumulativeNetWorth += monthlySavings + eventImpact

                // Check for wishlist milestones
                let milestoneName = undefined
                const currentWishlistItem = user.wishlist.find((item: any) =>
                    !points.some(p => p.milestoneName === item.itemName) &&
                    cumulativeNetWorth >= item.price
                )

                if (currentWishlistItem) {
                    milestoneName = currentWishlistItem.itemName
                }

                points.push({
                    month: monthLabel,
                    netWorth: Math.round(cumulativeNetWorth),
                    salary: Math.round(currentMonthlySalary),
                    isMilestone: !!milestoneName,
                    milestoneName
                })
            }
            return points
        }

        const basePoints = runProjection()
        let simulatedPoints = undefined
        const scenarios = additionalScenarios?.map(s => ({
            id: s.id,
            name: s.name,
            params: s.params,
            points: runProjection(s.params)
        }))

        if (simulation) {
            simulatedPoints = runProjection(simulation)
        }

        return {
            points: basePoints,
            simulatedPoints,
            scenarios: scenarios || [],
            totalGrowth: Math.round(basePoints[11].netWorth),
            projectedEndBalance: Math.round(basePoints[11].netWorth)
        }
    } catch (error) {
        console.error('Wealth Projection Error:', error)
        return {
            points: [],
            totalGrowth: 0,
            projectedEndBalance: 0
        }
    }
}
