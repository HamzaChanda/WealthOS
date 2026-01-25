import React, { useState, useEffect } from 'react'
import { Rocket, TrendingUp, Target, Award, Zap } from 'lucide-react'
import { formatCurrency, cn } from '@/lib/utils'
import { SkillValueProjection, WorkStats } from '@/types'
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'

interface SkillLog {
    skillName: string
    category: string
    proficiency: number
    status: string
}

interface CareerVelocityCardProps {
    projection: SkillValueProjection
    workStats: WorkStats
    skillsInProgress: number
    skillsCompleted: number
    skills?: SkillLog[]
    annualCTC?: number
    careerMonths?: number // Months since career start
}

// Specialized skills that provide higher ROI (5-8% per level)
const HIGH_VALUE_SKILLS = [
    'System Design',
    'Pyngl',
    'Architecture',
    'Cloud Infrastructure',
    'Machine Learning',
    'Kubernetes',
    'Microservices'
]

// Calculate projected income trend based on skill velocity
function generateIncomeTrend(
    currentCTC: number,
    skills: SkillLog[],
    months: number = 12
): { month: string; income: number }[] {
    const trend: { month: string; income: number }[] = []
    let projectedIncome = currentCTC

    // Calculate monthly growth rate based on skills
    const baseGrowthRate = 0.005 // 0.5% per month base

    // Bonus for high-value skills
    const highValueSkillCount = skills.filter(s =>
        HIGH_VALUE_SKILLS.some(hv => s.skillName.toLowerCase().includes(hv.toLowerCase()))
    ).length
    const bonusGrowth = highValueSkillCount * 0.002 // +0.2% per high-value skill

    // Skills in progress add potential
    const inProgressBonus = skills.filter(s => s.status === 'IN_PROGRESS').length * 0.001

    const monthlyGrowthRate = baseGrowthRate + bonusGrowth + inProgressBonus

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const currentMonth = new Date().getMonth()

    for (let i = 0; i < months; i++) {
        const monthIndex = (currentMonth + i) % 12
        trend.push({
            month: monthNames[monthIndex],
            income: Math.round(projectedIncome)
        })
        projectedIncome *= (1 + monthlyGrowthRate)
    }

    return trend
}

// Calculate market benchmark percentage
function calculateMarketBenchmark(skills: SkillLog[], careerMonths: number): number {
    if (careerMonths <= 0) return 0

    // Average skills expected at each career stage
    const expectedSkillsPerMonth = 0.5 // Expect 1 skill mastered every 2 months
    const expectedSkills = careerMonths * expectedSkillsPerMonth

    const masteredOrCompleted = skills.filter(
        s => s.status === 'MASTERED' || s.status === 'COMPLETED'
    ).length

    // High-value skills count 2x
    const highValueMastered = skills.filter(s =>
        (s.status === 'MASTERED' || s.status === 'COMPLETED') &&
        HIGH_VALUE_SKILLS.some(hv => s.skillName.toLowerCase().includes(hv.toLowerCase()))
    ).length

    const effectiveSkills = masteredOrCompleted + highValueMastered

    if (expectedSkills <= 0) return 0
    const benchmark = ((effectiveSkills - expectedSkills) / expectedSkills) * 100

    return Math.round(benchmark)
}

export function CareerVelocityCard({
    projection,
    workStats,
    skillsInProgress,
    skillsCompleted,
    skills = [],
    annualCTC = 0,
    careerMonths = 4
}: CareerVelocityCardProps) {
    const [isMounted, setIsMounted] = useState(false)

    useEffect(() => {
        setIsMounted(true)
    }, [])

    const getVelocityStatus = () => {
        if (projection.percentageIncrease > 10 || skillsCompleted > 2) return { color: 'success', label: 'Accelerating' }
        if (projection.percentageIncrease > 0 || skillsInProgress > 0) return { color: 'warning', label: 'Steady' }
        return { color: 'danger', label: 'Stagnant' }
    }

    const status = getVelocityStatus()
    const incomeTrend = generateIncomeTrend(annualCTC || projection.currentMarketValue, skills, 12)
    const marketBenchmark = calculateMarketBenchmark(skills, careerMonths)

    // Calculate skill-specific ROI
    const highValueSkillsOwned = skills.filter(s =>
        HIGH_VALUE_SKILLS.some(hv => s.skillName.toLowerCase().includes(hv.toLowerCase()))
    )
    const estimatedROI = highValueSkillsOwned.reduce((acc, skill) => {
        const levelMultiplier = skill.proficiency / 10
        return acc + (0.065 * levelMultiplier) // 6.5% average per skill
    }, 0) * 100

    return (
        <div className="glass-card p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 flex items-center justify-center">
                        <Rocket className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-lg font-semibold">Career Velocity</h2>
                </div>
                <span className={`badge badge-${status.color}`}>{status.label}</span>
            </div>

            {/* Market Benchmark Badge */}
            {marketBenchmark !== 0 && (
                <div className={cn(
                    "mb-6 p-3 rounded-xl border",
                    "bg-gradient-to-r backdrop-blur-sm",
                    marketBenchmark > 0
                        ? "from-emerald-500/10 to-cyan-500/10 border-emerald-500/20"
                        : "from-amber-500/10 to-orange-500/10 border-amber-500/20"
                )}>
                    <div className="flex items-center gap-2">
                        <Award className={cn(
                            "w-4 h-4",
                            marketBenchmark > 0 ? "text-emerald-400" : "text-amber-400"
                        )} />
                        <span className="text-sm font-medium text-white/90">
                            Your skill set is {' '}
                            <span className={cn(
                                "font-bold",
                                marketBenchmark > 0 ? "text-emerald-400" : "text-amber-400"
                            )}>
                                {Math.abs(marketBenchmark)}% {marketBenchmark > 0 ? 'above' : 'below'}
                            </span>
                            {' '}market average for a {careerMonths}-month SE
                        </span>
                    </div>
                </div>
            )}

            {/* Market Value */}
            <div className="mb-6">
                <p className="text-sm text-[var(--text-secondary)] mb-1">Market Value</p>
                <div className="flex items-baseline gap-2">
                    <p className="stat-value">{formatCurrency(projection.currentMarketValue)}</p>
                    <span className="text-[var(--accent-success)] text-lg font-semibold flex items-center gap-1">
                        <TrendingUp className="w-4 h-4" />
                        {formatCurrency(projection.projectedMarketValue)}
                    </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                    +{projection.percentageIncrease.toFixed(1)}% potential increase
                </p>
            </div>

            {/* Projected Income Trend Chart */}
            <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-medium text-[var(--text-secondary)]">Projected Annual Income</p>
                    {estimatedROI > 0 && (
                        <span className="text-xs text-emerald-400 flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            +{estimatedROI.toFixed(1)}% from specialized skills
                        </span>
                    )}
                </div>
                <div className="h-[200px] w-full overflow-hidden">
                    {isMounted ? (
                        <ResponsiveContainer width="100%" height="100%" minWidth={0} aspect={2}>
                            <AreaChart data={incomeTrend}>
                                <defs>
                                    <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
                                />
                                <YAxis
                                    hide
                                    domain={['dataMin - 50000', 'dataMax + 50000']}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(0,0,0,0.8)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '8px',
                                        fontSize: '12px'
                                    }}
                                    formatter={(value: any) => [formatCurrency(Number(value)), 'Projected']}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="income"
                                    stroke="#06b6d4"
                                    strokeWidth={2}
                                    fill="url(#incomeGradient)"
                                    isAnimationActive={false}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="w-full h-full bg-white/5 animate-pulse rounded-xl" />
                    )}
                </div>
            </div>

            {/* Progress Bars */}
            <div className="space-y-4">
                <div>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="text-[var(--text-secondary)]">Skills Progress</span>
                        <span>{skillsCompleted}/{skillsCompleted + skillsInProgress}</span>
                    </div>
                    <div className="progress-bar">
                        <div
                            className="progress-fill success"
                            style={{ width: `${skillsCompleted + skillsInProgress > 0 ? (skillsCompleted / (skillsCompleted + skillsInProgress)) * 100 : 0}%` }}
                        />
                    </div>
                </div>

                <div>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="text-[var(--text-secondary)]">Productivity</span>
                        <span>{workStats.avgProductivityScore}/10</span>
                    </div>
                    <div className="progress-bar">
                        <div
                            className="progress-fill primary"
                            style={{ width: `${workStats.avgProductivityScore * 10}%` }}
                        />
                    </div>
                </div>

                <div>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="text-[var(--text-secondary)]">Attendance</span>
                        <span>{workStats.attendancePercentage}%</span>
                    </div>
                    <div className="progress-bar">
                        <div
                            className={`progress-fill ${workStats.attendancePercentage > 90 ? 'success' : workStats.attendancePercentage > 75 ? 'warning' : 'danger'}`}
                            style={{ width: `${workStats.attendancePercentage}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Goal Acceleration */}
            {projection.daysSaved > 0 && (
                <div className="mt-6 pt-4 border-t border-[var(--border-color)]">
                    <div className="flex items-center gap-2 text-sm text-[var(--accent-success)]">
                        <Target className="w-4 h-4" />
                        <span>Complete skills to reach goals {projection.daysSaved} days faster!</span>
                    </div>
                </div>
            )}
        </div>
    )
}
