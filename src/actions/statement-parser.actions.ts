'use server'

import { prisma } from '@/lib/prisma'
import { TransactionCategory, TransactionType } from '@prisma/client'

interface ParsedTransaction {
    date: Date
    description: string
    amount: number
    type: 'INCOME' | 'EXPENSE'
    category: TransactionCategory
}

// Common category keywords for auto-categorization
const CATEGORY_PATTERNS: Record<TransactionCategory, string[]> = {
    SALARY: ['salary', 'payroll', 'wages', 'stipend'],
    BONUS: ['bonus', 'incentive'],
    FREELANCE: ['freelance', 'upwork', 'fiverr', 'consultant', 'project'],
    INVESTMENT_RETURN: ['dividend', 'interest', 'payout'],
    FOOD: ['swiggy', 'zomato', 'restaurant', 'cafe', 'food', 'dining', 'dominos', 'mcdonalds', 'kfc', 'uber eats'],
    TRANSPORT: ['uber', 'ola', 'rapido', 'petrol', 'diesel', 'fuel', 'metro', 'bus', 'train', 'irctc'],
    SHOPPING: ['amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'shopping', 'mall'],
    ENTERTAINMENT: ['netflix', 'spotify', 'prime', 'hotstar', 'youtube', 'movie', 'theater', 'gaming', 'playstation', 'steam'],
    UTILITIES: ['electricity', 'water', 'gas', 'internet', 'broadband', 'jio', 'airtel', 'vi', 'bsnl', 'phone', 'mobile'],
    RENT: ['rent', 'housing', 'maintenance', 'society'],
    HEALTHCARE: ['hospital', 'medical', 'pharmacy', 'doctor', 'medicine', 'apollo', 'medplus', 'clinic', 'gym', 'fitness'],
    EDUCATION: ['course', 'udemy', 'coursera', 'education', 'book', 'kindle', 'learning'],
    SUBSCRIPTION: ['subscription', 'membership', 'annual', 'monthly', 'premium'],
    SAVINGS: ['transfer to savings', 'sweep out'],
    INVESTMENT: ['mutual fund', 'sip', 'zerodha', 'groww', 'nps', 'ppf', 'elss'],
    LUXURY: ['vacation', 'travel', 'jewelry', 'luxury'],
    OTHER: []
}

// Auto-categorize based on description
function categorizeTransaction(description: string): TransactionCategory {
    const lowerDesc = description.toLowerCase()

    for (const [category, patterns] of Object.entries(CATEGORY_PATTERNS)) {
        if (patterns.some(pattern => lowerDesc.includes(pattern))) {
            return category as TransactionCategory
        }
    }

    return 'OTHER'
}

// Parse CSV content from bank statement
export async function parseCSVStatement(
    userId: string,
    csvContent: string,
    bankType: 'HDFC' | 'ICICI' | 'SBI' | 'AXIS' | 'KOTAK' | 'GENERIC' = 'GENERIC'
): Promise<{ success: boolean; imported: number; errors: string[] }> {
    const lines = csvContent.trim().split('\n')
    const errors: string[] = []
    const transactions: ParsedTransaction[] = []

    // Skip header row
    for (let i = 1; i < lines.length; i++) {
        try {
            const line = lines[i].trim()
            if (!line) continue

            // Parse CSV columns (date, description, debit, credit, balance)
            const columns = parseCSVLine(line)

            if (columns.length < 4) {
                errors.push(`Row ${i}: Invalid format`)
                continue
            }

            const dateStr = columns[0]
            const description = columns[1]
            const parsedDate = parseDate(dateStr, bankType)

            if (!parsedDate) {
                errors.push(`Row ${i}: Invalid date ${dateStr}`)
                continue
            }

            const creditRaw = columns[3] || '0'
            const debitRaw = columns[2] || '0'
            const credit = parseFloat(creditRaw.replace(/[^0-9.-]/g, ''))
            const debit = parseFloat(debitRaw.replace(/[^0-9.-]/g, ''))

            if (isNaN(credit) && isNaN(debit)) {
                // Try shifting if it's a date-heavy format (e.g. Date, Value Date, Desc, Amount)
                const altAmount = parseFloat(columns[4]?.replace(/[^0-9.-]/g, '') || 'NaN')
                if (!isNaN(altAmount)) {
                    const type = altAmount > 0 ? 'INCOME' : 'EXPENSE'
                    const category = categorizeTransaction(columns[2] || '')
                    transactions.push({
                        date: parsedDate,
                        description: columns[2] || description,
                        amount: Math.abs(altAmount),
                        type,
                        category
                    })
                    continue
                }
                errors.push(`Row ${i}: Invalid amounts (${debitRaw}, ${creditRaw})`)
                continue
            }

            const amount = !isNaN(credit) && credit !== 0 ? credit : (isNaN(debit) ? 0 : debit)
            const type = credit > 0 ? 'INCOME' : 'EXPENSE'
            const category = categorizeTransaction(description)

            transactions.push({
                date: parsedDate,
                description,
                amount,
                type,
                category
            })
        } catch (e) {
            errors.push(`Row ${i}: Parse error`)
        }
    }

    // Bulk insert transactions
    if (transactions.length > 0) {
        await prisma.transaction.createMany({
            data: transactions.map(t => ({
                userId,
                date: t.date,
                description: t.description,
                amount: Math.abs(t.amount),
                type: t.type,
                category: t.category
            })),
            // skipDuplicates is not supported on MongoDB
        })
    }

    return {
        success: errors.length === 0,
        imported: transactions.length,
        errors
    }
}

// Parse CSV line handling quoted fields
function parseCSVLine(line: string): string[] {
    const result: string[] = []
    let current = ''
    let inQuotes = false

    for (const char of line) {
        if (char === '"') {
            inQuotes = !inQuotes
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim())
            current = ''
        } else {
            current += char
        }
    }
    result.push(current.trim())

    return result
}

// Parse date based on bank format
function parseDate(dateStr: string, bankType: string): Date | null {
    try {
        // Common Indian date formats
        const formats = [
            /(\d{2})\/(\d{2})\/(\d{4})/, // DD/MM/YYYY
            /(\d{2})-(\d{2})-(\d{4})/, // DD-MM-YYYY
            /(\d{4})-(\d{2})-(\d{2})/, // YYYY-MM-DD
            /(\d{2})\/(\d{2})\/(\d{2})/, // DD/MM/YY
        ]

        for (const format of formats) {
            const match = dateStr.match(format)
            if (match) {
                let day, month, year

                if (format.source.startsWith('(\\d{4})')) {
                    // YYYY-MM-DD
                    year = parseInt(match[1])
                    month = parseInt(match[2]) - 1
                    day = parseInt(match[3])
                } else {
                    // DD/MM/YYYY or DD-MM-YYYY or DD/MM/YY
                    day = parseInt(match[1])
                    month = parseInt(match[2]) - 1
                    year = parseInt(match[3])
                    if (year < 100) year += 2000
                }

                return new Date(year, month, day)
            }
        }

        return null
    } catch {
        return null
    }
}

// Detect recurring transactions
export interface RecurringExpense {
    description: string
    amount: number
    category: TransactionCategory
    frequency: 'MONTHLY' | 'QUARTERLY' | 'YEARLY'
    occurrences: number
    totalSpent: number
    nextExpected: Date
    canCancel: boolean
}

export async function detectRecurringExpenses(userId: string): Promise<RecurringExpense[]> {
    // Get last 6 months of transactions
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

    const transactions = await prisma.transaction.findMany({
        where: {
            userId,
            type: 'EXPENSE',
            date: { gte: sixMonthsAgo }
        },
        orderBy: { date: 'desc' }
    })

    // Group by similar description and amount
    const groups = new Map<string, typeof transactions>()

    for (const tx of transactions) {
        // Normalize description for grouping
        const key = normalizeDescription(tx.description) + '_' + Math.round(tx.amount / 10) * 10

        if (!groups.has(key)) {
            groups.set(key, [])
        }
        groups.get(key)!.push(tx)
    }

    const recurring: RecurringExpense[] = []

    for (const [key, txs] of groups) {
        if (txs.length < 2) continue

        // Check if transactions occur at regular intervals
        const dates = txs.map(t => t.date.getTime()).sort((a, b) => a - b)
        const intervals: number[] = []

        for (let i = 1; i < dates.length; i++) {
            intervals.push(dates[i] - dates[i - 1])
        }

        if (intervals.length === 0) continue

        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length
        const avgDays = avgInterval / (1000 * 60 * 60 * 24)

        // Determine frequency
        let frequency: 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | null = null
        if (avgDays >= 25 && avgDays <= 35) frequency = 'MONTHLY'
        else if (avgDays >= 85 && avgDays <= 95) frequency = 'QUARTERLY'
        else if (avgDays >= 350 && avgDays <= 380) frequency = 'YEARLY'

        if (!frequency) continue

        // Check if it's a subscription/recurring service
        const isSubscription = CATEGORY_PATTERNS.SUBSCRIPTION.some(p =>
            txs[0].description.toLowerCase().includes(p)
        ) || ['ENTERTAINMENT', 'UTILITIES', 'SUBSCRIPTION'].includes(txs[0].category)

        const avgAmount = txs.reduce((sum, t) => sum + t.amount, 0) / txs.length
        const lastDate = new Date(Math.max(...dates))
        const nextExpected = new Date(lastDate)

        if (frequency === 'MONTHLY') nextExpected.setMonth(nextExpected.getMonth() + 1)
        else if (frequency === 'QUARTERLY') nextExpected.setMonth(nextExpected.getMonth() + 3)
        else nextExpected.setFullYear(nextExpected.getFullYear() + 1)

        recurring.push({
            description: txs[0].description,
            amount: Math.round(avgAmount),
            category: txs[0].category,
            frequency,
            occurrences: txs.length,
            totalSpent: txs.reduce((sum, t) => sum + t.amount, 0),
            nextExpected,
            canCancel: isSubscription
        })
    }

    // Sort by total spent (highest first)
    return recurring.sort((a: RecurringExpense, b: RecurringExpense) => b.totalSpent - a.totalSpent)
}

// Normalize description for grouping
function normalizeDescription(desc: string): string {
    return desc
        .toLowerCase()
        .replace(/\d+/g, '') // Remove numbers
        .replace(/[^a-z]/g, '') // Keep only letters
        .slice(0, 20) // First 20 chars
}

// Weekly digest data
export interface WeeklyDigest {
    period: { start: Date; end: Date }
    totalIncome: number
    totalExpenses: number
    netSavings: number
    savingsRate: number
    topExpenseCategories: { category: string; amount: number; percentage: number }[]
    anomalies: { description: string; amount: number; reason: string }[]
    runwayChange: { previous: number; current: number; trend: 'UP' | 'DOWN' | 'STABLE' }
    goalProgress: { name: string; progress: number; daysToGoal: number }[]
    tips: string[]
}

export async function generateWeeklyDigest(userId: string): Promise<WeeklyDigest> {
    const now = new Date()
    const weekStart = new Date(now)
    weekStart.setDate(weekStart.getDate() - 7)

    const previousWeekStart = new Date(weekStart)
    previousWeekStart.setDate(previousWeekStart.getDate() - 7)

    // Get this week's transactions
    const thisWeekTxs = await prisma.transaction.findMany({
        where: {
            userId,
            date: { gte: weekStart, lte: now }
        }
    })

    // Get previous week's transactions
    const prevWeekTxs = await prisma.transaction.findMany({
        where: {
            userId,
            date: { gte: previousWeekStart, lt: weekStart }
        }
    })

    // Calculate totals
    const totalIncome = thisWeekTxs.filter((t: any) => t.type === 'INCOME').reduce((s: number, t: any) => s + t.amount, 0)
    const totalExpenses = thisWeekTxs.filter((t: any) => t.type === 'EXPENSE').reduce((s: number, t: any) => s + t.amount, 0)
    const netSavings = totalIncome - totalExpenses
    const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0

    // Top expense categories
    const categoryTotals = new Map<string, number>()
    thisWeekTxs.filter((t: any) => t.type === 'EXPENSE').forEach((t: any) => {
        categoryTotals.set(t.category, (categoryTotals.get(t.category) || 0) + t.amount)
    })

    const topExpenseCategories = Array.from(categoryTotals.entries())
        .map(([category, amount]) => ({
            category,
            amount,
            percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0
        }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5)

    // Detect anomalies (expenses significantly higher than usual)
    const prevCategoryTotals = new Map<string, number>()
    prevWeekTxs.filter((t: any) => t.type === 'EXPENSE').forEach((t: any) => {
        prevCategoryTotals.set(t.category, (prevCategoryTotals.get(t.category) || 0) + t.amount)
    })

    const anomalies = thisWeekTxs
        .filter((t: any) => t.type === 'EXPENSE' && t.amount > 5000)
        .filter((t: any) => {
            const prevTotal = prevCategoryTotals.get(t.category) || 0
            return t.amount > prevTotal * 0.5 // Single transaction > 50% of last week's category
        })
        .map(t => ({
            description: t.description,
            amount: t.amount,
            reason: `Unusually large ${t.category.toLowerCase()} expense`
        }))
        .slice(0, 3)

    // Get user data for runway calculation
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { assets: true }
    })

    // Calculate liquid assets (Cash + 50% of liquid investments)
    const liquidAssets = user?.assets.reduce((acc, asset) => {
        if (asset.type === 'CASH_EQUIVALENT') return acc + asset.value
        if (asset.type === 'CRYPTO' || asset.type === 'STOCK') return acc + (asset.value * 0.5)
        return acc
    }, 0) || 0
    const monthlyExpenses = (totalExpenses / 7) * 30
    const currentRunway = monthlyExpenses > 0 ? liquidAssets / monthlyExpenses : 12

    const prevMonthlyExpenses = (prevWeekTxs.filter((t: any) => t.type === 'EXPENSE').reduce((s: number, t: any) => s + t.amount, 0) / 7) * 30
    const prevRunway = prevMonthlyExpenses > 0 ? liquidAssets / prevMonthlyExpenses : 12

    // Goal progress
    const wishlist = await prisma.wishlistItem.findMany({
        where: { userId },
        take: 3
    })

    const dailyNetSavings = netSavings / 7
    const goalProgress = wishlist.map((item: any) => ({
        name: item.name,
        progress: item.targetPrice > 0 ? ((item.savedAmount || 0) / item.targetPrice) * 100 : 0,
        daysToGoal: dailyNetSavings > 0 ? Math.ceil((item.targetPrice - (item.savedAmount || 0)) / dailyNetSavings) : 999
    }))

    // Generate tips based on data
    const tips: string[] = []
    if (savingsRate < 20) tips.push('Try to increase your savings rate to at least 20%')
    if (topExpenseCategories[0]?.category === 'FOOD') tips.push('Consider meal prepping to reduce food expenses')
    if (anomalies.length > 0) tips.push('Review your large expenses this week')
    if (currentRunway < 6) tips.push('Focus on building your emergency fund')
    if (tips.length === 0) tips.push('Great week! Keep up the good financial habits')

    return {
        period: { start: weekStart, end: now },
        totalIncome,
        totalExpenses,
        netSavings,
        savingsRate,
        topExpenseCategories,
        anomalies,
        runwayChange: {
            previous: Math.round(prevRunway * 10) / 10,
            current: Math.round(currentRunway * 10) / 10,
            trend: currentRunway > prevRunway + 0.1 ? 'UP' : currentRunway < prevRunway - 0.1 ? 'DOWN' : 'STABLE'
        },
        goalProgress,
        tips
    }
}
