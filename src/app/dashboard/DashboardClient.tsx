'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { FinancialHealthCard } from '@/components/dashboard/FinancialHealthCard'
import { AISuggestionCard } from '@/components/dashboard/AISuggestionCard'
import { OpportunityCostAlert } from '@/components/dashboard/OpportunityCostAlert'
import { WishlistCountdown } from '@/components/dashboard/WishlistCountdown'
import { CareerVelocityCard } from '@/components/dashboard/CareerVelocityCard'
import { BudgetAlerts } from '@/components/dashboard/BudgetAlerts'
import { SubscriptionLeakageCard } from '@/components/dashboard/SubscriptionLeakageCard'
import { TaxShieldCard } from '@/components/dashboard/TaxShieldCard'
import { ArbitrageCard } from '@/components/dashboard/ArbitrageCard'
import { MarketBenchmarkCard } from '@/components/dashboard/MarketBenchmarkCard'
import { NetWorthWaterfallCard } from '@/components/dashboard/NetWorthWaterfallCard'
import { BurnoutCorrelationCard } from '@/components/dashboard/BurnoutCorrelationCard'
import { GrowthPulseWidget } from '@/components/dashboard/GrowthPulseWidget'
import { QuestLog } from '@/components/dashboard/QuestLog'
import { CSVImporter } from '@/components/dashboard/CSVImporter'
import { AssetArmory } from '@/components/dashboard/AssetArmory'
import { AssetAllocationChart } from '@/components/dashboard/AssetAllocationChart'
import { DecisionHub } from '@/components/dashboard/DecisionHub'
import { RunwayMeter } from '@/components/dashboard/RunwayMeter'
import { WhatIfSandbox } from '@/components/dashboard/WhatIfSandbox'
import { Database, ChevronDown, Flame, Target, Shield, Settings2, Sparkles, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SafeToSpendResult, SkillValueProjection, WorkStats, CorrelationData } from '@/types'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { WeeklyBrief } from '@/actions/coaching.actions'
import { MarketPulse } from '@/actions/market.actions'
import { TaxOptimizationPlan } from '@/actions/tax-optimizer.actions'
import { GoalVelocity } from '@/actions/goal-velocity.actions'
import { SpendingAIAnalysis } from '@/actions/spending-ai.actions'
import { CommandBrief } from '@/components/dashboard/CommandBrief'
import { MarketPulsar } from '@/components/dashboard/MarketPulsar'
import { TaxShieldAuditor } from '@/components/dashboard/TaxShieldAuditor'
import { GoalVelocityTracker } from '@/components/dashboard/GoalVelocityTracker'
import { SpendingPatternAI } from '@/components/dashboard/SpendingPatternAI'
import { RecurringExpense, WeeklyDigest } from '@/actions/statement-parser.actions'
import RecurringExpenses from '@/components/dashboard/RecurringExpenses'
import StatementUpload from '@/components/dashboard/StatementUpload'
import WeeklyDigestCard from '@/components/dashboard/WeeklyDigestCard'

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
    deferredData: Promise<{
        correlationData: CorrelationData[]
        simulationData: any
        subscriptionReport: any
        taxReport: any
        gapAnalytics: any
        arbitrageAnalytics: any
        benchmarkReport: any
        portfolioData: any
        roadmapData: any
        wealthProjection: any
        questData: any
        userAssets: any[]
        runwayData: any
        briefData: WeeklyBrief
        marketPulse: MarketPulse
        taxOptimization: TaxOptimizationPlan
        goalVelocity: GoalVelocity[]
        spendingAI: SpendingAIAnalysis
        recurringExpenses: RecurringExpense[]
        weeklyDigest: WeeklyDigest
    }>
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
        userId,
        deferredData
    } = props

    // Resolve deferred data using use()
    const {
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
    } = React.use(deferredData)

    const [isImporterOpen, setIsImporterOpen] = useState(false)
    const [isIntelExpanded, setIsIntelExpanded] = useState(false)
    const [isMounted, setIsMounted] = useState(false)

    const isProfileIncomplete = monthlySalary === 0 || currentCTC === 0 || wishlistItems.length === 0 || skillsInProgress === 0

    // Determine specific missing vector
    const missingVector =
        (monthlySalary === 0 || currentCTC === 0) ? 'FINANCIAL' :
            (wishlistItems.length === 0) ? 'GROWTH' :
                (skillsInProgress === 0) ? 'SKILLS' : 'IDENTITY'

    React.useEffect(() => {
        setIsMounted(true)
    }, [])

    const daysRemaining = gapAnalytics?.daysUntilNextCredit || 15

    const safeToSpendData: SafeToSpendResult = {
        monthlySalary,
        sideSavingsGoal: savingsGoal,
        fixedExpenses: gapAnalytics?.essentialExpenses || 0,
        safeToSpend,
        dailyBudget: safeToSpend,
        daysRemaining,
        spentThisMonth,
        remainingBudget,
        budgetUsedPercentage: (spentThisMonth / monthlySalary) * 100
    }

    const skillProjection: SkillValueProjection = {
        currentMarketValue: currentCTC,
        projectedMarketValue: projectedCTC,
        percentageIncrease: ((projectedCTC - currentCTC) / currentCTC) * 100,
        timeToGoalWithRaise: 0,
        timeToGoalWithoutRaise: 0,
        daysSaved: simulationData?.daysSaved || 0,
        recommendations: []
    }

    const workStats: WorkStats = {
        avgProductivityScore: productivityData.length > 0
            ? productivityData.reduce((acc: number, curr: any) => acc + (curr.level * 2), 0) / productivityData.length
            : 0,
        attendancePercentage: 100,
        daysWorkedThisMonth: productivityData.length,
        totalDaysThisMonth: 22,
        leavesTaken: 0
    }

    const topGoal = wishlistItems[0]

    return (
        <div className="space-y-8 pb-10 p-2 md:p-6 lg:ml-16">
            {/* Smart Coaching Alert (Contextual) */}
            {spentThisMonth > (monthlySalary * 0.1) && wishlistItems.length > 0 && (
                <OpportunityCostAlert
                    expenseAmount={spentThisMonth}
                    averageDailySavings={dailyNetSavings}
                    targetItem={wishlistItems[0]}
                    className="animate-in fade-in slide-in-from-top-4 duration-700"
                />
            )}

            {/* ═══════════════════════════════════════════════════════════════════════ */}
            {/* NEURAL COMMAND BRIEF (Agentic Coaching) */}
            {/* ═══════════════════════════════════════════════════════════════════════ */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <CommandBrief brief={briefData} />

                    <div className="premium-glass p-6 rounded-[2rem] border border-white/5">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Financial Velocity</h3>
                                <p className="text-xl font-bold text-white tracking-tight">Active Momentum</p>
                            </div>
                            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        </div>
                        <div className="h-[200px] w-full overflow-hidden">
                            {isMounted ? (
                                <ResponsiveContainer width="100%" height="100%" minWidth={0} aspect={2.5}>
                                    <AreaChart data={correlationData.slice(-7)}>
                                        <defs>
                                            <linearGradient id="velocityGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <Area
                                            type="monotone"
                                            dataKey="savings"
                                            stroke="#6366f1"
                                            strokeWidth={3}
                                            fill="url(#velocityGradient)"
                                            isAnimationActive={false}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="w-full h-full bg-white/5 animate-pulse rounded-[1.5rem]" />
                            )}
                        </div>
                    </div>
                </div>
                <div>
                    <WeeklyDigestCard digest={weeklyDigest} />
                </div>
            </div>

            {/* ═══════════════════════════════════════════════════════════════════════ */}
            {/* INCOMPLETE PROFILE BANNER */}
            {/* ═══════════════════════════════════════════════════════════════════════ */}
            <AnimatePresence>
                {isProfileIncomplete && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="mb-8"
                    >
                        <div className="relative group">
                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-indigo-500/10 blur-xl rounded-[2rem] opacity-50 transition-opacity group-hover:opacity-100" />
                            <div className="relative premium-glass p-6 rounded-[2rem] border border-emerald-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="flex items-center gap-5">
                                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                                        <Sparkles className="w-7 h-7 text-emerald-400" />
                                    </div>
                                    <div className="space-y-1 text-center md:text-left">
                                        <h3 className="text-xl font-black text-white tracking-tight">
                                            {missingVector === 'FINANCIAL' ? 'Calibrate Financial Engine' :
                                                missingVector === 'GROWTH' ? 'Define Growth Targets' :
                                                    missingVector === 'SKILLS' ? 'Initialize Skill Matrix' : 'Refine Neural Identity'}
                                        </h3>
                                        <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest text-balance">
                                            {props.userName}, your OS requires **{missingVector.toLowerCase()} synchronization** to unlock high-fidelity wealth projections.
                                        </p>
                                    </div>
                                </div>
                                <Link href="/dashboard/setup">
                                    <Button className="btn-premium px-8 py-6 rounded-2xl flex items-center gap-3 group/btn">
                                        <span className="text-sm font-black uppercase tracking-widest leading-none">Complete Profile Setup</span>
                                        <Sparkles className="w-5 h-5 transition-transform group-hover/btn:scale-125" />
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ═══════════════════════════════════════════════════════════════════════ */}
            {/* ZONE 1: COMMAND BAR (Hero Status) */}
            {/* ═══════════════════════════════════════════════════════════════════════ */}
            <div className="premium-glass rounded-[2rem] border border-white/5 p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    {/* Title */}
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tighter">
                            Command <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">Center</span>
                        </h1>
                        <p className="text-zinc-600 mt-1 font-bold uppercase text-[9px] tracking-[0.3em]">
                            {userName} • Asset Acceleration Engine
                        </p>
                    </div>

                    {/* Status Pills */}
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                            <Shield className="w-4 h-4 text-emerald-400" />
                            <div>
                                <p className="text-[8px] font-black text-emerald-500/60 uppercase">Daily Safe</p>
                                <p className="text-sm font-black text-emerald-400">₹{safeToSpend.toLocaleString()}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                            <Flame className="w-4 h-4 text-indigo-400" />
                            <div>
                                <p className="text-[8px] font-black text-indigo-500/60 uppercase">Runway</p>
                                <p className="text-sm font-black text-indigo-400">{runwayData?.runwayMonths || 0} mo</p>
                            </div>
                        </div>
                        {topGoal && (
                            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                <Target className="w-4 h-4 text-amber-400" />
                                <div>
                                    <p className="text-[8px] font-black text-amber-500/60 uppercase">{topGoal.itemName}</p>
                                    <p className="text-sm font-black text-amber-400">{topGoal.estimatedDays || '?'} days</p>
                                </div>
                            </div>
                        )}
                        <Button
                            onClick={() => setIsImporterOpen(true)}
                            className="bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl px-4 h-10 flex items-center gap-2"
                        >
                            <Database className="w-4 h-4 text-zinc-400" />
                            <span className="text-xs font-bold">Import</span>
                        </Button>
                    </div>
                </div>
            </div>

            {/* ═══════════════════════════════════════════════════════════════════════ */}
            {/* ZONE 2: ACTION GRID (Primary Interactions) */}
            {/* ═══════════════════════════════════════════════════════════════════════ */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column: Financial Status */}
                <div className="space-y-6">
                    <RunwayMeter data={runwayData} />
                    <FinancialHealthCard
                        data={safeToSpendData}
                        luxuryPercentage={gapAnalytics?.luxuryRatio || 0}
                        savingsProgress={(spentThisMonth / monthlySalary) * 100}
                    />
                    <CareerVelocityCard
                        projection={skillProjection}
                        workStats={workStats}
                        skillsInProgress={skillsInProgress}
                        skillsCompleted={skillsCompleted}
                    />
                    <MarketPulsar data={marketPulse} />
                    <SpendingPatternAI data={spendingAI} />
                </div>

                {/* Right Column: Actions & Goals */}
                <div className="space-y-6">
                    <AISuggestionCard suggestion={simulationData?.aiInsight} />
                    <DecisionHub userId={userId} />
                    <QuestLog
                        userId={userId}
                        activeSkills={questData.activeSkills}
                        streakCount={questData.streakCount}
                    />
                    <WishlistCountdown
                        items={wishlistItems}
                        dailyNetSavings={dailyNetSavings}
                    />
                    <GoalVelocityTracker goals={goalVelocity} />
                    <TaxShieldAuditor data={taxOptimization} />
                    <RecurringExpenses expenses={recurringExpenses} />
                    <div className="p-6 rounded-3xl premium-glass border border-white/5">
                        <StatementUpload userId={userId} />
                    </div>
                </div>
            </div>

            {/* ═══════════════════════════════════════════════════════════════════════ */}
            {/* ZONE 3: INTELLIGENCE MATRIX (Collapsible Analytics) */}
            {/* ═══════════════════════════════════════════════════════════════════════ */}
            <div className="space-y-4">
                <button
                    onClick={() => setIsIntelExpanded(!isIntelExpanded)}
                    className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all group"
                >
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600">
                        {isIntelExpanded ? 'Hide' : 'Show'} Intelligence Matrix
                    </span>
                    <ChevronDown className={cn(
                        "w-4 h-4 text-zinc-600 transition-transform duration-300",
                        isIntelExpanded && "rotate-180"
                    )} />
                </button>

                <AnimatePresence>
                    {isIntelExpanded && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-6 overflow-hidden"
                        >
                            {/* Growth & Assets */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <GrowthPulseWidget data={roadmapData} />
                                <div className="space-y-6">
                                    <AssetArmory userId={userId} initialAssets={userAssets} />
                                    <div className="premium-glass p-6 rounded-[2rem] border border-white/5">
                                        <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-4">Allocation Matrix</h3>
                                        <AssetAllocationChart assets={userAssets} />
                                    </div>
                                </div>
                            </div>

                            {/* Alerts & Optimization */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <BudgetAlerts alerts={budgetAlerts} />
                                <SubscriptionLeakageCard report={subscriptionReport} />
                                <TaxShieldCard report={taxReport} />
                            </div>

                            {/* Analytics & Simulation */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <BurnoutCorrelationCard data={correlationData} />
                                <WhatIfSandbox
                                    userId={userId}
                                    onSimulationChange={(params) => console.log('Sim Change:', params)}
                                />
                            </div>

                            {/* Market Standing */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <MarketBenchmarkCard benchmark={benchmarkReport} />
                                <div className="lg:col-span-2">
                                    <ArbitrageCard analytics={arbitrageAnalytics} />
                                </div>
                            </div>

                            {/* Net Worth Projection */}
                            <div className="premium-glass p-8 rounded-[2.5rem] border border-white/5">
                                <NetWorthWaterfallCard portfolio={portfolioData} />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <CSVImporter
                userId={userId}
                isOpen={isImporterOpen}
                onClose={() => setIsImporterOpen(false)}
            />
        </div>
    )
}
