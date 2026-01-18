/**
 * Calculates the financial impact and time-to-purchase roadmap for a wishlist item.
 * 
 * @param itemPrice - The cost of the item
 * @param monthlyIncome - Net monthly income after taxes and leave deductions
 * @param monthlyExpenses - Monthly essential expenses
 * @param savingsGoal - Fixed monthly savings goal (side savings)
 * @param targetDate - Optional user-specified target purchase date
 * @returns Object containing impact percentage, months to wait, time saved with optimization, and high impact flag.
 */
export function calculatePurchaseImpact(
    itemPrice: number,
    monthlyIncome: number,
    monthlyExpenses: number,
    savingsGoal: number,
    targetDate?: Date
) {
    // 1. Calculate Monthly Surplus (Liquidity)
    const rawSurplus = monthlyIncome - monthlyExpenses - savingsGoal;
    const monthlySurplus = Math.max(0, rawSurplus);

    // 4. Milestone Logic: How much sooner if expenses dropped by 10%?
    const optimizedSurplus = monthlySurplus + (monthlyExpenses * 0.10);
    const optimizedMonths = Math.ceil(itemPrice / optimizedSurplus);

    // === TARGET DATE LOGIC ===
    let requiredMonthlySavings = 0;
    let isTargetAchievable = false;
    let monthsUntilTarget = 0;

    if (targetDate) {
        const now = new Date();
        const timeUntilTarget = targetDate.getTime() - now.getTime();
        monthsUntilTarget = Math.max(1, Math.ceil(timeUntilTarget / (1000 * 60 * 60 * 24 * 30)));

        // Calculate how much needs to be saved per month to hit target
        requiredMonthlySavings = itemPrice / monthsUntilTarget;

        // Check if this is achievable given income constraints
        // User needs: monthlyExpenses + savingsGoal + requiredMonthlySavings <= monthlyIncome
        const availableForItem = monthlyIncome - monthlyExpenses - savingsGoal;
        isTargetAchievable = requiredMonthlySavings <= availableForItem;
    }

    // Guard against zero/negative surplus (Current Month)
    if (monthlySurplus <= 0) {
        // --- 7th Check Logic / Recurring Income Logic ---
        // If we have a negative surplus NOW, check if Future Recurring Income fixes it.
        // We assume future months will have a "Base Surplus".
        // Heuristic: Future Expenses = 50% of Income (Needs).
        // Future Surplus = Income - (Income * 0.5) - SavingsGoal.
        const estimatedFutureSurplus = Math.max(0, monthlyIncome - (monthlyIncome * 0.5) - savingsGoal);

        // Can we afford it in the next 6 months with future salary?
        if (estimatedFutureSurplus > 0) {
            const monthsNeeded = Math.ceil((itemPrice + Math.abs(rawSurplus)) / estimatedFutureSurplus);

            if (monthsNeeded <= 6) {
                // Calculate "Next Payday" logic (approximate)
                // If payday is 7th, and today is 20th, next payday is next month 7th.
                return {
                    impactPercentage: "Future Income",
                    monthsToWait: monthsNeeded,
                    timeSaved: 0,
                    isHighImpact: false,
                    status: 'SCHEDULED', // New Status
                    deficit: Math.abs(rawSurplus),
                    nextPayday: 7, // Default to 7th for now, or passed in refactor
                    requiredMonthlySavings,
                    isTargetAchievable,
                    monthsUntilTarget,
                    targetDate
                };
            }
        }

        // Check if optimization would make it possible (Fallback)
        // If rawSurplus is negative, we need to cover that deficit PLUS find surplus
        // optimizedSurplus calculated above assumes monthlySurplus was clamped to 0, 
        // but if we are in deficit, true optimized surplus is (rawSurplus + 10% savings)
        // actually optimizedSurplus = (Income - (Expenses*0.9) - Goal)
        const trueOptimizedSurplus = monthlyIncome - (monthlyExpenses * 0.9) - savingsGoal;
        const canAffordWithOptimization = trueOptimizedSurplus > 0;
        const potentialMonths = canAffordWithOptimization ? Math.ceil(itemPrice / trueOptimizedSurplus) : -1;

        return {
            impactPercentage: "Requires Surplus",
            monthsToWait: -1, // Indicates stalled
            timeSaved: canAffordWithOptimization ? "Infinite" : 0, // Special flag for UI
            potentialMonths, // New field for "Pro Tip"
            isHighImpact: true,
            status: 'STALLED',
            deficit: Math.abs(rawSurplus),
            requiredMonthlySavings,
            isTargetAchievable: false,
            monthsUntilTarget,
            targetDate
        };
    }

    // 2. Percentage Impact calculation
    const impactPercentage = (itemPrice / monthlySurplus) * 100;

    // 3. Time-to-Purchase (in months)
    const monthsToWait = Math.ceil(itemPrice / monthlySurplus);

    // Time saved calculation for positive surplus case
    const timeSaved = Math.max(0, monthsToWait - optimizedMonths);

    // Determine status
    let status: 'SAFE' | 'MAJOR' | 'CRITICAL' | 'STALLED' | 'SCHEDULED' = 'SAFE';
    if (impactPercentage > 500) status = 'CRITICAL';
    else if (impactPercentage >= 100) status = 'MAJOR';

    return {
        impactPercentage: impactPercentage.toFixed(1),
        monthsToWait,
        timeSaved,
        isHighImpact: impactPercentage > 100,
        status,
        deficit: 0,
        requiredMonthlySavings,
        isTargetAchievable,
        monthsUntilTarget,
        targetDate
    };
}

// ==================== LIQUIDITY STATUS ====================

export type LiquidityStatus = 'CRITICAL' | 'BUFFER' | 'HEALTHY'

export interface LiquidityStatusResult {
    status: LiquidityStatus
    safeToSpend: number
    daysToSalary: number
}

/**
 * Calculates the liquidity status based on current balance and pending expenses before salary.
 * 
 * @param currentBalance - Current available balance
 * @param pendingExpenses - Sum of pending expenses expected before the 7th
 * @param salaryCreditDate - Day of month when salary is credited (default: 7)
 * @returns Typed object with status, safe-to-spend amount, and days until salary
 */
export function calculateLiquidityStatus(
    currentBalance: number,
    pendingExpenses: number,
    salaryCreditDate: number = 7
): LiquidityStatusResult {
    const today = new Date()
    const currentDay = today.getDate()
    const currentMonth = today.getMonth()
    const currentYear = today.getFullYear()

    // Calculate days until next salary credit
    let daysToSalary: number
    if (currentDay < salaryCreditDate) {
        // Salary is later this month
        daysToSalary = salaryCreditDate - currentDay
    } else {
        // Salary is next month
        const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1
        const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear
        const nextSalaryDate = new Date(nextYear, nextMonth, salaryCreditDate)
        const diffTime = nextSalaryDate.getTime() - today.getTime()
        daysToSalary = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    }

    // Calculate projected balance after pending expenses
    const projectedBalance = currentBalance - pendingExpenses

    // Calculate safe-to-spend (what's left for discretionary spending)
    const safeToSpend = Math.max(0, projectedBalance)

    // Determine status
    let status: LiquidityStatus

    if (projectedBalance < 0 && currentDay < salaryCreditDate) {
        // CRITICAL: Will go negative before salary, and we're in pre-salary window
        status = 'CRITICAL'
    } else if (projectedBalance < 0) {
        // BUFFER: Negative projection but past salary date (unusual state)
        status = 'BUFFER'
    } else if (projectedBalance < (currentBalance * 0.2)) {
        // BUFFER: Less than 20% buffer remaining after expenses
        status = 'BUFFER'
    } else {
        // HEALTHY: Comfortable liquidity
        status = 'HEALTHY'
    }

    return {
        status,
        safeToSpend,
        daysToSalary
    }
}
