/**
 * Calculates Tax Savings based on 80C investments
 * Standard Limit for India: ₹1,50,000
 */
export function calculateTaxSavings(investedAmount: number, taxRate: number = 20) {
    const LIMIT = 150000;
    const effectiveInvestment = Math.min(investedAmount, LIMIT);
    const annualTaxSaved = (effectiveInvestment * taxRate) / 100;

    return {
        totalInvested: investedAmount,
        limitReachedPercent: (LIMIT > 0) ? (effectiveInvestment / LIMIT) * 100 : 0,
        annualTaxSaved,
        monthlyTakeHomeIncrease: annualTaxSaved / 12,
        remainingLimit: Math.max(0, LIMIT - investedAmount)
    };
}
