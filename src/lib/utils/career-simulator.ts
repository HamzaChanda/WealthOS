interface User {
    monthlySalary: number
    targetSavingsRate: number
    sideSavingsGoal: number
}

interface WishlistItem {
    price: number
    itemName: string
}

/**
 * Simulates how a projected salary increase (from skill mastery) 
 * reduces the waiting time for a high-priority wishlist item.
 */
export function simulatePurchaseAcceleration(
    user: User,
    targetItem: WishlistItem,
    projectedIncreasePercent: number = 15
) {
    const monthlySalary = user.monthlySalary || 0;
    const savingsRate = user.targetSavingsRate / 100;

    // 1. Current Velocity
    // Daily savings = (Monthly Savings from Salary + Monthly Side Goal) / 30
    const currentMonthlySavings = (monthlySalary * savingsRate) + user.sideSavingsGoal;
    const currentDaysToGoal = currentMonthlySavings > 0
        ? Math.ceil(targetItem.price / (currentMonthlySavings / 30))
        : 999; // Fallback if no savings

    // 2. Projected Velocity (After Skill Mastery)
    const projectedSalary = monthlySalary * (1 + (projectedIncreasePercent / 100));
    const projectedMonthlySavings = (projectedSalary * savingsRate) + user.sideSavingsGoal;
    const projectedDaysToGoal = projectedMonthlySavings > 0
        ? Math.ceil(targetItem.price / (projectedMonthlySavings / 30))
        : 999;

    const daysSaved = Math.max(0, currentDaysToGoal - projectedDaysToGoal);

    return {
        currentDays: currentDaysToGoal,
        projectedDays: projectedDaysToGoal,
        daysSaved,
        projectedSalary: projectedSalary.toFixed(2),
        accelerationPercentage: currentDaysToGoal > 0
            ? ((daysSaved / currentDaysToGoal) * 100).toFixed(1)
            : "0.0"
    };
}
