/**
 * Calculates the arbitrage impact of a side-hustle project.
 * 
 * @param income - Amount earned from the project
 * @param hoursWorked - Time spent on the project
 * @param user - User object containing monthly salary and savings rate
 * @param targetItemPrice - Price of the primary goal item
 * @returns Object with efficiency ratio, days saved, and a productivity message.
 */
export function calculateArbitrageImpact(
    income: number,
    hoursWorked: number,
    user: any, // Using any to avoid Prisma type strictness issues in this environment
    targetItemPrice?: number
) {
    // 1. Calculate Full-Time (FT) Hourly Rate
    // Assumption: 22 working days per month, 8 hours per day = 176 hours
    const ftHourlyRate = (user.monthlySalary / 22) / 8;

    // 2. Calculate Freelance Hourly Rate
    const freelanceHourlyRate = hoursWorked > 0 ? income / hoursWorked : 0;

    // 3. Efficiency Ratio: How much better is this than your day job?
    const arbitrageRatio = ftHourlyRate > 0 ? freelanceHourlyRate / ftHourlyRate : 0;

    // 4. Progress Gain: Days cut from the goal
    // We calculate daily savings capacity: (Salary * SavingsRate%) / 30
    const savingsRate = user.targetSavingsRate || 20;
    const monthlySavingsSurplus = user.monthlySalary * (savingsRate / 100);
    const dailySavings = monthlySavingsSurplus / 30;

    const daysSaved = dailySavings > 0 ? income / dailySavings : 0;

    return {
        efficiency: arbitrageRatio.toFixed(2),
        isHighROI: arbitrageRatio > 1.5,
        daysSaved: daysSaved.toFixed(1),
        freelanceHourlyRate: freelanceHourlyRate.toFixed(2),
        ftHourlyRate: ftHourlyRate.toFixed(2),
        message: `This gig was ${arbitrageRatio.toFixed(1)}x more efficient than your day job. You just bought ${daysSaved.toFixed(1)} days of freedom.`
    };
}
