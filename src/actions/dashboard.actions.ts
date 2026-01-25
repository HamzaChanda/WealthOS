'use server'

import { prisma } from '@/lib/prisma'
import { getBurnoutCorrelationData } from './analytics.actions'
import { getSkillImpactSimulation } from './simulator.actions'
import { getSubscriptionLeakageReport } from './subscription.actions'
import { getTaxShieldReport } from './tax.actions'
import { getGapModeAnalytics } from './gap.actions'
import { getArbitrageAnalytics } from './arbitrage.actions'
import { generateBenchmarkReport } from './benchmarking.actions'
import { getPortfolioSummary } from './portfolio.actions'
import { getCareerRoadmap } from './roadmap.actions'
import { getWealthProjection } from './projection.actions'
import { getQuestData } from './skills.actions'
import { getRunwayData } from './runway.actions'
import { generateWeeklyBrief } from './coaching.actions'
import { getMarketPulse } from './market.actions'
import { getTaxOptimizationPlan } from './tax-optimizer.actions'
import { getGoalVelocityData } from './goal-velocity.actions'
import { analyzeSpendingPatterns } from './spending-ai.actions'
import { detectRecurringExpenses, generateWeeklyDigest } from './statement-parser.actions'

export async function getDashboardIntelligenceBatch(userId: string) {
    try {
        const [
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
            getBurnoutCorrelationData(userId),
            getSkillImpactSimulation(userId),
            getSubscriptionLeakageReport(userId),
            getTaxShieldReport(userId),
            getGapModeAnalytics(userId),
            getArbitrageAnalytics(userId),
            generateBenchmarkReport(userId),
            getPortfolioSummary(userId),
            getCareerRoadmap(userId),
            getWealthProjection(userId),
            getQuestData(userId),
            prisma.asset.findMany({ where: { userId } }),
            getRunwayData(userId),
            generateWeeklyBrief(userId),
            getMarketPulse(userId),
            getTaxOptimizationPlan(userId),
            getGoalVelocityData(userId),
            analyzeSpendingPatterns(userId),
            detectRecurringExpenses(userId),
            generateWeeklyDigest(userId)
        ])

        return {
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
        }
    } catch (error) {
        console.error('Error fetching intelligence batch:', error)
        throw new Error('Failed to fetch dashboard intelligence')
    }
}
