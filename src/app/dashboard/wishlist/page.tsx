import { prisma } from '@/lib/prisma'
import { WishlistClient } from './WishlistClient'
import { getDailyNetSavings, calculateWishlistCountdown } from '@/actions/wishlist.actions'

export const dynamic = 'force-dynamic'

async function getUser() {
    return prisma.user.findFirst({ orderBy: { createdAt: 'desc' } })
}

export default async function WishlistPage() {
    const user = await getUser()
    if (!user) return <div className="main-with-sidebar p-8">Please set up your profile in the dashboard first.</div>

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    const daysInMonth = endOfMonth.getDate()

    const [wishlist, transactions, workLogs] = await Promise.all([
        calculateWishlistCountdown(user.id),
        prisma.transaction.findMany({
            where: { userId: user.id, date: { gte: startOfMonth }, type: 'EXPENSE' }
        }),
        prisma.workLog.findMany({
            where: { userId: user.id, date: { gte: startOfMonth, lte: endOfMonth } }
        })
    ])

    // Calculate Net Monthly Salary (After Tax & Leaves)
    const baseSalary = user.monthlySalary ?? 0
    const taxRate = user.taxRate ?? 0
    const afterTaxSalary = baseSalary * (1 - taxRate / 100)
    const dailyRate = afterTaxSalary / daysInMonth
    const leaveUnits = workLogs.reduce((acc: number, log: any) => {
        if (log.leaveType && log.leaveType !== 'WORK_FROM_HOME' && log.leaveType !== 'HOLIDAY') {
            return acc + (log.isHalfDay ? 0.5 : 1)
        }
        return acc
    }, 0)
    const monthlyNetSalary = Math.max(0, afterTaxSalary - (leaveUnits * dailyRate))

    // Calculate Essential Expenses
    const essentialExpenses = transactions
        .filter((t: any) => t.isEssential)
        .reduce((sum: number, t: any) => sum + t.amount, 0)

    const dailyNetSavings = await getDailyNetSavings(user.id)

    // Calculate Real-Time Liquidity (Actual Income - All Expenses - Goal)
    const totalExpenses = transactions.reduce((sum: number, t: any) => sum + t.amount, 0)

    // Fetch Income Transactions for "Actual In-Hand" this month
    const incomeTransactions = await prisma.transaction.findMany({
        where: { userId: user.id, date: { gte: startOfMonth }, type: 'INCOME' }
    })
    const totalActualIncome = incomeTransactions.reduce((sum: number, t: any) => sum + t.amount, 0)

    // Use Actual Income if available, otherwise Profile Salary
    const effectiveMonthlyIncome = totalActualIncome > 0 ? totalActualIncome : monthlyNetSalary

    // Use all-time net balance from transactions
    const { getTotalNetBalance } = await import('@/actions/financial.actions')
    const transactionsNetBalance = await getTotalNetBalance(user.id)

    // Fetch Total Asset Value (Equity/Others)
    const { getTotalAssetValue } = await import('@/actions/assets.actions')
    const assetValue = await getTotalAssetValue(user.id)

    // Dynamic Liquidity = Transaction Balance + Asset Value
    const currentLiquidity = transactionsNetBalance + assetValue

    // Get monthly savings status
    const { getMonthlySavingsStatus } = await import('@/actions/savings-tracker.actions')
    const savingsStatus = await getMonthlySavingsStatus(user.id)

    return (
        <WishlistClient
            userId={user.id}
            wishlist={wishlist}
            dailyNetSavings={dailyNetSavings}
            monthlyIncome={effectiveMonthlyIncome}
            monthlyExpenses={essentialExpenses} // Keep for "Ideal" projection
            currentLiquidity={currentLiquidity} // Dynamic cumulative balance
            savingsGoal={user.sideSavingsGoal ?? 0}
            annualCTC={user.annualCTC ?? 0}
            paydayDate={user.paydayDate || 7}
            savingsStatus={savingsStatus}
        />
    )
}
