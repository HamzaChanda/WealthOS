import { prisma } from '@/lib/prisma'
import { DashboardClient } from './DashboardClient'
import Link from 'next/link'
import {
    calculateSafeToSpend,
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
import { getTaxonomyForRole, SkillNodeData } from '@/lib/constants/skill-taxonomy'
import { getPrimaryUser } from '@/actions/user.actions'
import { getDashboardIntelligenceBatch } from '@/actions/dashboard.actions'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
    const { user } = await getPrimaryUser()

    if (!user) {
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

    // ═══════════════════════════════════════════════════════════════════════
    // CORE DATA (Instant Load)
    // ═══════════════════════════════════════════════════════════════════════
    const [
        safeToSpendData,
        wishlist,
        skills,
        healthAlerts,
        budgetAlerts,
        workLogs
    ] = await Promise.all([
        calculateSafeToSpend(user.id),
        prisma.wishlistItem.findMany({
            where: { userId: user.id, isPurchased: false },
            orderBy: [{ priority: 'asc' }, { createdAt: 'asc' }]
        }),
        prisma.skillLog.findMany({
            where: { userId: user.id },
            orderBy: { lastUpdated: 'desc' }
        }),
        getFinancialHealthAlerts(user.id),
        getBudgetAlerts(user.id),
        prisma.workLog.findMany({
            where: { userId: user.id },
            orderBy: { date: 'desc' },
            take: 30
        })
    ])

    // ═══════════════════════════════════════════════════════════════════════
    // DEFERRED DATA (Streaming Intelligence Batch)
    // ═══════════════════════════════════════════════════════════════════════
    const deferredData = getDashboardIntelligenceBatch(user.id)

    // Core logic calculations
    const taxonomy = getTaxonomyForRole(user.careerLevel)
    const STATUS_MULTIPLIERS: Record<string, number> = {
        'NOT_STARTED': 0, 'IN_PROGRESS': 0.3, 'COMPLETED': 0.8, 'MASTERED': 1.0
    }

    let projectedIncrease = 0
    skills.forEach((userSkill: any) => {
        const node = taxonomy.find((n: SkillNodeData) =>
            n.name.toLowerCase() === userSkill.skillName.toLowerCase() ||
            n.id.toLowerCase() === userSkill.skillName.toLowerCase()
        )
        if (node) {
            const statusMult = STATUS_MULTIPLIERS[userSkill.status] || 0
            projectedIncrease += node.salaryUplift * statusMult
        }
    })

    const productivityChartData = workLogs.map((w: any) => ({
        date: w.date,
        level: w.leaveType ? 0 : Math.min(4, Math.floor(w.productivityScore / 2))
    }))

    const dailyNetSavings = safeToSpendData.safeToSpend / (safeToSpendData.daysRemaining || 15)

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
            deferredData={deferredData as any}
        />
    )
}
