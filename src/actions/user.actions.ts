'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import bcrypt from 'bcryptjs'
import { encrypt, getSession } from '@/lib/auth'
import { cookies } from 'next/headers'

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
    const session = await getSession()
    if (!session) return { success: false, user: null }

    const user = await prisma.user.findUnique({
        where: { id: session.userId }
    })

    if (user) {
        // --- Neural Geo-Intelligence (Every Session) ---
        const { headers } = require('next/headers')
        const headerData = await headers()
        const ip = headerData.get('x-forwarded-for')?.split(',')[0] || headerData.get('x-real-ip') || '127.0.0.1'

        const geo = await resolveGeoIntelligence(ip, headerData)

        if ((user as any).lastIp !== geo.ip || (user as any).lastState !== geo.state) {
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    lastIp: geo.ip,
                    lastLocation: geo.location,
                    lastState: geo.state
                }
            })
        }
    }

    return { success: !!user, user }
}

/**
 * High-fidelity Geo-IP Detection with fallback for local dev
 */
async function resolveGeoIntelligence(ip: string, headers: any) {
    const country = headers.get('x-vercel-ip-country')
    const state = headers.get('x-vercel-ip-country-region')
    const city = headers.get('x-vercel-ip-city')

    // If Vercel headers are present, use them
    if (country && country !== 'Unknown') {
        const location = city ? `${city}, ${country}` : country
        return { ip, country, state: state || 'Unknown', city, location }
    }

    // Fallback to external IP-API if platform headers are missing (Local Dev / Other Clouds)
    try {
        // Skip local loopbacks
        if (ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1') {
            return { ip, country: 'Localhost', state: 'Neural Nexus', city: 'Dev', location: 'Local Development Environment' }
        }

        const res = await fetch(`http://ip-api.com/json/${ip}?fields=status,message,country,regionName,city`)
        const data = await res.json()

        if (data.status === 'success') {
            const location = data.city ? `${data.city}, ${data.country}` : data.country
            return {
                ip,
                country: data.country || 'Unknown',
                state: data.regionName || 'Unknown',
                city: data.city || '',
                location: location || 'Unknown'
            }
        }
    } catch (e) {
        console.error('Geo-Resolution Fallback Connection Error:', e)
    }

    return { ip, country: 'Unknown', state: 'Unknown', city: '', location: 'Unknown' }
}

export async function signupAction(data: {
    name: string,
    email: string,
    key: string,
    role: string,
    monthlySalary?: number,
    annualCTC?: number,
    taxRate?: number,
    targetSavingsRate?: number,
    sideSavingsGoal?: number,
    yearsOfExperience?: number
}) {
    try {
        const { name, email, key, role } = data
        const existingUser = await prisma.user.findUnique({ where: { email } })
        if (existingUser) return { success: false, error: 'Identity Already Exists' }

        const passwordHash = await bcrypt.hash(key, 10)

        // Capture Geo-Intelligence
        const { headers } = require('next/headers')
        const headerData = await headers()
        const ip = headerData.get('x-forwarded-for')?.split(',')[0] || headerData.get('x-real-ip') || '127.0.0.1'

        const geo = await resolveGeoIntelligence(ip, headerData)

        const user = await prisma.user.create({
            data: {
                name,
                email,
                passwordHash,
                monthlySalary: data.monthlySalary || 0,
                annualCTC: data.annualCTC || 0,
                taxRate: data.taxRate || 0,
                targetSavingsRate: data.targetSavingsRate || 20,
                sideSavingsGoal: data.sideSavingsGoal || 0,
                careerLevel: role || 'Junior',
                yearsOfExperience: data.yearsOfExperience || 0,
                estimatedMarketValue: 0,
                lastIp: geo.ip,
                lastLocation: geo.location,
                lastState: geo.state
            }
        })

        // Create Session
        const expires = new Date(Date.now() + 120 * 60 * 1000) // 2 hours
        const session = await encrypt({ userId: user.id, email: user.email, expires })

        const cookieStore = await cookies()
        cookieStore.set("session", session, { expires, httpOnly: true })

        return { success: true }
    } catch (error) {
        console.error('Signup Error:', error)
        return { success: false, error: 'Identity Creation Failed' }
    }
}

export async function loginAction(email: string, key: string) {
    try {
        const user = await prisma.user.findUnique({ where: { email } })
        if (!user) return { success: false, error: 'Invalid Identity' }

        const isMatch = await bcrypt.compare(key, user.passwordHash)
        if (!isMatch) return { success: false, error: 'Invalid Identity' }

        // Create Session
        const expires = new Date(Date.now() + 120 * 60 * 1000) // 2 hours
        const session = await encrypt({ userId: user.id, email: user.email, expires })

        // Update Geo-Intelligence on Login
        const { headers } = require('next/headers')
        const headerData = await headers()
        const ip = headerData.get('x-forwarded-for')?.split(',')[0] || headerData.get('x-real-ip') || '127.0.0.1'

        const geo = await resolveGeoIntelligence(ip, headerData)

        await prisma.user.update({
            where: { id: user.id },
            data: {
                lastIp: geo.ip,
                lastLocation: geo.location,
                lastState: geo.state
            }
        })

        const cookieStore = await cookies()
        cookieStore.set("session", session, { expires, httpOnly: true })

        return { success: true }
    } catch (error) {
        console.error('Login Error:', error)
        return { success: false, error: 'Security Engine Failure' }
    }
}

export async function logoutAction() {
    const cookieStore = await cookies()
    cookieStore.delete("session")
    revalidatePath('/')
    return { success: true }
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
    yearsOfExperience: number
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
                yearsOfExperience: userData.yearsOfExperience,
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
