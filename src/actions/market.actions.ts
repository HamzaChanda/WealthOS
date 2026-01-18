'use server'

import { prisma } from '@/lib/prisma'

// Market benchmark data - India tech salaries by experience and role (in LPA)
// Source: Combined from Glassdoor, Levels.fyi, and industry surveys (2024-2025)
const MARKET_BENCHMARKS = {
    INDIA: {
        FRONTEND: {
            '0-2': { p25: 400000, p50: 600000, p75: 900000, p90: 1200000, p99: 2000000 },
            '2-5': { p25: 800000, p50: 1200000, p75: 1800000, p90: 2500000, p99: 4000000 },
            '5-8': { p25: 1500000, p50: 2200000, p75: 3500000, p90: 5000000, p99: 8000000 },
            '8+': { p25: 2500000, p50: 4000000, p75: 6000000, p90: 9000000, p99: 15000000 }
        },
        BACKEND: {
            '0-2': { p25: 500000, p50: 700000, p75: 1000000, p90: 1400000, p99: 2200000 },
            '2-5': { p25: 1000000, p50: 1500000, p75: 2200000, p90: 3000000, p99: 5000000 },
            '5-8': { p25: 1800000, p50: 2800000, p75: 4200000, p90: 6000000, p99: 10000000 },
            '8+': { p25: 3000000, p50: 5000000, p75: 7500000, p90: 11000000, p99: 18000000 }
        },
        FULLSTACK: {
            '0-2': { p25: 450000, p50: 650000, p75: 950000, p90: 1300000, p99: 2100000 },
            '2-5': { p25: 900000, p50: 1400000, p75: 2000000, p90: 2800000, p99: 4500000 },
            '5-8': { p25: 1700000, p50: 2500000, p75: 3800000, p90: 5500000, p99: 9000000 },
            '8+': { p25: 2800000, p50: 4500000, p75: 7000000, p90: 10000000, p99: 16000000 }
        },
        AI_ML: {
            '0-2': { p25: 600000, p50: 900000, p75: 1300000, p90: 1800000, p99: 3000000 },
            '2-5': { p25: 1200000, p50: 1800000, p75: 2800000, p90: 4000000, p99: 6500000 },
            '5-8': { p25: 2200000, p50: 3500000, p75: 5500000, p90: 8000000, p99: 12000000 },
            '8+': { p25: 4000000, p50: 6500000, p75: 10000000, p90: 15000000, p99: 25000000 }
        },
        DEVOPS: {
            '0-2': { p25: 500000, p50: 750000, p75: 1100000, p90: 1500000, p99: 2300000 },
            '2-5': { p25: 1100000, p50: 1600000, p75: 2400000, p90: 3200000, p99: 5200000 },
            '5-8': { p25: 1900000, p50: 3000000, p75: 4500000, p90: 6500000, p99: 10000000 },
            '8+': { p25: 3200000, p50: 5200000, p75: 8000000, p90: 12000000, p99: 18000000 }
        }
    }
}

const TIER_THRESHOLDS = {
    JUNIOR: { min: 0, max: 25, label: 'Junior', color: 'zinc' },
    MID: { min: 25, max: 50, label: 'Mid-Level', color: 'blue' },
    SENIOR: { min: 50, max: 75, label: 'Senior', color: 'indigo' },
    STAFF: { min: 75, max: 90, label: 'Staff', color: 'violet' },
    PRINCIPAL: { min: 90, max: 100, label: 'Principal', color: 'amber' }
}

const SKILL_ROI_BOOST: Record<string, number> = {
    'System Design': 15,
    'AI/ML': 20,
    'Distributed Systems': 18,
    'Cloud Architecture': 12,
    'Performance Optimization': 10,
    'Security': 12,
    'Leadership': 15,
    'TypeScript': 8,
    'Kubernetes': 10,
    'GraphQL': 8
}

export interface MarketPulse {
    percentile: number
    tier: {
        label: string
        color: string
    }
    currentCTC: number
    marketMedian: number
    gapToNextTier: number
    nextTierPercentile: number
    nextTierLabel: string
    recommendations: {
        skill: string
        roiBoost: number
    }[]
    comparisonText: string
}

function getExperienceBucket(yearsOfExperience: number): string {
    if (yearsOfExperience < 2) return '0-2'
    if (yearsOfExperience < 5) return '2-5'
    if (yearsOfExperience < 8) return '5-8'
    return '8+'
}

function calculatePercentile(ctc: number, benchmarks: Record<string, number>): number {
    const { p25, p50, p75, p90, p99 } = benchmarks

    if (ctc <= p25) return Math.round((ctc / p25) * 25)
    if (ctc <= p50) return 25 + Math.round(((ctc - p25) / (p50 - p25)) * 25)
    if (ctc <= p75) return 50 + Math.round(((ctc - p50) / (p75 - p50)) * 25)
    if (ctc <= p90) return 75 + Math.round(((ctc - p75) / (p90 - p75)) * 15)
    if (ctc <= p99) return 90 + Math.round(((ctc - p90) / (p99 - p90)) * 9)
    return 99
}

function getTierForPercentile(percentile: number) {
    if (percentile >= 90) return TIER_THRESHOLDS.PRINCIPAL
    if (percentile >= 75) return TIER_THRESHOLDS.STAFF
    if (percentile >= 50) return TIER_THRESHOLDS.SENIOR
    if (percentile >= 25) return TIER_THRESHOLDS.MID
    return TIER_THRESHOLDS.JUNIOR
}

function getNextTier(percentile: number) {
    if (percentile >= 90) return { percentile: 99, label: 'Top 1%' }
    if (percentile >= 75) return { percentile: 90, label: 'Principal' }
    if (percentile >= 50) return { percentile: 75, label: 'Staff' }
    if (percentile >= 25) return { percentile: 50, label: 'Senior' }
    return { percentile: 25, label: 'Mid-Level' }
}

function getSalaryForPercentile(targetPercentile: number, benchmarks: Record<string, number>): number {
    const { p25, p50, p75, p90, p99 } = benchmarks

    if (targetPercentile <= 25) return p25
    if (targetPercentile <= 50) return p50
    if (targetPercentile <= 75) return p75
    if (targetPercentile <= 90) return p90
    return p99
}

export async function getMarketPulse(userId: string): Promise<MarketPulse> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            skillLogs: {
                where: { status: { in: ['IN_PROGRESS', 'COMPLETED', 'MASTERED'] } },
                orderBy: { proficiency: 'desc' }
            }
        }
    })

    if (!user) throw new Error('User not found')

    // Determine primary role based on skills
    const skillCategories = user.skillLogs.map((s: any) => s.category)
    let primaryRole = 'FULLSTACK' // Default

    if (skillCategories.includes('AI_ML')) primaryRole = 'AI_ML'
    else if (skillCategories.includes('DEVOPS')) primaryRole = 'DEVOPS'
    else if (skillCategories.filter((c: string) => c === 'BACKEND').length > skillCategories.filter((c: string) => c === 'FRONTEND').length) {
        primaryRole = 'BACKEND'
    } else if (skillCategories.includes('FRONTEND') && !skillCategories.includes('BACKEND')) {
        primaryRole = 'FRONTEND'
    }

    const experienceBucket = getExperienceBucket(user.yearsOfExperience || 2)
    const benchmarks = (MARKET_BENCHMARKS.INDIA as any)[primaryRole][experienceBucket]

    const percentile = calculatePercentile(user.annualCTC, benchmarks)
    const tier = getTierForPercentile(percentile)
    const nextTier = getNextTier(percentile)

    const salaryForNextTier = getSalaryForPercentile(nextTier.percentile, benchmarks)
    const gapToNextTier = Math.max(0, salaryForNextTier - user.annualCTC)

    // Get skill recommendations (skills not yet mastered with high ROI)
    const masteredSkills = user.skillLogs.filter((s: any) => s.status === 'MASTERED').map((s: any) => s.skillName)
    const recommendations = Object.entries(SKILL_ROI_BOOST)
        .filter(([skill]) => !masteredSkills.includes(skill))
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([skill, roiBoost]) => ({ skill, roiBoost }))

    // Generate comparison text
    let comparisonText = ''
    if (percentile >= 90) {
        comparisonText = `You're in the top ${100 - percentile}% of ${primaryRole.replace('_', '/')} engineers in India. Elite status achieved.`
    } else if (percentile >= 75) {
        comparisonText = `You're outperforming ${percentile}% of ${primaryRole.replace('_', '/')} engineers. ${gapToNextTier > 0 ? `₹${(gapToNextTier / 100000).toFixed(1)}L to reach Principal tier.` : ''}`
    } else if (percentile >= 50) {
        comparisonText = `You're earning above market median. Push for Staff tier to unlock ₹${(gapToNextTier / 100000).toFixed(1)}L+ potential.`
    } else {
        comparisonText = `There's significant upside available. Mastering high-ROI skills can accelerate your trajectory.`
    }

    return {
        percentile,
        tier: {
            label: tier.label,
            color: tier.color
        },
        currentCTC: user.annualCTC,
        marketMedian: benchmarks.p50,
        gapToNextTier,
        nextTierPercentile: nextTier.percentile,
        nextTierLabel: nextTier.label,
        recommendations,
        comparisonText
    }
}
