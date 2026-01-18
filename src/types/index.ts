// Local type definitions to bypass Prisma client regeneration issues
export type TransactionCategory =
    | 'SALARY' | 'BONUS' | 'FREELANCE' | 'INVESTMENT_RETURN'
    | 'FOOD' | 'TRANSPORT' | 'UTILITIES' | 'RENT' | 'ENTERTAINMENT'
    | 'SHOPPING' | 'HEALTHCARE' | 'EDUCATION' | 'INVESTMENT' | 'SAVINGS'
    | 'LUXURY' | 'SUBSCRIPTION' | 'OTHER'

export type TransactionType = 'INCOME' | 'EXPENSE'

export type SkillCategory =
    | 'FRONTEND' | 'BACKEND' | 'DEVOPS' | 'DATABASE' | 'CLOUD'
    | 'AI_ML' | 'MOBILE' | 'DESIGN' | 'SOFT_SKILLS' | 'MANAGEMENT'
    | 'ENGINEERING_PRACTICES' | 'OTHER'

export type SkillStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'MASTERED'

export type LeaveType = 'SICK' | 'CASUAL' | 'VACATION' | 'WORK_FROM_HOME' | 'HOLIDAY'

export type SuggestionType =
    | 'SKILL_RECOMMENDATION' | 'SPENDING_ALERT' | 'SAVINGS_TIP'
    | 'CAREER_ADVICE' | 'PROJECT_SUGGESTION'

export type TaskType = 'PROJECT' | 'LEARNING' | 'SIDE_HUSTLE' | 'OPEN_SOURCE'

// ==================== USER TYPES ====================
export interface UserProfile {
    id: string
    email: string
    name: string
    phone?: string
    monthlySalary: number
    annualCTC: number
    targetSavingsRate: number
    sideSavingsGoal: number
    careerLevel: string
    estimatedMarketValue: number
}

// ==================== FINANCIAL TYPES ====================
export interface SafeToSpendResult {
    monthlySalary: number
    sideSavingsGoal: number
    fixedExpenses: number
    safeToSpend: number
    dailyBudget: number
    daysRemaining: number
    spentThisMonth: number
    remainingBudget: number
    budgetUsedPercentage: number
}

export interface TransactionInput {
    amount: number
    description: string
    category: TransactionCategory
    type: TransactionType
    isEssential: boolean
    projectId?: string
    effortHours?: number
    date?: Date
}

export interface Transaction {
    id: string
    userId: string
    amount: number
    description: string
    category: TransactionCategory
    type: TransactionType
    isEssential: boolean
    projectId?: string | null
    effortHours?: number | null
    date: Date
    createdAt: Date
}

export interface SpendingBreakdown {
    category: TransactionCategory
    amount: number
    percentage: number
    isEssential: boolean
}

// ==================== WISHLIST TYPES ====================
export interface WishlistCalculation {
    itemId: string
    itemName: string
    price: number
    priority: number
    estimatedDays: number
    estimatedDate: Date
    dailyNetSavings: number
    progressPercentage: number
}

export interface OpportunityCostResult {
    transactionAmount: number
    daysDelayed: number
    affectedWishlistItems: {
        itemName: string
        daysDelayed: number
        newEstimatedDate: Date
    }[]
}

export interface WishlistInput {
    itemName: string
    price: number
    priority: number
    category: string
    targetDate?: Date
}

// ==================== SKILL TYPES ====================
export interface SkillValueProjection {
    currentMarketValue: number
    projectedMarketValue: number
    percentageIncrease: number
    timeToGoalWithRaise: number
    timeToGoalWithoutRaise: number
    daysSaved: number
    recommendations: string[]
}

export interface SkillInput {
    skillName: string
    category: SkillCategory
    proficiency: number
    hoursLearned: number
    status: SkillStatus
}

export interface SkillProgress {
    id: string
    skillName: string
    category: SkillCategory
    proficiency: number
    hoursLearned: number
    status: SkillStatus
    marketValueImpact: number
    potentialSalaryIncrease: number
}

// ==================== WORK LOG TYPES ====================
export interface WorkLogInput {
    date: Date
    hoursWorked: number
    leaveType?: LeaveType
    isHalfDay?: boolean
    productivityScore: number
    notes?: string
    taskTitle?: string
    taskType?: TaskType
}

export interface WorkStats {
    daysWorkedThisMonth: number
    totalDaysThisMonth: number
    avgProductivityScore: number
    attendancePercentage: number
    leavesTaken: number
}

// ==================== DASHBOARD TYPES ====================
export interface FinancialHealthMetrics {
    safeToSpend: SafeToSpendResult
    spendingBreakdown: SpendingBreakdown[]
    savingsGoalProgress: number
    luxurySpendingPercentage: number
    trend: 'up' | 'down' | 'stable'
}

export interface CareerVelocityMetrics {
    skillProjection: SkillValueProjection
    workStats: WorkStats
    skillsInProgress: number
    skillsCompleted: number
    trend: 'accelerating' | 'steady' | 'stagnant'
}

export interface DashboardData {
    financial: FinancialHealthMetrics
    career: CareerVelocityMetrics
    wishlist: WishlistCalculation[]
    recentTransactions: {
        id: string
        description: string
        amount: number
        category: TransactionCategory
        date: Date
    }[]
    latestSuggestion: {
        type: SuggestionType
        title: string
        content: string
        priority: string
    } | null
}

// ==================== AI SUGGESTION TYPES ====================
export interface WeeklySuggestionResponse {
    weeklyInsight: string
    spendingAnalysis: {
        status: 'HEALTHY' | 'CAUTION' | 'ALERT'
        message: string
        recommendations: string[]
    }
    careerGrowth: {
        status: 'ACCELERATING' | 'STEADY' | 'STAGNANT'
        message: string
        suggestedSkills: {
            skill: string
            reason: string
            potentialImpact: string
        }[]
        suggestedProjects: {
            project: string
            description: string
            skills: string[]
        }[]
    }
    goalProgress: {
        onTrack: boolean
        message: string
        accelerationTips: string[]
    }
    weeklyActions: {
        action: string
        category: 'FINANCIAL' | 'CAREER' | 'BOTH'
        priority: 'HIGH' | 'MEDIUM' | 'LOW'
    }[]
    motivationalNote: string
}

// ==================== CHART DATA TYPES ====================
// ==================== ROADMAP TYPES ====================
export interface RoadmapNode {
    id: string
    name: string
    category: SkillCategory
    status: 'MASTERED' | 'IN_PROGRESS' | 'LOCKED' | 'RECOMMENDED'
    prerequisites: string[]
    salaryUplift: number
    level: number
    description: string
    progress: number // 0-100
}

export interface RoadmapData {
    nodes: RoadmapNode[]
    totalPotentialUplift: number
    nextHighImpactSkill: RoadmapNode | null
}

export interface ProjectionPoint {
    month: string
    netWorth: number
    salary: number
    isMilestone?: boolean
    milestoneName?: string
}

export interface SimulationScenario {
    id: string
    name: string
    points: ProjectionPoint[]
    params: SimulationParams
}

export interface WealthProjectionData {
    points: ProjectionPoint[]
    simulatedPoints?: ProjectionPoint[]
    scenarios?: SimulationScenario[]
    totalGrowth: number
    projectedEndBalance: number
}

export interface SimulationEvent {
    id: string
    name: string
    amount: number
    monthIndex: number // 0-11
}

export interface SimulationParams {
    monthlySpendAdjustment: number // positive for more spending, negative for less
    oneTimeEvents: SimulationEvent[]
}

export interface ChartDataPoint {
    date: string
    value: number
    label?: string
}

export interface CorrelationData {
    date: string
    savings: number
    skillHours: number
}
