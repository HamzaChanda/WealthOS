/**
 * Calculates user rank based on industry benchmarks for their career level.
 */
export function calculateMarketStanding(annualCTC: number, skills: any[], startDate?: Date | null) {
    const effectiveStartDate = startDate || new Date(); // Fallback to now if null
    // Benchmark: Junior Dev (0-1 year) industry average
    const JUNIOR_AVG = 650000;

    // 1. Salary Percentile
    const salaryPercentile = Math.min(99, (annualCTC / JUNIOR_AVG) * 50);

    // 2. Skill Percentile (Weighted average of proficiency)
    const avgProficiency = skills.reduce((acc: number, s: any) => acc + s.proficiency, 0) / (skills.length || 1);
    const skillPercentile = Math.min(99, avgProficiency * 10);

    const overallRank = (salaryPercentile + skillPercentile) / 2;

    // 3. Experience Calculation (Dynamic)
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - effectiveStartDate.getTime());
    const diffMonths = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30)));

    let experienceLabel = diffMonths === 1 ? "1 month" : `${diffMonths} months`;
    if (diffMonths >= 12) {
        const years = (diffMonths / 12).toFixed(1);
        experienceLabel = years === '1.0' ? "1 year" : `${years} years`;
    }

    return {
        percentile: overallRank.toFixed(1),
        salaryPercentile: salaryPercentile.toFixed(1),
        skillPercentile: skillPercentile.toFixed(1),
        grade: overallRank > 90 ? 'S' : overallRank > 75 ? 'A' : 'B',
        label: overallRank > 90 ? 'Top Tier' : 'High Potential',
        experienceLabel
    };
}
