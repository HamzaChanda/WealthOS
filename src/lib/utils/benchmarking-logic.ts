/**
 * Simple benchmark simulator. In a full production app, 
 * this would fetch from a 'Market Data' API.
 */
export function calculateMarketPercentile(user: any, skills: any[]) {
    // Basic logic: Compare current CTC to industry averages for "Junior" (4 months)
    const JUNIOR_AVG_CTC = 600000; // Example for India
    const SENIOR_AVG_CTC = 2500000;

    const salaryPercentile = Math.min(99, (user.annualCTC / JUNIOR_AVG_CTC) * 50);

    // Skill Percentile: Weighted average of proficiency across categories
    const avgProficiency = skills.reduce((acc, s) => acc + s.proficiency, 0) / (skills.length || 1);
    const skillPercentile = Math.min(99, avgProficiency * 10);

    return {
        salaryPercentile: salaryPercentile.toFixed(1),
        skillPercentile: skillPercentile.toFixed(1),
        overallRank: ((salaryPercentile + skillPercentile) / 2).toFixed(1)
    };
}
