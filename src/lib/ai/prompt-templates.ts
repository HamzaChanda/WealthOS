import { TransactionCategory, SkillCategory, SkillStatus } from '@prisma/client'

interface UserFinancialContext {
    monthlySalary: number
    annualCTC: number
    savingsRate: number
    avgMonthlySpending: number
    topSpendingCategories: { category: TransactionCategory; amount: number }[]
    luxurySpendingPercentage: number
}

interface UserCareerContext {
    careerLevel: string
    skills: {
        name: string
        category: SkillCategory
        proficiency: number
        status: SkillStatus
        hoursLearned: number
    }[]
    avgProductivityScore: number
    daysWorkedThisMonth: number
    estimatedMarketValue: number
}

interface UserGoalsContext {
    topWishlistItem: { name: string; price: number; estimatedDays: number } | null
    savingsGoalProgress: number
    skillsInProgress: number
    skillsCompleted: number
}

export function generateWeeklySuggestionPrompt(
    financial: UserFinancialContext,
    career: UserCareerContext,
    goals: UserGoalsContext
): string {
    return `You are a personal financial and career advisor. Analyze the following data and provide actionable weekly advice.

## USER FINANCIAL PROFILE
- Monthly Salary: ₹${financial.monthlySalary.toLocaleString()}
- Annual CTC: ₹${financial.annualCTC.toLocaleString()}
- Target Savings Rate: ${financial.savingsRate}%
- Average Monthly Spending: ₹${financial.avgMonthlySpending.toLocaleString()}
- Luxury Spending: ${financial.luxurySpendingPercentage.toFixed(1)}% of total
- Top Spending Categories:
${financial.topSpendingCategories.map(c => `  - ${c.category}: ₹${c.amount.toLocaleString()}`).join('\n')}

## CAREER PROFILE
- Current Level: ${career.careerLevel}
- Estimated Market Value: ₹${career.estimatedMarketValue.toLocaleString()}
- Productivity Score: ${career.avgProductivityScore}/10
- Days Worked This Month: ${career.daysWorkedThisMonth}

## SKILLS INVENTORY
${career.skills.length > 0
            ? career.skills.map(s => `- ${s.name} (${s.category}): ${s.proficiency}/10, ${s.status}, ${s.hoursLearned}hrs`).join('\n')
            : '- No skills logged yet'}

## GOALS PROGRESS
- Top Wishlist Item: ${goals.topWishlistItem
            ? `${goals.topWishlistItem.name} (₹${goals.topWishlistItem.price}) - ${goals.topWishlistItem.estimatedDays} days away`
            : 'None set'}
- Savings Goal Progress: ${goals.savingsGoalProgress}%
- Skills In Progress: ${goals.skillsInProgress}
- Skills Completed: ${goals.skillsCompleted}

## ANALYSIS REQUIRED
Based on the above data, provide:

1. **Spending Analysis**: Is spending aligned with income? Identify concerning patterns.

2. **Skill-Spending Correlation**: 
   - If luxury spending is high (>15%) AND skill completion is low, recommend specific MERN stack projects.
   - If skill growth is strong and spending is controlled, acknowledge the balance.

3. **Market Value Opportunity**:
   - Suggest 2-3 specific skills that could increase market value by 10-15%.
   - Recommend specific courses, projects, or certifications.

4. **Goal Acceleration Tips**:
   - Specific actions to reach wishlist items faster
   - Trade-offs between current spending and goal achievement

5. **Weekly Action Items**:
   - 3 specific, measurable actions for this week
   - Mix of financial and career development tasks

FORMAT YOUR RESPONSE AS JSON:
{
  "weeklyInsight": "One-sentence summary",
  "spendingAnalysis": {
    "status": "HEALTHY | CAUTION | ALERT",
    "message": "Detailed analysis",
    "recommendations": ["rec1", "rec2"]
  },
  "careerGrowth": {
    "status": "ACCELERATING | STEADY | STAGNANT",
    "message": "Detailed analysis",
    "suggestedSkills": [{"skill": "name", "reason": "why", "potentialImpact": "X%"}],
    "suggestedProjects": [{"project": "name", "description": "what to build", "skills": ["skill1"]}]
  },
  "goalProgress": {
    "onTrack": true/false,
    "message": "Analysis",
    "accelerationTips": ["tip1", "tip2"]
  },
  "weeklyActions": [
    {"action": "specific action", "category": "FINANCIAL | CAREER | BOTH", "priority": "HIGH | MEDIUM"}
  ],
  "motivationalNote": "Encouraging message"
}`
}

export function generateOpportunityCostMessage(
    expenseAmount: number,
    expenseCategory: string,
    wishlistItemName: string,
    daysDelayed: number
): string {
    return `Generate a brief, motivating message about this spending decision:

- Expense: ₹${expenseAmount} on ${expenseCategory}
- Impact: Delays "${wishlistItemName}" by ${daysDelayed} days

The message should:
1. Be non-judgmental but thought-provoking
2. Frame the trade-off clearly
3. Be max 2 sentences
4. End with a reflective question

Example: "This dinner delayed your MacBook goal by 4 days. Worth it for the experience, or would you rather have 4 extra days closer to your goal?"`
}

export function generateProjectSuggestionPrompt(
    currentSkills: { name: string; proficiency: number }[],
    targetIncome: number,
    currentIncome: number
): string {
    const incomeGap = targetIncome - currentIncome

    return `Suggest 3 portfolio projects for a developer with these skills:

${currentSkills.map(s => `- ${s.name}: ${s.proficiency}/10`).join('\n')}

Target: Increase income from ₹${currentIncome.toLocaleString()} to ₹${targetIncome.toLocaleString()} (gap: ₹${incomeGap.toLocaleString()})

For each project:
1. Project name and type
2. Key technologies
3. Estimated time to complete
4. How it demonstrates market-valuable skills
5. Portfolio impact score (1-10)

Focus on MERN stack projects showcasing:
- Real-time features (WebSockets, SSE)
- API design and integration
- State management at scale
- Performance optimization

Format as JSON array.`
}

export function generateSkillRoadmapPrompt(
    currentLevel: string,
    currentSkills: string[],
    targetRole: string
): string {
    return `Create a 90-day skill roadmap for:

Current Level: ${currentLevel}
Target Role: ${targetRole}
Existing Skills: ${currentSkills.join(', ')}

Provide:
1. Weekly learning goals
2. Specific resources (courses, docs, tutorials)
3. Practice project milestones
4. Expected market value increase per milestone

Format as a weekly breakdown with clear, actionable items.`
}
