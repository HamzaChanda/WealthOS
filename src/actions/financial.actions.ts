'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { SafeToSpendResult, TransactionInput, SpendingBreakdown } from '@/types'
import { getStartOfMonth, getEndOfMonth, getRemainingDaysInMonth } from '@/lib/utils'
import { calculateWishlistCountdown, getDailyNetSavings } from './wishlist.actions'
import { calculateLifeHours, calculateGoalMomentum, detectBurnoutSpending, calculateDaysDelayed } from '@/lib/utils/opportunity-cost'

// Helper to get the current financial cycle (Start Date = Last Payday)
async function getCurrentFinancialCycle(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) throw new Error('User not found')

    // Find the last salary credit
    const lastSalary = await prisma.transaction.findFirst({
        where: {
            userId,
            category: 'SALARY', // Assumes 'SALARY' category is used for income
            type: 'INCOME'
        },
        orderBy: { date: 'desc' }
    })

    let startDate: Date
    let monthlyIncome: number
    let isDynamic = false

    if (lastSalary) {
        startDate = new Date(lastSalary.date)
        monthlyIncome = lastSalary.amount
        isDynamic = true
    } else {
        startDate = getStartOfMonth()
        monthlyIncome = user.monthlySalary
    }

    // Cycle ends 1 month from start, or simply track until now.
    // For budgeting "Remaining Days", we assume a monthly cycle from the start date.
    const endDate = new Date(startDate)
    endDate.setMonth(endDate.getMonth() + 1)

    // Days remaining calculation
    const now = new Date()
    const diffTime = endDate.getTime() - now.getTime()
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    return {
        startDate,
        endDate,
        monthlyIncome,
        daysRemaining: Math.max(1, daysRemaining), // Avoid division by zero
        isDynamic
    }
}

export async function calculateSafeToSpend(userId: string): Promise<SafeToSpendResult> {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) throw new Error('User not found')

    const cycle = await getCurrentFinancialCycle(userId)

    // Get expenses from the start of the current cycle (Last Payday)
    const expenses = await prisma.transaction.groupBy({
        by: ['isEssential'],
        where: {
            userId,
            type: 'EXPENSE',
            date: { gte: cycle.startDate }
        },
        _sum: { amount: true }
    })

    const essentialExpenses = expenses.find((e: any) => e.isEssential)?._sum.amount || 0
    const luxuryExpenses = expenses.find((e: any) => !e.isEssential)?._sum.amount || 0
    const totalSpent = essentialExpenses + luxuryExpenses

    // Safe to Spend = Dynamic Income - Side Savings - Essential Expenses

    // --- Leave Deduction Logic ---
    let deductedIncome = cycle.monthlyIncome
    if (user.deductUnpaidLeaves) {
        const workLogs = await prisma.workLog.findMany({
            where: {
                userId,
                date: { gte: cycle.startDate, lte: cycle.endDate },
                leaveType: { not: null }
            }
        })

        const totalLeaveDays = workLogs.reduce((acc: number, log: any) => {
            if (log.leaveType === 'WORK_FROM_HOME' || log.leaveType === 'HOLIDAY') return acc
            // Assume Vacation, Sick, Casual are unpaid if this flag is on? 
            // Or only specific ones? User said "full day leave i am taking so that cost cutting".
            // Let's assume all personal leaves are unpaid for now if this setting is ON.

            return acc + (log.isHalfDay ? (user.halfDayFactor || 0.5) : 1)
        }, 0)

        // Per day salary = Base / 30 (Standard)
        const perDaySalary = user.monthlySalary / 30
        const deduction = totalLeaveDays * perDaySalary
        deductedIncome = Math.max(0, cycle.monthlyIncome - deduction)
    }

    const safeToSpend = deductedIncome - user.sideSavingsGoal - essentialExpenses
    const remainingBudget = safeToSpend - luxuryExpenses

    // Calculate Standard Daily Budget (The baseline share of salary for a day)
    const standardDailyBudget = (user.monthlySalary - user.sideSavingsGoal) / 30

    // Calculate Dynamic Daily Budget (Remaining / Days left)
    const dynamicDailyBudget = cycle.daysRemaining > 0 ? remainingBudget / cycle.daysRemaining : 0

    // Logic: Safer to Spend Today is anchored to the standard daily income rate
    // If we have no transactions, we shouldn't show a huge amount even if daysRemaining is small.
    // If we have accumulated surplus (dynamic > standard), we allow a small portion of surplus to be spent today.
    let safeToSpendToday = dynamicDailyBudget

    if (totalSpent === 0) {
        // If no transactions, limit to standard daily budget to be safe
        safeToSpendToday = Math.min(dynamicDailyBudget, standardDailyBudget)
    } else {
        // If we have transactions, allow dynamic but cap it reasonably if it's too high
        // unless it's clearly within the standard daily income rate.
        // If dynamic is very high (e.g. at the end of month), it's probably because we haven't tracked fixed costs.
        if (dynamicDailyBudget > standardDailyBudget * 1.5) {
            safeToSpendToday = standardDailyBudget * 1.25 // Allow some flexibility but keep a ceiling
        }
    }

    return {
        monthlySalary: cycle.monthlyIncome, // Dynamic Income
        sideSavingsGoal: user.sideSavingsGoal,
        fixedExpenses: essentialExpenses,
        safeToSpend: Math.max(0, safeToSpend),
        dailyBudget: Math.max(0, safeToSpendToday),
        daysRemaining: cycle.daysRemaining,
        spentThisMonth: totalSpent,
        remainingBudget: Math.max(0, remainingBudget),
        budgetUsedPercentage: safeToSpend > 0 ? Math.round((luxuryExpenses / safeToSpend) * 100) : 0
    }
}

export async function getSpendingBreakdown(userId: string): Promise<SpendingBreakdown[]> {
    const cycle = await getCurrentFinancialCycle(userId)

    const spending = await prisma.transaction.groupBy({
        by: ['category', 'isEssential'],
        where: {
            userId,
            type: 'EXPENSE',
            date: { gte: cycle.startDate }
        },
        _sum: { amount: true }
    })

    const totalSpending = spending.reduce((sum: number, s: any) => sum + (s._sum.amount || 0), 0)

    return spending.map((s: any) => ({
        category: s.category,
        amount: s._sum.amount || 0,
        percentage: totalSpending > 0 ? Math.round(((s._sum.amount || 0) / totalSpending) * 100) : 0,
        isEssential: s.isEssential
    }))
}

import { startOfDay } from 'date-fns'

export async function addTransaction(userId: string, input: TransactionInput) {
    // 1. Fetch user, top priority wishlist item, AND today's work log for burnout check
    const transactionDate = input.date ? new Date(input.date) : new Date();

    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            wishlist: {
                where: { isPurchased: false },
                orderBy: { priority: 'asc' },
                take: 1
            },
            workLogs: {
                where: {
                    date: {
                        gte: startOfDay(transactionDate),
                        lte: new Date(startOfDay(transactionDate).getTime() + 24 * 60 * 60 * 1000)
                    }
                },
                take: 1
            }
        }
    });

    if (!user) throw new Error('User not found');

    // 2. Persist the transaction to MongoDB
    const transaction = await prisma.transaction.create({
        data: {
            userId,
            amount: input.amount,
            description: input.description,
            category: input.category,
            type: input.type,
            isEssential: input.isEssential,
            date: transactionDate
        }
    });

    // 3. Detect Gap Mode Violation (1st-6th)
    const today = transactionDate.getDate();
    const isGapViolation = today < 7 && input.type === 'EXPENSE' && !input.isEssential;

    // 4. Generate Momentum & Burnout Feedback
    let momentumFeedback = null;
    let burnoutAlert = null;
    const topItem = user.wishlist[0];
    const todayLog = user.workLogs[0];

    if (topItem) {
        const momentum = calculateGoalMomentum(input.amount, user, topItem);

        if (momentum) {
            if (input.type === 'EXPENSE' && !input.isEssential) {
                // Cost Logic: How much time did this luxury cost you?
                const dailySavings = await getDailyNetSavings(userId);
                const delayInfo = calculateDaysDelayed(input.amount, dailySavings, topItem as any);

                momentumFeedback = {
                    type: 'COST',
                    message: `This cost you ${momentum.hours} hours of work. ${delayInfo.impactMessage} You are now ${momentum.percentage}% further from your goal.`
                };

                // Burnout Logic Hook: Warn if spending heavily on a bad day
                if (todayLog) {
                    burnoutAlert = detectBurnoutSpending(todayLog.productivityScore, input.amount);
                }
            } else if (input.type === 'INCOME' && input.category === 'SAVINGS') {
                // Profit Logic: How much time did skipping this meal save?
                momentumFeedback = {
                    type: 'PROFIT',
                    message: `Momentum! You reclaimed ${momentum.hours} hours. This purchase brings you ${momentum.percentage}% closer to your ${topItem.itemName}!`
                };
            }
        }
    }

    if (isGapViolation) {
        momentumFeedback = {
            ...momentumFeedback,
            type: momentumFeedback?.type || 'COST',
            message: (momentumFeedback?.message || '') + " ⚠️ Gap Mode Violation: Spending during the pre-payday buffer delays your goal security."
        };
    }

    revalidatePath('/transactions')
    revalidatePath('/');

    // Trigger wishlist update
    await calculateWishlistCountdown(userId);
    revalidatePath('/dashboard/wishlist');

    return {
        ...transaction,
        momentumFeedback,
        burnoutAlert
    };
}

export async function updateTransaction(userId: string, transactionId: string, input: TransactionInput) {
    const transactionDate = input.date ? new Date(input.date) : new Date();

    const updated = await prisma.transaction.update({
        where: { id: transactionId },
        data: {
            amount: input.amount,
            description: input.description,
            category: input.category,
            type: input.type,
            isEssential: input.isEssential,
            date: transactionDate
        }
    })

    // If it's an expense, update the corresponding budget spent amount
    if (input.type === 'EXPENSE') {
        const budget = await prisma.budget.findUnique({
            where: { userId_category: { userId, category: input.category } }
        })
        if (budget) {
            const { updateBudgetSpent } = await import('./budget.actions')
            await updateBudgetSpent(budget.id, userId)
        }
    }

    revalidatePath('/dashboard/transactions')
    revalidatePath('/dashboard/budget')
    revalidatePath('/')

    return updated
}

export async function deleteTransaction(userId: string, transactionId: string) {
    const transaction = await prisma.transaction.findUnique({
        where: { id: transactionId }
    })

    if (!transaction) throw new Error('Transaction not found')

    await prisma.transaction.delete({
        where: { id: transactionId }
    })

    // Update relevant budget if it was an expense
    if (transaction.type === 'EXPENSE') {
        const budget = await prisma.budget.findUnique({
            where: { userId_category: { userId, category: transaction.category } }
        })
        if (budget) {
            const { updateBudgetSpent } = await import('./budget.actions')
            await updateBudgetSpent(budget.id, userId)
        }
    }

    revalidatePath('/dashboard/transactions')
    revalidatePath('/dashboard/budget')
    revalidatePath('/')
}

export async function getRecentTransactions(userId: string, limit: number = 10) {
    return prisma.transaction.findMany({
        where: { userId },
        orderBy: { date: 'desc' },
        take: limit
    })
}

export async function getLuxurySpendingPercentage(userId: string): Promise<number> {
    const cycle = await getCurrentFinancialCycle(userId)

    const transactions = await prisma.transaction.findMany({
        where: {
            userId,
            type: 'EXPENSE',
            date: { gte: cycle.startDate }
        }
    })

    const total = transactions.reduce((sum: number, t: any) => sum + t.amount, 0)
    const luxury = transactions.filter((t: any) => !t.isEssential).reduce((sum: number, t: any) => sum + t.amount, 0)

    return total > 0 ? Math.round((luxury / total) * 100) : 0
}

export async function checkAndApplyAutoCredit(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user || !user.autoCreditSalary || user.monthlySalary <= 0) return null

    const now = new Date()
    const currentDay = now.getDate()

    // Auto-credit happens on or after the 7th
    if (currentDay < 7) return null

    const startOfMonth = getStartOfMonth()
    const endOfMonth = getEndOfMonth()

    // Check if salary was already credited this month
    const existingSalary = await prisma.transaction.findFirst({
        where: {
            userId,
            type: 'INCOME',
            description: { contains: 'Monthly Salary (Auto-Credit)' },
            date: { gte: startOfMonth, lte: endOfMonth }
        }
    })

    if (existingSalary) return null

    // Credit the salary!
    // We credit the net salary (after tax)
    const afterTaxSalary = user.monthlySalary * (1 - (user.taxRate ?? 0) / 100)

    const salaryTransaction = await prisma.transaction.create({
        data: {
            userId,
            amount: afterTaxSalary,
            description: 'Monthly Salary (Auto-Credit) 🔁',
            category: 'SALARY',
            type: 'INCOME',
            isEssential: true,
            date: new Date(now.getFullYear(), now.getMonth(), 7) // Set to 7th
        }
    })

    revalidatePath('/')
    return salaryTransaction
}

export async function getFinancialHealthAlerts(userId: string) {
    const cycle = await getCurrentFinancialCycle(userId)
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) return null

    // 1. Payday Countdown (Days remaining in current cycle)
    const daysToPayday = cycle.daysRemaining

    // 2. Pre-Salary Buffer Warning
    let bufferWarning = null

    // 3. Projected Balance
    const projectedSalary = cycle.monthlyIncome

    return {
        daysToPayday,
        bufferWarning,
        projectedSalary,
        paydayDate: cycle.endDate.getDate()
    }
}

export async function updateUserFinancialProfile(
    userId: string,
    data: {
        monthlySalary?: number
        annualCTC?: number
        targetSavingsRate?: number
        sideSavingsGoal?: number
        autoCreditSalary?: boolean
    }
) {
    const user = await prisma.user.update({
        where: { id: userId },
        data
    })

    revalidatePath('/')
    return user
}

export async function getTotalNetBalance(userId: string): Promise<number> {
    const transactions = await prisma.transaction.findMany({
        where: { userId },
        select: { amount: true, type: true }
    })

    return transactions.reduce((acc, t) => {
        return t.type === 'INCOME' ? acc + t.amount : acc - t.amount
    }, 0)
}
