'use client'

import React from 'react'
import { FinancialHealthCard } from '@/components/dashboard/FinancialHealthCard'
import { AISuggestionCard } from '@/components/dashboard/AISuggestionCard'
import { WishlistCountdown } from '@/components/dashboard/WishlistCountdown'
import { CareerVelocityCard } from '@/components/dashboard/CareerVelocityCard'
import { MonthlySavingsBudgetAlert } from '@/components/dashboard/MonthlySavingsBudgetAlert'
import { BudgetAlerts } from '@/components/dashboard/BudgetAlerts'
import { SubscriptionLeakageCard } from '@/components/dashboard/SubscriptionLeakageCard'
import { TaxShieldCard } from '@/components/dashboard/TaxShieldCard'
import { ArbitrageCard } from '@/components/dashboard/ArbitrageCard'
import { MarketBenchmarkCard } from '@/components/dashboard/MarketBenchmarkCard'
import { NetWorthWaterfallCard } from '@/components/dashboard/NetWorthWaterfallCard'
import { BurnoutCorrelationCard } from '@/components/dashboard/BurnoutCorrelationCard'
import { SkillImpactCard } from '@/components/dashboard/SkillImpactCard'
import { SafeToSpendResult, SkillValueProjection, WorkStats, CorrelationData } from '@/types'

interface DashboardClientProps {
    userId: string
    userName: string
    safeToSpend: number
    remainingBudget: number
    spentThisMonth: number
    monthlySalary: number
    savingsGoal: number
    currentCTC: number
    projectedCTC: number
    skillsInProgress: number
    skillsCompleted: number
    topSkills: { name: string; proficiency: number }[]
    wishlistItems: any[]
    productivityData: any[]
    dailyNetSavings: number
    healthAlerts: any
    budgetAlerts: any
    correlationData: CorrelationData[]
    simulationData: any
    subscriptionReport: any
    taxReport: any
    gapAnalytics: any
    arbitrage: any
    benchmark: any
    portfolio: any
}

export function DashboardClient(props: DashboardClientProps) {
    const {
        userName,
        safeToSpend,
        remainingBudget,
        spentThisMonth,
        monthlySalary,
        savingsGoal,
        currentCTC,
        projectedCTC,
        skillsInProgress,
        skillsCompleted,
        wishlistItems,
        productivityData,
        dailyNetSavings,
        budgetAlerts,
        subscriptionReport,
        taxReport,
        arbitrage,
        benchmark,
        portfolio,
        correlationData,
        simulationData
    } = props

    // Construct SafeToSpendResult for FinancialHealthCard
    const safeToSpendData: SafeToSpendResult = {
        monthlySalary,
        sideSavingsGoal: savingsGoal,
        fixedExpenses: monthlySalary - safeToSpend - savingsGoal, // Estimation
        safeToSpend,
        dailyBudget: safeToSpend, // In page.tsx safeToSpend is passed as dailyBudget
        daysRemaining: 15, // Estimation
        spentThisMonth,
        remainingBudget,
        budgetUsedPercentage: (spentThisMonth / monthlySalary) * 100
    }

    // Construct SkillValueProjection for CareerVelocityCard
    const skillProjection: SkillValueProjection = {
        currentMarketValue: currentCTC,
        projectedMarketValue: projectedCTC,
        percentageIncrease: ((projectedCTC - currentCTC) / currentCTC) * 100,
        timeToGoalWithRaise: 0,
        timeToGoalWithoutRaise: 0,
        daysSaved: simulationData?.daysSaved || 0,
        recommendations: []
    }

    // Construct WorkStats for CareerVelocityCard
    const workStats: WorkStats = {
        avgProductivityScore: productivityData.length > 0
            ? productivityData.reduce((acc, curr) => acc + (curr.level * 2), 0) / productivityData.length
            : 0,
        attendancePercentage: 100,
        daysWorkedThisMonth: productivityData.length,
        totalDaysThisMonth: 22,
        leavesTaken: 0
    }

    return (
        <div className="main-with-sidebar space-y-8 pb-12">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">
                        Welcome back, <span className="text-indigo-400">{userName}</span>
                    </h1>
                    <p className="text-slate-400 mt-1 font-medium">
                        Here&apos;s your wealth and career acceleration overview.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="px-4 py-2 rounded-xl premium-glass border-white/10 flex flex-col items-end">
                        <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Safe to Spend Today</span>
                        <span className="text-xl font-bold text-emerald-400">₹{safeToSpend.toLocaleString()}</span>
                    </div>
                </div>
            </div>

            {/* Top Grid: Core Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <FinancialHealthCard
                        data={safeToSpendData}
                        luxuryPercentage={10} // Estimation
                        savingsProgress={85} // Estimation
                    />
                </div>
                <div>
                    <AISuggestionCard />
                </div>
            </div>

            {/* Middle Grid: Growth and Goals */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <CareerVelocityCard
                    projection={skillProjection}
                    workStats={workStats}
                    skillsInProgress={skillsInProgress}
                    skillsCompleted={skillsCompleted}
                />

                <div className="space-y-6">
                    <WishlistCountdown
                        items={wishlistItems}
                        dailyNetSavings={dailyNetSavings}
                    />
                    <MonthlySavingsBudgetAlert
                        monthlyCapacity={monthlySalary * 0.2} // Estimation: 20% for wishlist
                        usedThisMonth={spentThisMonth}
                        remaining={remainingBudget}
                        percentageUsed={(spentThisMonth / (monthlySalary * 0.2)) * 100}
                        status={spentThisMonth > monthlySalary * 0.2 ? 'critical' : 'safe'}
                        wishlistImpact={{ affectedItems: 1, averageDelay: 5 }}
                    />
                </div>
            </div>

            {/* Specialized Insights Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <BudgetAlerts alerts={budgetAlerts} />
                <SubscriptionLeakageCard report={subscriptionReport} />
                <TaxShieldCard report={taxReport} />
                <BurnoutCorrelationCard data={correlationData} />
                <SkillImpactCard data={simulationData} />
            </div>

            {/* Advanced Analytics Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ArbitrageCard analytics={arbitrage} />
                <MarketBenchmarkCard benchmark={benchmark} />
            </div>

            <div className="grid grid-cols-1 gap-6">
                <NetWorthWaterfallCard portfolio={portfolio} />
            </div>
        </div>
    )
}
