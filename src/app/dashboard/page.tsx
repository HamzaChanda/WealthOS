import { prisma } from '@/lib/prisma'
import { DashboardClient } from './DashboardClient'
import Link from 'next/link'
import {
    calculateSafeToSpend,
    getSpendingBreakdown,
    checkAndApplyAutoCredit,
    getFinancialHealthAlerts
} from '@/actions/financial.actions'
import { getBudgetAlerts } from '@/actions/budget.actions'
import { getBurnoutCorrelationData } from '@/actions/analytics.actions'
import { getSkillImpactSimulation } from '@/actions/simulator.actions'
import { getSubscriptionLeakageReport } from '@/actions/subscription.actions'
import { getTaxShieldReport } from '@/actions/tax.actions'
import { getGapModeAnalytics } from '@/actions/gap.actions'
import { getArbitrageAnalytics } from '@/actions/arbitrage.actions'
import { generateBenchmarkReport } from '@/actions/benchmarking.actions'
import { getPortfolioSummary } from '@/actions/portfolio.actions'
import { getCareerRoadmap } from '@/actions/roadmap.actions'
import { getWealthProjection } from '@/actions/projection.actions'
import { getQuestData } from '@/actions/skills.actions'
import { getRunwayData } from '@/actions/runway.actions'
import { generateWeeklyBrief } from '@/actions/coaching.actions'
import { getMarketPulse } from '@/actions/market.actions'
import { getTaxOptimizationPlan } from '@/actions/tax-optimizer.actions'
import { getGoalVelocityData } from '@/actions/goal-velocity.actions'
import { analyzeSpendingPatterns } from '@/actions/spending-ai.actions'
import { detectRecurringExpenses, generateWeeklyDigest } from '@/actions/statement-parser.actions'
import { getStartOfMonth, getEndOfMonth, getRemainingDaysInMonth } from '@/lib/utils'

// ... types ...

export default async function DashboardPage() {
    const user = await prisma.user.findFirst({
        orderBy: { createdAt: 'desc' }
    })

    if (!user) {
        // ... same return ...
        return (
            <div className="main-with-sidebar flex flex-col items-center justify-center min-h-[60vh] text-center">
                <div className="p-6 rounded-3xl premium-glass border-indigo-500/20 max-w-md">
                    <h1 className="text-2xl font-bold text-white mb-4">Welcome to Wealth OS</h1>
                    <p className="text-slate-400 mb-8 font-medium">No profile found. Please set up your account to start tracking your financial and career growth.</p>
                    <Link href="/dashboard/setup">
                        <button className="btn-premium px-8 py-3 rounded-xl">Set Up Profile</button>
                    </Link>
                </div>
            </div>
        )
    }

    // Apply auto-credit if due
    await checkAndApplyAutoCredit(user.id)



    const [
        safeToSpendData,
        spendingBreakdown,
        wishlist,
        workLogs,
        healthAlerts,
        skills,
        budgetAlerts,
        correlationData,
        simulationData,
        subscriptionReport,
        taxReport,
        gapAnalytics,
        arbitrageAnalytics,
        benchmarkReport,
        portfolioData,
        roadmapData,
        wealthProjection,
        questData,
        userAssets,
        runwayData,
        briefData,
        marketPulse,
        taxOptimization,
        goalVelocity,
        spendingAI,
        recurringExpenses,
        weeklyDigest
    ] = await Promise.all([
        calculateSafeToSpend(user.id),
        getSpendingBreakdown(user.id),
        prisma.wishlistItem.findMany({
            where: { userId: user.id, isPurchased: false },
            orderBy: [{ priority: 'asc' }, { createdAt: 'asc' }]
        }),
        prisma.workLog.findMany({
            where: { userId: user.id },
            orderBy: { date: 'desc' },
            take: 30
        }),
        getFinancialHealthAlerts(user.id),
        prisma.skillLog.findMany({
            where: { userId: user.id },
            orderBy: { lastUpdated: 'desc' }
        }),
        getBudgetAlerts(user.id),
        getBurnoutCorrelationData(user.id),
        getSkillImpactSimulation(user.id),
        getSubscriptionLeakageReport(user.id),
        getTaxShieldReport(user.id),
        getGapModeAnalytics(user.id),
        getArbitrageAnalytics(user.id),
        generateBenchmarkReport(user.id),
        getPortfolioSummary(user.id),
        getCareerRoadmap(user.id),
        getWealthProjection(user.id),
        getQuestData(user.id),
        prisma.asset.findMany({ where: { userId: user.id } }),
        getRunwayData(user.id),
        generateWeeklyBrief(user.id),
        getMarketPulse(user.id),
        getTaxOptimizationPlan(user.id),
        getGoalVelocityData(user.id),
        analyzeSpendingPatterns(user.id),
        detectRecurringExpenses(user.id),
        generateWeeklyDigest(user.id)
    ])

    // Velocity calculation for wishlist
    // Net Daily Savings = (Net Monthly Income - Essential Expenses - Savings Goal) / DaysInMonth
    // We use data from calculateSafeToSpend which handles dynamic cycle


    // Skill projection
    const SKILL_MULTIPLIERS: Record<string, number> = {
        AI_ML: 0.20, BACKEND: 0.15, FRONTEND: 0.12, DEVOPS: 0.15,
        DATABASE: 0.10, MOBILE: 0.12, MANAGEMENT: 0.18, SOFT_SKILLS: 0.08,
        DESIGN: 0.10, OTHER: 0.05
    }
    const STATUS_MULTIPLIERS: Record<string, number> = {
        NOT_STARTED: 0, IN_PROGRESS: 0.3, COMPLETED: 0.7, MASTERED: 1.0
    }

    let projectedIncrease = 0
    skills.forEach((skill: any) => {
        const catMult = SKILL_MULTIPLIERS[skill.category] || 0.05
        const statusMult = STATUS_MULTIPLIERS[skill.status] || 0
        projectedIncrease += user.annualCTC * catMult * statusMult
    })

    const productivityChartData = workLogs.map((w: any) => ({
        date: w.date,
        level: w.leaveType ? 0 : Math.min(4, Math.floor(w.productivityScore / 2))
    }))

    // Velocity calculation for wishlist
    // Net Daily Savings = (Net Monthly Income - Essential Expenses - Savings Goal) / DaysInMonth
    // We use data from calculateSafeToSpend which handles dynamic cycle
    const dailyNetSavings = safeToSpendData.safeToSpend / safeToSpendData.daysRemaining

    const wishlistData = wishlist.map((item: any) => ({
        id: item.id,
        itemName: item.itemName,
        price: item.price,
        daysRemaining: item.estimatedDays || 0,
        priority: item.priority,
        estimatedDate: item.estimatedDate
    }))

    return (
        <DashboardClient
            userId={user.id}
            userName={user.name || 'User'}
            safeToSpend={safeToSpendData.dailyBudget}
            remainingBudget={safeToSpendData.remainingBudget}
            spentThisMonth={safeToSpendData.spentThisMonth}
            monthlySalary={safeToSpendData.monthlySalary}
            savingsGoal={safeToSpendData.sideSavingsGoal}
            currentCTC={user.annualCTC}
            projectedCTC={user.annualCTC + projectedIncrease}
            skillsInProgress={skills.filter((s: any) => s.status === 'IN_PROGRESS').length}
            skillsCompleted={skills.filter((s: any) => s.status === 'COMPLETED' || s.status === 'MASTERED').length}
            topSkills={skills.slice(0, 5).map((s: any) => ({ name: s.skillName, proficiency: s.proficiency }))}
            wishlistItems={wishlistData}
            productivityData={productivityChartData}
            dailyNetSavings={dailyNetSavings}
            healthAlerts={healthAlerts}
            budgetAlerts={budgetAlerts}
            correlationData={correlationData}
            simulationData={simulationData}
            subscriptionReport={subscriptionReport}
            taxReport={taxReport}
            gapAnalytics={gapAnalytics}
            arbitrage={arbitrageAnalytics}
            benchmark={benchmarkReport}
            portfolio={portfolioData}
            roadmapData={roadmapData}
            wealthProjection={wealthProjection}
            questData={questData}
            initialAssets={userAssets as any}
            runwayData={runwayData}
            briefData={briefData}
            marketPulse={marketPulse}
            taxOptimization={taxOptimization}
            goalVelocity={goalVelocity}
            spendingAI={spendingAI}
            recurringExpenses={recurringExpenses}
            weeklyDigest={weeklyDigest}
        />
    )
}
