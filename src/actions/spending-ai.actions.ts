'use server'

import { prisma } from '@/lib/prisma'

export interface SpendingAnomaly {
    category: string
    currentAmount: number
    averageAmount: number
    deviationPercent: number
    severity: 'HIGH' | 'MEDIUM' | 'LOW'
    message: string
}

export interface SpendingPrediction {
    projectedEndBalance: number
    projectedExpenses: number
    burnRate: number
    daysRemaining: number
    status: 'ON_TRACK' | 'WARNING' | 'CRITICAL'
    statusMessage: string
}

export interface SpendingPattern {
    weekdayAvg: number
    weekendAvg: number
    peakDay: string
    lowestDay: string
    weekendSpendingRatio: number
}

export interface BudgetSuggestion {
    id: string
    type: 'CUT' | 'SHIFT' | 'SAVE' | 'WATCH'
    title: string
    description: string
    potentialSavings: number
    category?: string
}

export interface SpendingAIAnalysis {
    anomalies: SpendingAnomaly[]
    prediction: SpendingPrediction
    pattern: SpendingPattern
    suggestions: BudgetSuggestion[]
    healthScore: number // 0-100
}

const CATEGORY_LABELS: Record<string, string> = {
    FOOD: 'Food & Dining',
    TRANSPORT: 'Transport',
    UTILITIES: 'Utilities',
    RENT: 'Rent',
    ENTERTAINMENT: 'Entertainment',
    SHOPPING: 'Shopping',
    HEALTHCARE: 'Healthcare',
    EDUCATION: 'Education',
    SUBSCRIPTION: 'Subscriptions',
    LUXURY: 'Luxury',
    OTHER: 'Other'
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export async function analyzeSpendingPatterns(userId: string): Promise<SpendingAIAnalysis> {
    const user = await prisma.user.findUnique({
        where: { id: userId }
    })

    if (!user) throw new Error('User not found')

    // Get transactions for the last 90 days for pattern analysis
    const threeMonthsAgo = new Date()
    threeMonthsAgo.setDate(threeMonthsAgo.getDate() - 90)

    const transactions = await prisma.transaction.findMany({
        where: {
            userId,
            type: 'EXPENSE',
            date: { gte: threeMonthsAgo }
        },
        orderBy: { date: 'desc' }
    })

    // Current month transactions
    const now = new Date()
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const currentMonthTransactions = transactions.filter(
        (t: any) => new Date(t.date) >= currentMonthStart
    )

    // Previous months transactions (for averaging)
    const previousTransactions = transactions.filter(
        (t: any) => new Date(t.date) < currentMonthStart
    )

    // === ANOMALY DETECTION ===
    const anomalies: SpendingAnomaly[] = []

    // Calculate category averages from previous months
    const categoryAvgs: Record<string, number> = {}
    const categorySums: Record<string, number> = {}

    previousTransactions.forEach((t: any) => {
        categorySums[t.category] = (categorySums[t.category] || 0) + t.amount
    })

    Object.keys(categorySums).forEach(cat => {
        categoryAvgs[cat] = categorySums[cat] / 2 // Average over ~2 months of previous data
    })

    // Check current month against averages
    const currentCategorySums: Record<string, number> = {}
    currentMonthTransactions.forEach((t: any) => {
        currentCategorySums[t.category] = (currentCategorySums[t.category] || 0) + t.amount
    })

    Object.keys(currentCategorySums).forEach(cat => {
        const current = currentCategorySums[cat]
        const avg = categoryAvgs[cat] || current
        const deviation = avg > 0 ? ((current - avg) / avg) * 100 : 0

        if (deviation > 50) {
            let severity: SpendingAnomaly['severity'] = 'LOW'
            if (deviation > 100) severity = 'HIGH'
            else if (deviation > 75) severity = 'MEDIUM'

            anomalies.push({
                category: CATEGORY_LABELS[cat] || cat,
                currentAmount: current,
                averageAmount: avg,
                deviationPercent: Math.round(deviation),
                severity,
                message: `${CATEGORY_LABELS[cat] || cat} spending is ${Math.round(deviation)}% higher than usual`
            })
        }
    })

    // Sort by severity
    anomalies.sort((a, b) => {
        const order = { HIGH: 0, MEDIUM: 1, LOW: 2 }
        return order[a.severity] - order[b.severity]
    })

    // === END OF MONTH PREDICTION ===
    const totalDaysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    const daysPassed = now.getDate()
    const daysRemaining = totalDaysInMonth - daysPassed

    const currentMonthExpenses = currentMonthTransactions.reduce(
        (sum: number, t: any) => sum + t.amount, 0
    )

    const dailyBurnRate = daysPassed > 0 ? currentMonthExpenses / daysPassed : 0
    const projectedExpenses = currentMonthExpenses + (dailyBurnRate * daysRemaining)
    const projectedEndBalance = user.monthlySalary - projectedExpenses

    let predictionStatus: SpendingPrediction['status'] = 'ON_TRACK'
    let statusMessage = "You're on track to stay within budget this month."

    if (projectedEndBalance < 0) {
        predictionStatus = 'CRITICAL'
        statusMessage = `At current pace, you'll exceed budget by ₹${Math.abs(Math.round(projectedEndBalance)).toLocaleString()}.`
    } else if (projectedEndBalance < user.monthlySalary * 0.1) {
        predictionStatus = 'WARNING'
        statusMessage = `Tight finish ahead. Only ₹${Math.round(projectedEndBalance).toLocaleString()} projected余额.`
    }

    const prediction: SpendingPrediction = {
        projectedEndBalance: Math.round(projectedEndBalance),
        projectedExpenses: Math.round(projectedExpenses),
        burnRate: Math.round(dailyBurnRate),
        daysRemaining,
        status: predictionStatus,
        statusMessage
    }

    // === SPENDING PATTERNS ===
    const dayTotals: Record<number, number[]> = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }

    transactions.forEach((t: any) => {
        const day = new Date(t.date).getDay()
        dayTotals[day].push(t.amount)
    })

    const dayAvgs: Record<number, number> = {}
    Object.keys(dayTotals).forEach(day => {
        const arr = dayTotals[parseInt(day)]
        dayAvgs[parseInt(day)] = arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0
    })

    const weekdayAvg = (dayAvgs[1] + dayAvgs[2] + dayAvgs[3] + dayAvgs[4] + dayAvgs[5]) / 5
    const weekendAvg = (dayAvgs[0] + dayAvgs[6]) / 2

    const peakDayIdx = Object.entries(dayAvgs).sort((a, b) => b[1] - a[1])[0][0]
    const lowestDayIdx = Object.entries(dayAvgs).sort((a, b) => a[1] - b[1])[0][0]

    const pattern: SpendingPattern = {
        weekdayAvg: Math.round(weekdayAvg),
        weekendAvg: Math.round(weekendAvg),
        peakDay: DAY_NAMES[parseInt(peakDayIdx)],
        lowestDay: DAY_NAMES[parseInt(lowestDayIdx)],
        weekendSpendingRatio: weekdayAvg > 0 ? Math.round((weekendAvg / weekdayAvg) * 100) : 100
    }

    // === BUDGET SUGGESTIONS ===
    const suggestions: BudgetSuggestion[] = []

    // High weekend spending
    if (pattern.weekendSpendingRatio > 150) {
        suggestions.push({
            id: 'weekend-cut',
            type: 'CUT',
            title: 'Weekend Spending Alert',
            description: `You spend ${pattern.weekendSpendingRatio}% more on weekends. Plan weekend activities with a fixed budget.`,
            potentialSavings: Math.round((weekendAvg - weekdayAvg) * 4)
        })
    }

    // Anomaly-based suggestions
    anomalies.slice(0, 2).forEach(anomaly => {
        suggestions.push({
            id: `anomaly-${anomaly.category.toLowerCase().replace(' ', '-')}`,
            type: 'WATCH',
            title: `Review ${anomaly.category}`,
            description: `This category is ${anomaly.deviationPercent}% above normal. Check for unnecessary expenses.`,
            potentialSavings: Math.round(anomaly.currentAmount - anomaly.averageAmount),
            category: anomaly.category
        })
    })

    // Projected overspend
    if (predictionStatus === 'CRITICAL' || predictionStatus === 'WARNING') {
        suggestions.push({
            id: 'reduce-daily',
            type: 'SAVE',
            title: 'Reduce Daily Spending',
            description: `Cut daily expenses by ₹${Math.round(dailyBurnRate * 0.2)} to stay on track.`,
            potentialSavings: Math.round(dailyBurnRate * 0.2 * daysRemaining)
        })
    }

    // === HEALTH SCORE ===
    let healthScore = 100

    // Deduct for anomalies
    healthScore -= anomalies.length * 10

    // Deduct for prediction status
    if (predictionStatus === 'WARNING') healthScore -= 20
    if (predictionStatus === 'CRITICAL') healthScore -= 40

    // Deduct for high weekend spending
    if (pattern.weekendSpendingRatio > 150) healthScore -= 10

    healthScore = Math.max(0, Math.min(100, healthScore))

    return {
        anomalies: anomalies.slice(0, 3),
        prediction,
        pattern,
        suggestions: suggestions.slice(0, 3),
        healthScore
    }
}
