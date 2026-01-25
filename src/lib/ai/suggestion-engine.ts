'use server'

import { GoogleGenerativeAI } from "@google/generative-ai"
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { getStartOfMonth } from '@/lib/utils'
import { AISuggestionSchema, AISuggestion } from "./schemas"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

interface UserData {
    salary: number
    targetSavings: number
    skills: string[]
    recentExpenses: { category: string; amount: number }[]
    wishlistItem: string
    itemPrice: number
    subscriptionLeaks: { name: string; annualCost: number; daysDelayed: number }[]
    requiredMonthlySavings?: number
    targetDate?: Date
    currentDailyNetSavings: number
    netLiquidity: number // Assets - Current Month Deficit
}

interface SuggestionResponse {
    projectSuggestion: {
        name: string
        description: string
        skills: string[]
        estimatedHours: number
        marketValueIncrease: string
    }
    savingTip: {
        tip: string
        potentialSavings: number
    }
    studyHoursToEarn: number
    motivationalMessage: string
}

import { getSubscriptionLeakageReport } from "@/actions/subscription.actions"
import { getDailyNetSavings } from "@/actions/wishlist.actions"

export async function getPersonalizedSuggestions(userId: string): Promise<AISuggestion | null> {
    try {
        // Fetch user data
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                skillLogs: true,
                wishlist: { where: { isPurchased: false }, orderBy: { priority: 'asc' }, take: 1 }
            }
        })

        if (!user) throw new Error("User not found")

        const dailyNetSavings = await getDailyNetSavings(userId)

        // Get recent expenses with essential/discretionary breakdown
        const startOfMonth = getStartOfMonth()
        const expenses = await prisma.transaction.findMany({
            where: { userId, type: 'EXPENSE', date: { gte: startOfMonth } }
        })

        const expensesByCategory = expenses.reduce((acc: any, e: any) => {
            acc[e.category] = (acc[e.category] || 0) + e.amount
            return acc
        }, {} as Record<string, number>)

        const recentExpenses = Object.entries(expensesByCategory).map(([category, amount]) => ({
            category,
            amount: amount as number
        }))

        // NEW: Calculate essential vs discretionary expenses for realistic AI context
        const essentialCategories = ['RENT', 'UTILITIES', 'FOOD', 'HEALTHCARE', 'TRANSPORT']
        const essentialExpenses = expenses
            .filter((e: any) => e.isEssential === true || essentialCategories.includes(e.category))
            .reduce((sum: number, e: any) => sum + e.amount, 0)
        const discretionaryExpenses = expenses
            .filter((e: any) => !e.isEssential && !essentialCategories.includes(e.category))
            .reduce((sum: number, e: any) => sum + e.amount, 0)

        // Fetch Subscription Leaks
        const subReport = await getSubscriptionLeakageReport(userId)
        const subscriptionLeaks = subReport?.detailedLeaks.map((l: any) => ({
            name: l.name,
            annualCost: l.annualCost,
            daysDelayed: l.daysDelayedPerYear
        })) || []

        const topWishlistItem = user.wishlist[0]
        const skills = user.skillLogs.map((s: any) => s.skillName)

        // Calculate Net Salary for AI context
        const now = new Date()
        // startOfMonth is already defined above at line 49
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        const daysInMonth = endOfMonth.getDate()
        const baseSalary = user.monthlySalary ?? 0
        const taxRate = user.taxRate ?? 0
        const afterTaxSalary = baseSalary * (1 - taxRate / 100)

        const workLogs = await prisma.workLog.findMany({
            where: { userId: user.id, date: { gte: startOfMonth, lte: endOfMonth } }
        })

        const dailyRate = afterTaxSalary / daysInMonth
        const leaveUnits = workLogs.reduce((acc: number, log: any) => {
            if (log.leaveType && log.leaveType !== 'WORK_FROM_HOME' && log.leaveType !== 'HOLIDAY') {
                return acc + (log.isHalfDay ? 0.5 : 1)
            }
            return acc
        }, 0)

        const monthlyNetSalary = Math.max(0, afterTaxSalary - (leaveUnits * dailyRate))

        const userData: UserData = {
            salary: monthlyNetSalary,
            targetSavings: user.sideSavingsGoal,
            skills,
            recentExpenses,
            wishlistItem: topWishlistItem?.itemName || 'Not set',
            itemPrice: topWishlistItem?.price || 0,
            subscriptionLeaks,
            requiredMonthlySavings: (topWishlistItem as any)?.requiredMonthlySavings,
            targetDate: topWishlistItem?.targetDate || undefined,
            currentDailyNetSavings: dailyNetSavings,
            netLiquidity: (topWishlistItem as any)?.liquidBalance // This was added to the return object in my previous step but let me verify. Actually, calculateWishlistCountdown returns several things.
        }

        // Call Gemini API
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

        // Calculate realistic discretionary income after essential living costs
        const netDiscretionaryIncome = Math.max(0, monthlyNetSalary - essentialExpenses - user.sideSavingsGoal)

        const prompt = `
Act as a Senior Career Coach and Financial Advisor for a MERN stack developer.

User Profile:
- Current Monthly Salary: ₹${userData.salary.toLocaleString()}
- Monthly Savings Goal: ₹${userData.targetSavings.toLocaleString()}
- Current Skills: ${userData.skills.length > 0 ? userData.skills.join(", ") : "No skills logged yet"}
- Recent Monthly Expenses: ${JSON.stringify(userData.recentExpenses)}
- Active Subscription Leaks: ${JSON.stringify(userData.subscriptionLeaks)}
- Top Wishlist Item: ${userData.wishlistItem} (Cost: ₹${userData.itemPrice.toLocaleString()})
- Target Date: ${userData.targetDate ? userData.targetDate.toLocaleDateString() : 'Auto-calculated'}
- Required Monthly Savings for Target: ₹${(userData.requiredMonthlySavings || 0).toLocaleString()}
- Current Actual Monthly Savings Capacity: ₹${(userData.currentDailyNetSavings * 30).toLocaleString()}
- Current Month Status: ${userData.currentDailyNetSavings < 0 ? 'DEFICIT (Overspending)' : 'SURPLUS'}

**REALISTIC FINANCIAL CONTEXT (IMPORTANT):**
- Essential Living Expenses This Month: ₹${essentialExpenses.toLocaleString()} (Rent, Utilities, Food, Healthcare, Transport)
- Discretionary/Luxury Expenses: ₹${discretionaryExpenses.toLocaleString()}
- Net Discretionary Income (After Essentials & Savings Goal): ₹${netDiscretionaryIncome.toLocaleString()}
- Living Expense Ratio: ${userData.salary > 0 ? Math.round((essentialExpenses / userData.salary) * 100) : 0}% of salary goes to essentials

⚠️ REALITY CHECK: A person CANNOT allocate their entire salary to wishlist items. They need money for rent, food, utilities, and other essential costs. Base your suggestions on the NET DISCRETIONARY INCOME, not the full salary.

Based on this data, provide actionable and PRACTICAL advice:

1. **Project Suggestion**: Suggest ONE specific technical MERN stack project that will:
   - Help learn a new skill to increase market value
   - Be completable in 2-4 weeks
   - Show tangible results for portfolio
   - If they are short on their monthly savings target OR in a deficit, suggest how this skill project can help them get a freelance gig or a raise to bridge that specific gap.

2. **Saving Tip**: Give ONE specific, actionable tip on how to save money this month based on their spending patterns.

3. **Study Hours Calculation**: Calculate how many hours of focused study/work (assuming ₹500/hour freelance rate) would "earn" their wishlist item.

4. **Motivation & Reality Check**: Provide a short, personalized motivational message. 
   - CRITICAL: If they are in a deficit (Actual Monthly Savings < 0) or behind on their ${userData.wishlistItem} target (Required > Actual), give a "BRUTALLY HONEST reality check". 
   - Explain that their current spending habits make the goal ARCHITECTURALLY IMPOSSIBLE without more income or drastically lower expenses.
   - Point back to the Project Suggestion as the primary solution.

IMPORTANT: Return ONLY a valid JSON object in this exact format (no markdown, no code blocks):
{
  "projectSuggestion": {
    "name": "Project Name",
    "description": "Brief description of what to build",
    "skills": ["skill1", "skill2"],
    "estimatedHours": 40,
    "marketValueIncrease": "10-15%"
  },
  "savingTip": {
    "tip": "Specific actionable tip",
    "potentialSavings": 2000
  },
  "studyHoursToEarn": 180,
  "motivationalMessage": "Personalized motivational message"
}
`

        const result = await model.generateContent(prompt)
        const responseText = result.response.text()

        try {
            const jsonMatch = responseText.match(/\{[\s\S]*\}/)
            const rawJson = jsonMatch ? JSON.parse(jsonMatch[0]) : null

            if (!rawJson) throw new Error("No JSON found in AI response")

            const suggestion = AISuggestionSchema.parse(rawJson)

            // Save to database with proper error handling
            try {
                const savedSuggestion = await prisma.aISuggestion.create({
                    data: {
                        userId,
                        type: 'PROJECT_SUGGESTION',
                        title: suggestion.projectSuggestion.name,
                        content: JSON.stringify(suggestion),
                        priority: 'HIGH',
                        context: { userData: userData as any },
                        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                    }
                })
                console.log('[AI Suggestion] Successfully saved to DB:', savedSuggestion.id)
            } catch (dbError) {
                console.error('[AI Suggestion] Failed to save to database:', dbError)
                // Continue returning the suggestion even if DB save fails
            }

            revalidatePath('/')
            return suggestion
        } catch (parseError) {
            console.error('[AI Suggestion] Schema Validation Failed:', parseError)
            return null
        }
    } catch (error) {
        console.error('Error generating suggestions:', error)
        return null
    }
}

export async function getWeeklyCareerAdvice(userId: string) {
    try {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                skillLogs: true,
                workLogs: { take: 30, orderBy: { date: 'desc' } }
            }
        })

        if (!user) throw new Error("User not found")

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

        const skillsData = user.skillLogs.map((s: any) => ({
            name: s.skillName,
            proficiency: s.proficiency,
            hours: s.hoursLearned,
            status: s.status
        }))

        const avgProductivity = user.workLogs.length > 0
            ? user.workLogs.reduce((sum: number, w: any) => sum + w.productivityScore, 0) / user.workLogs.length
            : 0

        const prompt = `
Act as a Senior Tech Career Coach.

Developer Profile:
- Career Level: ${user.careerLevel}
- Current CTC: ₹${user.annualCTC.toLocaleString()}
- Skills: ${JSON.stringify(skillsData)}
- Average Productivity Score: ${avgProductivity.toFixed(1)}/10
- Days Worked This Month: ${user.workLogs.filter((w: any) => !w.leaveType).length}

Provide a weekly career development plan:

1. Identify skill gaps based on current market demand for MERN developers
2. Suggest 3 specific learning goals for this week
3. Estimate potential salary increase if they master suggested skills
4. Recommend one networking or portfolio-building action

Return as JSON:
{
  "skillGaps": ["gap1", "gap2"],
  "weeklyGoals": [
    {"goal": "description", "timeRequired": "2 hours", "priority": "HIGH"}
  ],
  "potentialSalaryIncrease": "15-20%",
  "networkingAction": "Specific action to take",
  "progressAssessment": "Current career trajectory assessment"
}
`

        const result = await model.generateContent(prompt)
        const responseText = result.response.text()

        const jsonMatch = responseText.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0])
        }

        return null
    } catch (error) {
        console.error('Error generating career advice:', error)
        return null
    }
}

// "What If" scenario - Calculate purchase acceleration with skill completion
export async function calculateSkillImpactOnPurchase(
    userId: string,
    skillName: string,
    estimatedSalaryIncreasePercent: number = 15
) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            wishlist: { where: { isPurchased: false }, orderBy: { priority: 'asc' }, take: 1 }
        }
    })

    if (!user || !user.wishlist[0]) return null

    const topItem = user.wishlist[0]

    // Current calculations
    const currentMonthlySavings = user.monthlySalary * (user.targetSavingsRate / 100)
    const currentDailyRate = currentMonthlySavings / 30
    const currentDaysToGoal = Math.ceil(topItem.price / currentDailyRate)

    // Projected calculations with raise
    const projectedMonthlySalary = user.monthlySalary * (1 + estimatedSalaryIncreasePercent / 100)
    const projectedMonthlySavings = projectedMonthlySalary * (user.targetSavingsRate / 100)
    const projectedDailyRate = projectedMonthlySavings / 30
    const projectedDaysToGoal = Math.ceil(topItem.price / projectedDailyRate)

    const daysSaved = currentDaysToGoal - projectedDaysToGoal

    return {
        skillName,
        estimatedSalaryIncrease: `${estimatedSalaryIncreasePercent}%`,
        itemName: topItem.itemName,
        currentDaysToGoal,
        projectedDaysToGoal,
        daysSaved,
        message: `If you master "${skillName}" and increase your CTC by ${estimatedSalaryIncreasePercent}%, you will be able to buy "${topItem.itemName}" ${daysSaved} days sooner!`
    }
}
