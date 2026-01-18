'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { SkillValueProjection, SkillInput, SkillProgress, WorkStats, WorkLogInput, SkillCategory, SkillStatus } from '@/types'
import { getStartOfMonth, getEndOfMonth } from '@/lib/utils'

// Market value multipliers by skill category (industry estimates)
const SKILL_VALUE_MULTIPLIERS: Record<SkillCategory, number> = {
    AI_ML: 0.20,
    BACKEND: 0.15,
    FRONTEND: 0.12,
    DEVOPS: 0.15,
    DATABASE: 0.10,
    MOBILE: 0.12,
    MANAGEMENT: 0.18,
    ENGINEERING_PRACTICES: 0.15,
    CLOUD: 0.18,
    SOFT_SKILLS: 0.08,
    DESIGN: 0.10,
    OTHER: 0.05
}

// Status multipliers (how much of the potential is realized)
const STATUS_MULTIPLIERS: Record<SkillStatus, number> = {
    NOT_STARTED: 0,
    IN_PROGRESS: 0.3,
    COMPLETED: 0.7,
    MASTERED: 1.0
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

    const currentMarketValue = user.annualCTC || user.monthlySalary * 12
    let totalPotentialIncrease = 0
    const recommendations: string[] = []

    // Calculate potential from skills
    for (const skill of user.skillLogs) {
        const categoryMultiplier = SKILL_VALUE_MULTIPLIERS[skill.category as SkillCategory]
        const statusMultiplier = STATUS_MULTIPLIERS[skill.status as SkillStatus]
        const skillContribution = currentMarketValue * categoryMultiplier * statusMultiplier

        totalPotentialIncrease += skillContribution

        // Generate recommendations for in-progress skills
        if (skill.status === 'IN_PROGRESS') {
            recommendations.push(
                `Complete "${skill.skillName}" to unlock ${(categoryMultiplier * 100).toFixed(0)}% salary potential`
            )
        }
    }

    const projectedMarketValue = currentMarketValue + totalPotentialIncrease
    const percentageIncrease = currentMarketValue > 0
        ? (totalPotentialIncrease / currentMarketValue) * 100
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

    // Add skill recommendations
    if (user.skillLogs.length === 0) {
        recommendations.push('Start logging skills to unlock market value projections')
    }

    const highValueCategories = ['AI_ML', 'BACKEND', 'DEVOPS', 'MANAGEMENT'] as SkillCategory[]
    const userCategories = user.skillLogs.map((s: any) => s.category)

    for (const category of highValueCategories) {
        if (!userCategories.includes(category)) {
            recommendations.push(
                `Learn ${category.replace('_', ' ')} skills for up to ${(SKILL_VALUE_MULTIPLIERS[category] * 100).toFixed(0)}% value increase`
            )
        }
    }

    // Update user's estimated market value
    await prisma.user.update({
        where: { id: userId },
        data: { estimatedMarketValue: projectedMarketValue }
    })

    return {
        currentMarketValue,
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
                status: input.status,
                category: input.category
            }
        })
    } else {
        skill = await prisma.skillLog.create({
            data: {
                userId,
                skillName: input.skillName,
                category: input.category,
                proficiency: input.proficiency,
                hoursLearned: input.hoursLearned,
                status: input.status
            }
        })
    }

    const marketValueImpact = SKILL_VALUE_MULTIPLIERS[skill.category as SkillCategory] * STATUS_MULTIPLIERS[skill.status as SkillStatus]

    // Update market value impact
    await prisma.skillLog.update({
        where: { id: skill.id },
        data: { marketValueImpact }
    })

    revalidatePath('/skills')
    revalidatePath('/')

    const user = await prisma.user.findUnique({ where: { id: userId } })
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
import { SKILL_TAXONOMY } from '@/lib/constants/skill-taxonomy'

export async function logSkillHours(userId: string, skillName: string, hours: number) {
    const taxonomySkill = SKILL_TAXONOMY.find(s =>
        s.name.toLowerCase() === skillName.toLowerCase() ||
        s.id.toLowerCase() === skillName.toLowerCase()
    )
    if (!taxonomySkill) {
        console.error(`Skill mismatch: ${skillName} not found in taxonomy.`)
        throw new Error(`The skill "${skillName}" is not recognized in your career roadmap. Please select a valid skill.`)
    }

    const existingLog = await prisma.skillLog.findFirst({
        where: { userId, skillName: { equals: skillName, mode: 'insensitive' } }
    })

    const newHours = (existingLog?.hoursLearned || 0) + hours
    const proficiency = Math.min(100, Math.round((newHours / taxonomySkill.studyHoursRequired) * 100))

    let status: SkillStatus = 'IN_PROGRESS'
    if (proficiency >= 100) status = 'MASTERED'

    const marketValueImpact = SKILL_VALUE_MULTIPLIERS[taxonomySkill.category as SkillCategory] * STATUS_MULTIPLIERS[status]

    const updatedLog = await prisma.skillLog.upsert({
        where: {
            id: existingLog?.id || 'new-id' // upsert requires a unique filter, using findFirst + upsert is slightly safer with Prisma in some setups but here we use the name check
        },
        update: {
            hoursLearned: newHours,
            proficiency,
            status,
            marketValueImpact,
            lastUpdated: new Date()
        },
        create: {
            userId,
            skillName: taxonomySkill.name,
            category: taxonomySkill.category as SkillCategory,
            hoursLearned: newHours,
            proficiency,
            status,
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
    const activeSkills = await prisma.skillLog.findMany({
        where: {
            userId,
            status: 'IN_PROGRESS'
        }
    })

    // Only include skills that exist in our defined taxonomy to prevent crashes
    const taxonomyNames = new Set(SKILL_TAXONOMY.map(s => s.name.toLowerCase()))
    const taxonomyIds = new Set(SKILL_TAXONOMY.map(s => s.id.toLowerCase()))

    // Get streak (mocked for now, in a real app we'd check workLogs/skillLogs dates)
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
        streakCount: recentLogs.length > 0 ? 3 : 0 // Mocked streak
    }
}
