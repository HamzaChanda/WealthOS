'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import bcrypt from 'bcryptjs'

// ... existing imports ...

export async function getUserProfile(email: string) {
    try {
        const user = await prisma.user.findUnique({
            where: { email }
        })
        return { success: true, user }
    } catch (error) {
        console.error('Error fetching user profile:', error)
        return { success: false, error: 'Failed to fetch profile' }
    }
}

export async function getPrimaryUser() {
    const user = await prisma.user.findFirst({ orderBy: { createdAt: 'desc' } })
    return { success: !!user, user }
}

export async function createUserProfile(data: {
    name: string
    email: string
    password?: string
    monthlySalary: number
    annualCTC: number
    taxRate: number
    targetSavingsRate: number
    sideSavingsGoal: number
    careerLevel: string
    estimatedMarketValue: number
    // Advanced Settings
    paydayDate?: number
    deductUnpaidLeaves?: boolean
    halfDayFactor?: number
    autoCreditSalary?: boolean
    confirmPassword?: string
}) {
    try {
        const { password, confirmPassword, ...userData } = data
        const passwordHash = password ? await bcrypt.hash(password, 10) : undefined

        const updateData: any = { ...userData }
        if (passwordHash) {
            updateData.passwordHash = passwordHash
        }

        const user = await prisma.user.upsert({
            where: { email: data.email },
            update: updateData,
            create: {
                name: userData.name,
                email: userData.email,
                monthlySalary: userData.monthlySalary,
                annualCTC: userData.annualCTC,
                taxRate: userData.taxRate,
                targetSavingsRate: userData.targetSavingsRate,
                sideSavingsGoal: userData.sideSavingsGoal,
                careerLevel: userData.careerLevel,
                estimatedMarketValue: userData.estimatedMarketValue,
                paydayDate: userData.paydayDate ?? 1,
                deductUnpaidLeaves: userData.deductUnpaidLeaves ?? false,
                halfDayFactor: userData.halfDayFactor ?? 0.5,
                autoCreditSalary: userData.autoCreditSalary ?? false,
                passwordHash: passwordHash || 'dummy-hash'
            }
        })

        revalidatePath('/dashboard')
        return { success: true, user }
    } catch (error) {
        console.error('Error creating/updating user profile:', error)
        return { success: false, error: 'Failed to create/update profile' }
    }
}
