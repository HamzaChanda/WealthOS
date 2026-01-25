'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import bcrypt from 'bcryptjs'
import { SkillCategory, SkillStatus } from '@/types'

export interface OnboardingData {
    // Step 1: Identity
    name: string
    email: string
    password?: string
    careerLevel: string
    yearsOfExperience: number

    // Step 2: Finance
    monthlySalary: number
    annualCTC: number
    taxRate: number
    targetSavingsRate: number
    sideSavingsGoal: number

    // Step 3: Growth (Optional first wishlist item)
    topGoal?: {
        name: string
        price: number
        priority: number
    }

    // Step 4: Skills (Optional initial skills)
    initialSkills?: Array<{
        name: string
        category: SkillCategory
        proficiency: number
        status: SkillStatus
    }>
}

export async function completeOnboarding(data: OnboardingData) {
    try {
        const passwordHash = data.password ? await bcrypt.hash(data.password, 10) : 'dummy-hash'

        // Use a transaction to ensure all data is created together
        const result = await prisma.$transaction(async (tx: any) => {
            // 1. Create or Update User
            const updatePayload: any = {
                name: data.name,
                monthlySalary: data.monthlySalary,
                annualCTC: data.annualCTC,
                taxRate: data.taxRate,
                targetSavingsRate: data.targetSavingsRate,
                sideSavingsGoal: data.sideSavingsGoal,
                careerLevel: data.careerLevel,
                yearsOfExperience: data.yearsOfExperience || 0,
            }

            if (data.password) {
                updatePayload.passwordHash = passwordHash
            }

            const user = await tx.user.upsert({
                where: { email: data.email },
                update: updatePayload,
                create: {
                    name: data.name,
                    email: data.email,
                    monthlySalary: data.monthlySalary,
                    annualCTC: data.annualCTC,
                    taxRate: data.taxRate,
                    targetSavingsRate: data.targetSavingsRate,
                    sideSavingsGoal: data.sideSavingsGoal,
                    careerLevel: data.careerLevel,
                    yearsOfExperience: data.yearsOfExperience || 0,
                    passwordHash
                }
            })

            // 2. Create Wishlist Item if provided
            if (data.topGoal) {
                await tx.wishlistItem.create({
                    data: {
                        userId: user.id,
                        itemName: data.topGoal.name,
                        price: data.topGoal.price,
                        priority: data.topGoal.priority,
                        category: 'Luxury' // Default category
                    }
                })
            }

            // 3. Create Skills if provided
            if (data.initialSkills && data.initialSkills.length > 0) {
                await tx.skillLog.createMany({
                    data: data.initialSkills.map(skill => ({
                        userId: user.id,
                        skillName: skill.name,
                        category: skill.category,
                        proficiency: skill.proficiency,
                        status: skill.status
                    }))
                })
            }

            return user
        })

        revalidatePath('/dashboard')
        return { success: true, user: result }
    } catch (error) {
        console.error('Error in onboarding transaction:', error)
        return { success: false, error: 'Failed to complete onboarding' }
    }
}
