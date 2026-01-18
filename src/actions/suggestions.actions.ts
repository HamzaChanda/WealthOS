'use server'

import {
    getPersonalizedSuggestions,
    getWeeklyCareerAdvice,
    calculateSkillImpactOnPurchase
} from '@/lib/ai/suggestion-engine'

export async function generateSuggestions(userId: string) {
    return getPersonalizedSuggestions(userId)
}

export async function getCareerAdvice(userId: string) {
    return getWeeklyCareerAdvice(userId)
}

export async function getSkillImpact(
    userId: string,
    skillName: string,
    salaryIncreasePercent?: number
) {
    return calculateSkillImpactOnPurchase(userId, skillName, salaryIncreasePercent)
}
