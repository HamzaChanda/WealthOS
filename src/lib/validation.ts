'use client'

import { z } from 'zod'

// ==================== TRANSACTION CATEGORY ARRAYS ====================
export const EXPENSE_CATEGORIES = [
    'FOOD', 'TRANSPORT', 'UTILITIES', 'RENT', 'ENTERTAINMENT',
    'SHOPPING', 'HEALTHCARE', 'EDUCATION', 'INVESTMENT', 'SUBSCRIPTION', 'LUXURY', 'OTHER'
] as const

export const INCOME_CATEGORIES = [
    'SALARY', 'BONUS', 'FREELANCE', 'INVESTMENT_RETURN', 'OTHER'
] as const

export const ALL_TRANSACTION_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES] as const

// ==================== SKILL ENUMS ====================
export const SKILL_CATEGORIES = [
    'FRONTEND', 'BACKEND', 'DEVOPS', 'DATABASE', 'AI_ML',
    'MOBILE', 'DESIGN', 'SOFT_SKILLS', 'MANAGEMENT', 'OTHER'
] as const

export const SKILL_STATUSES = [
    'NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'MASTERED'
] as const

// ==================== TRANSACTION SCHEMA ====================
export const transactionSchema = z.object({
    amount: z.number({ message: "Amount must be a number" })
        .positive({ message: "Amount must be positive" }),

    description: z.string({ message: "Description is required" })
        .min(1, { message: "Description is required" })
        .max(200, { message: "Description too long" }),

    category: z.enum([
        'FOOD', 'TRANSPORT', 'UTILITIES', 'RENT', 'ENTERTAINMENT',
        'SHOPPING', 'HEALTHCARE', 'EDUCATION', 'INVESTMENT', 'SUBSCRIPTION',
        'LUXURY', 'OTHER', 'SALARY', 'BONUS', 'FREELANCE', 'INVESTMENT_RETURN', 'SAVINGS'
    ], { message: "Category is required" }),

    type: z.enum(['INCOME', 'EXPENSE'], { message: "Transaction type is required" }),

    isEssential: z.boolean().default(true),

    date: z.date({ message: "Date is required" }),

    effortHours: z.number({ message: "Hours must be a number" })
        .positive({ message: "Hours must be positive" })
        .optional()
})

export type TransactionFormData = z.infer<typeof transactionSchema>

// ==================== SKILL LOG SCHEMA ====================
export const skillLogSchema = z.object({
    skillName: z.string({ message: "Skill name is required" })
        .min(1, { message: "Skill name is required" })
        .max(100, { message: "Skill name too long" }),

    category: z.enum(SKILL_CATEGORIES, { message: "Category is required" }),

    proficiency: z.number({ message: "Proficiency is required" })
        .int({ message: "Proficiency must be a whole number" })
        .min(1, { message: "Minimum level is 1" })
        .max(10, { message: "Maximum level is 10" }),

    hoursLearned: z.number({ message: "Hours must be a number" })
        .nonnegative({ message: "Hours cannot be negative" })
        .default(0),

    status: z.enum(SKILL_STATUSES, { message: "Status is required" })
})

export type SkillLogFormData = z.infer<typeof skillLogSchema>
