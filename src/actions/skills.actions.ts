'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { SkillValueProjection, SkillInput, SkillProgress, WorkStats, WorkLogInput, SkillCategory, SkillStatus } from '@/types'
import { getStartOfMonth, getEndOfMonth } from '@/lib/utils'

import { getTaxonomyForRole, SkillNodeData } from '@/lib/constants/skill-taxonomy'

const STATUS_MULTIPLIERS: Record<string, number> = {
    'NOT_STARTED': 0,
    'IN_PROGRESS': 0.3,
    'COMPLETED': 0.8,
    'MASTERED': 1.0
}

/**
 * Regional Multipliers for Localized Ranking (India Focus)
 */
const REGIONAL_MULTIPLIERS: Record<string, number> = {
    'Mumbai': 1.1,
    'Bangalore': 1.1,
    'Bengaluru': 1.1,
    'Delhi': 1.05,
    'Hyderabad': 1.0,
    'Pune': 1.0,
    'Chennai': 0.95,
    'Gurgaon': 1.05,
    'Noida': 1.0,
    'DEFAULT': 0.85 // Tier 2/3
}

/**
 * Experience Benchmarks per Role (Annual CTC in INR)
 */
const ROLE_BENCHMARKS: Record<string, any> = {
    'Software Engineer': {
        ranges: [
            { yrs: 0, min: 400000, avg: 700000, max: 1200000 },
            { yrs: 2, min: 1000000, avg: 1600000, max: 2800000 },
            { yrs: 5, min: 2500000, avg: 3800000, max: 6500000 },
            { yrs: 10, min: 6000000, avg: 8500000, max: 15000000 }
        ]
    },
    'Business Owner': {
        ranges: [
            { yrs: 0, min: 500000, avg: 1000000, max: 3000000 },
            { yrs: 3, min: 2000000, avg: 5000000, max: 15000000 },
            { yrs: 7, min: 10000000, avg: 25000000, max: 80000000 }
        ]
    },
    'Doctor': {
        ranges: [
            { yrs: 0, min: 800000, avg: 1200000, max: 2000000 },
            { yrs: 5, min: 2500000, avg: 4500000, max: 8000000 },
            { yrs: 12, min: 7000000, avg: 12000000, max: 30000000 }
        ]
    }
}

export async function calculateSkillValueProjection(userId: string): Promise<SkillValueProjection> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            skillLogs: true,
            wishlist: { where: { isPurchased: false }, orderBy: { priority: 'asc' }, take: 1 }
        }
    })

    if (!user) throw new Error('User not found')

    const taxonomy = getTaxonomyForRole(user.careerLevel)
    const currentAnnualCTC = user.annualCTC || user.monthlySalary * 12

    // --- Neural Market Ranking (Localized) ---
    const city = (user as any).lastLocation?.split(',')[0].trim() || 'DEFAULT'
    const regionalMultiplier = REGIONAL_MULTIPLIERS[city] || REGIONAL_MULTIPLIERS['DEFAULT']

    const roleConfig = ROLE_BENCHMARKS[user.careerLevel] || ROLE_BENCHMARKS['Software Engineer'] // Default to Engineer for curves
    const yrs = (user as any).yearsOfExperience || 0

    // Find closest range based on years
    const benchmarkRange = [...roleConfig.ranges].reverse().find(r => yrs >= r.yrs) || roleConfig.ranges[0]
    const adjustedAvg = benchmarkRange.avg * regionalMultiplier
    const adjustedMax = benchmarkRange.max * regionalMultiplier

    // Calculate Percentiles
    const salaryPercentile = Math.min(99, Math.max(1, Math.round((currentAnnualCTC / adjustedAvg) * 50)))
    const marketPercentile = Math.min(99, Math.max(1, Math.round((currentAnnualCTC / adjustedMax) * 100)))

    let totalPotentialIncrease = 0
    const recommendations: string[] = []

    // Calculate potential from skills based on taxonomy
    for (const userSkill of user.skillLogs) {
        const taxonomyNode = taxonomy.find(n =>
            n.name.toLowerCase() === userSkill.skillName.toLowerCase() ||
            n.id.toLowerCase() === userSkill.skillName.toLowerCase()
        )

        if (taxonomyNode) {
            const statusMultiplier = STATUS_MULTIPLIERS[userSkill.status] || 0
            const skillContribution = taxonomyNode.salaryUplift * statusMultiplier
            totalPotentialIncrease += skillContribution

            if (userSkill.status === 'IN_PROGRESS') {
                recommendations.push(
                    `Master "${userSkill.skillName}" to unlock ₹${taxonomyNode.salaryUplift.toLocaleString()} annual uplift`
                )
            }
        }
    }

    const projectedMarketValue = currentAnnualCTC + totalPotentialIncrease
    const percentageIncrease = currentAnnualCTC > 0
        ? (totalPotentialIncrease / currentAnnualCTC) * 100
        : 0

    // Calculate time to reach wishlist goal
    let timeToGoalWithRaise = 0
    let timeToGoalWithoutRaise = 0

    const topWishlistItem = user.wishlist[0]
    if (topWishlistItem) {
        const currentMonthlySavings = user.monthlySalary * (user.targetSavingsRate / 100)
        const projectedMonthlySavings = (projectedMarketValue / 12) * (user.targetSavingsRate / 100)

        if (currentMonthlySavings > 0) {
            timeToGoalWithoutRaise = Math.ceil((topWishlistItem.price / currentMonthlySavings) * 30)
        }
        if (projectedMonthlySavings > 0) {
            timeToGoalWithRaise = Math.ceil((topWishlistItem.price / projectedMonthlySavings) * 30)
        }
    }

    // Add general recommendations from taxonomy
    const masteredNames = new Set(user.skillLogs.filter(s => s.status === 'MASTERED').map(s => s.skillName.toLowerCase()))
    const recommendedNodes = taxonomy.filter(n => !masteredNames.has(n.name.toLowerCase())).slice(0, 3)

    recommendedNodes.forEach(node => {
        recommendations.push(`Skill Up: Acquire "${node.name}" for ₹${node.salaryUplift.toLocaleString()} impact`)
    })

    // Update user's estimated market value and ranking parameters
    await prisma.user.update({
        where: { id: userId },
        data: {
            estimatedMarketValue: projectedMarketValue,
            marketPercentile: marketPercentile,
            percentileSalaryRank: salaryPercentile
        }
    })

    return {
        currentMarketValue: currentAnnualCTC,
        projectedMarketValue,
        percentageIncrease,
        timeToGoalWithRaise,
        timeToGoalWithoutRaise,
        daysSaved: timeToGoalWithoutRaise - timeToGoalWithRaise,
        recommendations: recommendations.slice(0, 5)
    }
}

export async function addOrUpdateSkill(userId: string, input: SkillInput): Promise<SkillProgress & { celebration?: any }> {
    const existingSkill = await prisma.skillLog.findFirst({
        where: { userId, skillName: input.skillName }
    })

    const isNewlyMastered = input.status === 'MASTERED' && existingSkill?.status !== 'MASTERED';

    let skill
    if (existingSkill) {
        skill = await prisma.skillLog.update({
            where: { id: existingSkill.id },
            data: {
                proficiency: input.proficiency,
                hoursLearned: { increment: input.hoursLearned },
                status: input.status as any,
                category: input.category as any
            }
        })
    } else {
        skill = await prisma.skillLog.create({
            data: {
                userId,
                skillName: input.skillName,
                category: input.category as any,
                proficiency: input.proficiency,
                hoursLearned: input.hoursLearned,
                status: input.status as any
            }
        })
    }

    // Fetch user for dynamic multiplier
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { careerLevel: true, annualCTC: true } })
    const taxonomy = getTaxonomyForRole(user?.careerLevel || 'Junior')
    const taxonomyNode = taxonomy.find(n => n.name.toLowerCase() === skill.skillName.toLowerCase())

    const marketValueImpact = taxonomyNode
        ? (taxonomyNode.salaryUplift / (user?.annualCTC || 1)) * STATUS_MULTIPLIERS[skill.status]
        : 0

    // Update market value impact
    await prisma.skillLog.update({
        where: { id: skill.id },
        data: { marketValueImpact }
    })

    revalidatePath('/skills')
    revalidatePath('/')

    const potentialSalaryIncrease = (user?.annualCTC || 0) * marketValueImpact

    return {
        id: skill.id,
        skillName: skill.skillName,
        category: skill.category,
        proficiency: skill.proficiency,
        hoursLearned: skill.hoursLearned,
        status: skill.status,
        marketValueImpact,
        potentialSalaryIncrease,
        celebration: isNewlyMastered ? {
            title: "Level Up! 🚀",
            message: `You've mastered ${skill.skillName}. This boost moved your top goal closer!`,
            daysSaved: (await calculateSkillValueProjection(userId)).daysSaved
        } : undefined
    }
}

export async function getSkillProgress(userId: string): Promise<SkillProgress[]> {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    const skills = await prisma.skillLog.findMany({
        where: { userId },
        orderBy: { lastUpdated: 'desc' }
    })

    return skills.map((skill: any) => ({
        id: skill.id,
        skillName: skill.skillName,
        category: skill.category,
        proficiency: skill.proficiency,
        hoursLearned: skill.hoursLearned,
        status: skill.status,
        marketValueImpact: skill.marketValueImpact,
        potentialSalaryIncrease: (user?.annualCTC || 0) * skill.marketValueImpact
    }))
}

export async function logWorkDay(userId: string, input: WorkLogInput) {
    const isProductive = !!input.taskTitle || !input.leaveType || input.leaveType === 'WORK_FROM_HOME'

    const workLog = await prisma.workLog.upsert({
        where: {
            userId_date: {
                userId,
                date: input.date
            }
        },
        update: {
            hoursWorked: input.hoursWorked,
            leaveType: input.leaveType,
            isHalfDay: input.isHalfDay ?? false,
            productivityScore: input.productivityScore,
            notes: input.notes,
            taskTitle: input.taskTitle,
            taskType: input.taskType,
            isProductive
        },
        create: {
            userId,
            date: input.date,
            hoursWorked: input.hoursWorked,
            leaveType: input.leaveType,
            isHalfDay: input.isHalfDay ?? false,
            productivityScore: input.productivityScore,
            notes: input.notes,
            taskTitle: input.taskTitle,
            taskType: input.taskType,
            isProductive
        }
    })

    revalidatePath('/work-log')
    revalidatePath('/')

    return workLog
}

export async function getWorkStats(userId: string): Promise<WorkStats> {
    const startOfMonth = getStartOfMonth()
    const endOfMonth = getEndOfMonth()

    const workLogs = await prisma.workLog.findMany({
        where: {
            userId,
            date: { gte: startOfMonth, lte: endOfMonth }
        }
    })

    const daysWorked = workLogs.filter((w: any) => !w.leaveType || w.isProductive).length
    const leavesTaken = workLogs.filter((w: any) => w.leaveType && !w.isProductive).length

    const now = new Date()
    const dayOfMonth = now.getDate()

    // Exclude weekends (rough calculation)
    const totalWorkDays = Math.round(dayOfMonth * (5 / 7))

    const avgProductivity = workLogs.length > 0
        ? Math.round(workLogs.reduce((sum: number, w: any) => sum + w.productivityScore, 0) / workLogs.length)
        : 0

    return {
        daysWorkedThisMonth: daysWorked,
        totalDaysThisMonth: totalWorkDays,
        avgProductivityScore: avgProductivity,
        attendancePercentage: totalWorkDays > 0 ? Math.round((daysWorked / totalWorkDays) * 100) : 0,
        leavesTaken: workLogs.filter((w: any) => w.leaveType && w.leaveType !== 'WORK_FROM_HOME' && w.leaveType !== 'HOLIDAY').length
    }
}

export async function logSkillHours(userId: string, skillName: string, hours: number) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { careerLevel: true, annualCTC: true } })
    const taxonomy = getTaxonomyForRole(user?.careerLevel || 'Junior')

    const taxonomySkill = taxonomy.find(s =>
        s.name.toLowerCase() === skillName.toLowerCase() ||
        s.id.toLowerCase() === skillName.toLowerCase()
    )
    if (!taxonomySkill) {
        console.error(`Skill mismatch: ${skillName} not found in taxonomy for role ${user?.careerLevel}.`)
        throw new Error(`The skill "${skillName}" is not recognized in your career roadmap. Please select a valid skill.`)
    }

    const existingLog = await prisma.skillLog.findFirst({
        where: { userId, skillName: { equals: taxonomySkill.name, mode: 'insensitive' } }
    })

    const newHours = (existingLog?.hoursLearned || 0) + hours
    const proficiency = Math.min(100, Math.round((newHours / taxonomySkill.studyHoursRequired) * 100))

    let status = 'IN_PROGRESS'
    if (proficiency >= 100) status = 'MASTERED'

    const marketValueImpact = (taxonomySkill.salaryUplift / (user?.annualCTC || 1)) * STATUS_MULTIPLIERS[status]

    const updatedLog = await prisma.skillLog.upsert({
        where: {
            id: existingLog?.id || 'new-id'
        },
        update: {
            hoursLearned: newHours,
            proficiency,
            status: status as any,
            marketValueImpact,
            lastUpdated: new Date()
        },
        create: {
            userId,
            skillName: taxonomySkill.name,
            category: taxonomySkill.category as any,
            hoursLearned: newHours,
            proficiency,
            status: status as any,
            marketValueImpact
        }
    })

    revalidatePath('/')
    revalidatePath('/dashboard/roadmap')

    return {
        ...updatedLog,
        celebration: status === 'MASTERED' && existingLog?.status !== 'MASTERED' ? {
            title: "Skill Mastered! 🏆",
            message: `You fully mastered ${taxonomySkill.name}. Salary uplift unlocked!`
        } : undefined
    }
}

export async function getQuestData(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { careerLevel: true } })
    const taxonomy = getTaxonomyForRole(user?.careerLevel || 'Junior')

    const activeSkills = await prisma.skillLog.findMany({
        where: {
            userId,
            status: 'IN_PROGRESS'
        }
    })

    const taxonomyIds = new Set(taxonomy.map(s => s.id.toLowerCase()))
    const taxonomyNames = new Set(taxonomy.map(s => s.name.toLowerCase()))

    // Get streak
    const recentLogs = await prisma.skillLog.findMany({
        where: {
            userId,
            lastUpdated: {
                gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
            }
        }
    })

    return {
        activeSkills: activeSkills
            .filter((s: any) => taxonomyNames.has(s.skillName.toLowerCase()) || taxonomyIds.has(s.skillName.toLowerCase()))
            .map((s: any) => ({
                name: s.skillName,
                progress: s.proficiency,
                hoursLearned: s.hoursLearned
            })),
        streakCount: recentLogs.length > 0 ? 3 : 0
    }
}

