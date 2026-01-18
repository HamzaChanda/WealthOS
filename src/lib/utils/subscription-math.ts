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
 * Calculates the 'Annual Opportunity Cost' of a subscription.
 * Determines how many days of potential savings are consumed annually.
 */
export function calculateSubscriptionImpact(
    monthlySubAmount: number,
    user: User,
    targetItem: WishlistItem
) {
    const annualCost = monthlySubAmount * 12;

    // Monthly Savings = (Salary * Savings Rate) + Side Hustle/Fixed Savings
    const monthlySavings = (user.monthlySalary * (user.targetSavingsRate / 100)) + user.sideSavingsGoal;
    const dailySavings = monthlySavings / 30;

    // How many days of potential savings does this subscription "consume" annually?
    const daysDelayedPerYear = dailySavings > 0
        ? Math.ceil(annualCost / dailySavings)
        : 0;

    // What percentage of the target item's price does this sub represent annually?
    const percentOfGoal = targetItem.price > 0
        ? ((annualCost / targetItem.price) * 100).toFixed(1)
        : "0.0";

    return {
        annualCost,
        daysDelayedPerYear,
        percentOfGoal,
        targetName: targetItem.itemName
    };
}
