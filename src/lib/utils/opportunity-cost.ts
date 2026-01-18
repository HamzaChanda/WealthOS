/**
 * Professional Life-Hour Calculation
 * 
 * Logic:
 * Hourly Rate = (Monthly Salary / 22 Working Days) / 8 Hours
 * Life Hours = Expense Amount / Hourly Rate
 */
export function calculateLifeHours(amount: number, monthlySalary: number) {
    if (!monthlySalary || monthlySalary <= 0) {
        return { hours: "0.0", days: "0.0", isSignificant: false };
    }

    // Standard professional calculation: Salary / 22 working days / 8 hours
    const hourlyRate = (monthlySalary / 22) / 8;
    const hours = amount / hourlyRate;

    return {
        hours: hours.toFixed(1),
        days: (hours / 8).toFixed(1),
        isSignificant: hours > 4 // Flag if an expense costs more than half a workday
    };
}

interface User {
    monthlySalary: number
}

/**
 * Calculates the professional 'Life-Hours' represented by a monetary amount
 * and the progress percentage toward a specific wishlist goal.
 */
export function calculateGoalMomentum(amount: number, user: User, targetItem: { itemName: string, price: number }) {
    // Logic: 22 working days per month * 8 hours per day = 176 working hours
    const monthlySalaryVal = user.monthlySalary || 0;
    const hourlyRate = (monthlySalaryVal / 22) / 8;

    if (hourlyRate <= 0 || !targetItem.price || targetItem.price <= 0) return null;

    const lifeHours = amount / hourlyRate;
    const percentageCloser = (amount / targetItem.price) * 100;

    return {
        hours: lifeHours.toFixed(1),
        percentage: percentageCloser.toFixed(2),
        hourlyRate: hourlyRate.toFixed(2),
        targetName: targetItem.itemName
    };
}

/**
 * Format hours/days for premium UI display
 */
export function formatLifeHours(amount: number, monthlySalary: number) {
    if (!monthlySalary || monthlySalary <= 0) return "0h";

    const hourlyRate = (monthlySalary / 22) / 8;
    const hours = amount / hourlyRate;

    if (hours >= 16) {
        const days = hours / 8;
        return `${Number(days.toFixed(1))}d`;
    }

    if (hours < 1) {
        const mins = hours * 60;
        return `${Math.round(mins)}m`;
    }

    return `${Number(hours.toFixed(1))}h`;
}

/**
 * Detects if a transaction is likely 'Revenge Spending' due to low productivity.
 */
export function detectBurnoutSpending(productivity: number, amount: number) {
    // If productivity is low (<= 4) and spending is significant
    if (productivity <= 4 && amount > 1500) {
        return {
            isAlert: true,
            message: "⚠️ High Burnout Risk: You're spending heavily on a low-productivity day. This 'Revenge Spending' delays your Honda Hornet!"
        };
    }
    return null;
}

/**
 * Calculates how many days a luxury expense delays a wishlist goal.
 * 
 * Formula: Days Delayed = Expense Amount / Average Daily Savings Rate
 * 
 * @param expenseAmount - The proposed luxury expense amount
 * @param averageDailySavings - Daily savings rate (monthly surplus / 30)
 * @param targetItem - The wishlist item being delayed (optional, for richer output)
 * @returns Object with days delayed, formatted message, and impact severity
 */
export function calculateDaysDelayed(
    expenseAmount: number,
    averageDailySavings: number,
    targetItem?: { itemName: string; price: number }
): {
    daysDelayed: number
    formattedDays: string
    impactMessage: string
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
} {
    // Guard against zero/negative savings
    if (averageDailySavings <= 0) {
        return {
            daysDelayed: 999, // Use a large number instead of Infinity
            formattedDays: '99+ days',
            impactMessage: targetItem
                ? `This expense stalls your ${targetItem.itemName} indefinitely.`
                : 'This expense stalls your goal indefinitely.',
            severity: 'CRITICAL'
        }
    }

    const daysDelayed = expenseAmount / averageDailySavings

    // Format days for display
    let formattedDays: string
    if (daysDelayed < 1) {
        const hours = Math.round(daysDelayed * 24)
        formattedDays = `${hours}h`
    } else if (daysDelayed >= 30) {
        const totalMonths = daysDelayed / 30;
        if (totalMonths >= 12) {
            const years = totalMonths / 12;
            formattedDays = `${years.toFixed(1)} year${years === 1 ? '' : 's'}`;
        } else {
            formattedDays = `${totalMonths.toFixed(1)} month${totalMonths === 1 ? '' : 's'}`;
        }
    } else {
        formattedDays = `${Math.ceil(daysDelayed)} day${Math.ceil(daysDelayed) === 1 ? '' : 's'}`;
    }

    // Determine severity
    let severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    if (daysDelayed < 3) severity = 'LOW'
    else if (daysDelayed < 7) severity = 'MEDIUM'
    else if (daysDelayed < 30) severity = 'HIGH'
    else severity = 'CRITICAL'

    // Generate impact message
    const impactMessage = targetItem
        ? `This purchase delays your ${targetItem.itemName} by ${formattedDays}.`
        : `This purchase delays your goal by ${formattedDays}.`

    return {
        daysDelayed: Math.ceil(daysDelayed),
        formattedDays,
        impactMessage,
        severity
    }
}
