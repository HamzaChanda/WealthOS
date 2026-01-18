'use server'

import { prisma } from '@/lib/prisma'

// Indian Income Tax Slabs (FY 2024-25)
const OLD_REGIME_SLABS = [
    { min: 0, max: 250000, rate: 0 },
    { min: 250001, max: 500000, rate: 0.05 },
    { min: 500001, max: 1000000, rate: 0.20 },
    { min: 1000001, max: Infinity, rate: 0.30 }
]

const NEW_REGIME_SLABS = [
    { min: 0, max: 300000, rate: 0 },
    { min: 300001, max: 700000, rate: 0.05 },
    { min: 700001, max: 1000000, rate: 0.10 },
    { min: 1000001, max: 1200000, rate: 0.15 },
    { min: 1200001, max: 1500000, rate: 0.20 },
    { min: 1500001, max: Infinity, rate: 0.30 }
]

// Tax-saving investment limits
const TAX_LIMITS = {
    SECTION_80C: 150000,    // PPF, ELSS, LIC, etc.
    SECTION_80D_SELF: 25000, // Health insurance - self
    SECTION_80D_PARENTS: 50000, // Health insurance - parents (senior)
    NPS_80CCD1B: 50000,     // Additional NPS contribution
    HRA_MAX_PERCENT: 0.50,  // 50% of basic for metro cities
    STANDARD_DEDUCTION: 50000
}

export interface TaxInvestment {
    id: string
    section: string
    name: string
    amount: number
    limit: number
    description: string
    priority: 'HIGH' | 'MEDIUM' | 'LOW'
    suggestedAmount: number
    potentialSaving: number
}

export interface TaxOptimizationPlan {
    annualCTC: number
    taxableIncome: number
    oldRegimeTax: number
    newRegimeTax: number
    recommendedRegime: 'OLD' | 'NEW'
    regimeSavings: number
    totalDeductions: number
    maxPossibleDeductions: number
    utilizationPercent: number
    investments: TaxInvestment[]
    totalPotentialSavings: number
    monthlyImpact: number
}

function calculateTax(income: number, slabs: typeof OLD_REGIME_SLABS): number {
    let tax = 0
    let remaining = income

    for (const slab of slabs) {
        if (remaining <= 0) break
        const taxableInSlab = Math.min(remaining, slab.max - slab.min + 1)
        tax += taxableInSlab * slab.rate
        remaining -= taxableInSlab
    }

    // Add 4% cess
    tax = tax * 1.04

    return Math.round(tax)
}

export async function getTaxOptimizationPlan(userId: string): Promise<TaxOptimizationPlan> {
    const user = await prisma.user.findUnique({
        where: { id: userId }
    })

    if (!user) throw new Error('User not found')

    const annualCTC = user.annualCTC
    const basicSalary = annualCTC * 0.4 // Assuming 40% is basic

    // Get current financial year dates (April 1 to March 31)
    const now = new Date()
    const fyStartYear = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1
    const fyStart = new Date(fyStartYear, 3, 1) // April 1
    const fyEnd = new Date(fyStartYear + 1, 2, 31) // March 31

    // Fetch investment transactions for current FY
    const investments = await prisma.transaction.findMany({
        where: {
            userId,
            category: 'INVESTMENT',
            type: 'EXPENSE',
            date: { gte: fyStart, lte: fyEnd }
        }
    })

    // Calculate existing investments by parsing descriptions
    // In production, you'd have a dedicated investments table with section tags
    let existing80C = 0
    let existing80D = 0
    let existingNPS = 0

    investments.forEach((inv: any) => {
        const desc = inv.description.toLowerCase()
        if (desc.includes('nps') || desc.includes('pension')) {
            existingNPS += inv.amount
        } else if (desc.includes('health') || desc.includes('insurance') || desc.includes('80d')) {
            existing80D += inv.amount
        } else if (desc.includes('elss') || desc.includes('ppf') || desc.includes('lic') ||
            desc.includes('80c') || desc.includes('tax saving') || desc.includes('ssy')) {
            existing80C += inv.amount
        }
    })

    // Cap to limits
    existing80C = Math.min(existing80C, TAX_LIMITS.SECTION_80C)
    existing80D = Math.min(existing80D, TAX_LIMITS.SECTION_80D_SELF + TAX_LIMITS.SECTION_80D_PARENTS)
    existingNPS = Math.min(existingNPS, TAX_LIMITS.NPS_80CCD1B)

    const existingHRA = 0 // HRA is typically claimed via employer, not tracked here

    // Calculate deductions
    const available80C = TAX_LIMITS.SECTION_80C - existing80C
    const available80D = TAX_LIMITS.SECTION_80D_SELF + TAX_LIMITS.SECTION_80D_PARENTS - existing80D
    const availableNPS = TAX_LIMITS.NPS_80CCD1B - existingNPS

    // Calculate HRA exemption (simplified - assuming 50% of basic for metro)
    const maxHRA = basicSalary * TAX_LIMITS.HRA_MAX_PERCENT
    const availableHRA = maxHRA - existingHRA

    // Calculate taxable income for both regimes
    const grossIncome = annualCTC

    // Old Regime: Standard Deduction + 80C + 80D + NPS + HRA
    const oldRegimeDeductions = TAX_LIMITS.STANDARD_DEDUCTION + existing80C + existing80D + existingNPS + existingHRA
    const oldRegimeTaxableIncome = Math.max(0, grossIncome - oldRegimeDeductions)
    const oldRegimeTax = calculateTax(oldRegimeTaxableIncome, OLD_REGIME_SLABS)

    // New Regime: Only Standard Deduction
    const newRegimeDeductions = 75000 // New regime standard deduction (FY 2024-25)
    const newRegimeTaxableIncome = Math.max(0, grossIncome - newRegimeDeductions)
    const newRegimeTax = calculateTax(newRegimeTaxableIncome, NEW_REGIME_SLABS)

    // Calculate with MAX deductions for old regime
    const maxOldRegimeDeductions = TAX_LIMITS.STANDARD_DEDUCTION +
        TAX_LIMITS.SECTION_80C +
        TAX_LIMITS.SECTION_80D_SELF +
        TAX_LIMITS.SECTION_80D_PARENTS +
        TAX_LIMITS.NPS_80CCD1B

    const maxOptimizedTaxableIncome = Math.max(0, grossIncome - maxOldRegimeDeductions)
    const maxOptimizedTax = calculateTax(maxOptimizedTaxableIncome, OLD_REGIME_SLABS)

    const recommendedRegime = maxOptimizedTax < newRegimeTax ? 'OLD' : 'NEW'
    const regimeSavings = Math.abs(oldRegimeTax - newRegimeTax)

    // Build investment suggestions
    const suggestions: TaxInvestment[] = []

    if (available80C > 0) {
        const saving = available80C * 0.30 // 30% tax bracket saving
        suggestions.push({
            id: '80c-elss',
            section: 'Section 80C',
            name: 'ELSS Mutual Funds',
            amount: existing80C,
            limit: TAX_LIMITS.SECTION_80C,
            description: 'Tax-saving equity funds with 3-year lock-in. Best for wealth creation.',
            priority: 'HIGH',
            suggestedAmount: Math.min(available80C, 100000),
            potentialSaving: Math.round(Math.min(available80C, 100000) * 0.30)
        })

        suggestions.push({
            id: '80c-ppf',
            section: 'Section 80C',
            name: 'Public Provident Fund',
            amount: 0,
            limit: TAX_LIMITS.SECTION_80C,
            description: 'Safe government-backed savings with 7.1% guaranteed returns.',
            priority: 'MEDIUM',
            suggestedAmount: Math.min(available80C - 100000, 50000),
            potentialSaving: Math.round(Math.min(available80C - 100000, 50000) * 0.30)
        })
    }

    if (available80D > 0) {
        suggestions.push({
            id: '80d-health',
            section: 'Section 80D',
            name: 'Health Insurance',
            amount: existing80D,
            limit: TAX_LIMITS.SECTION_80D_SELF + TAX_LIMITS.SECTION_80D_PARENTS,
            description: 'Medical insurance for self and parents. Essential protection.',
            priority: 'HIGH',
            suggestedAmount: available80D,
            potentialSaving: Math.round(available80D * 0.30)
        })
    }

    if (availableNPS > 0) {
        suggestions.push({
            id: 'nps',
            section: 'Section 80CCD(1B)',
            name: 'National Pension System',
            amount: existingNPS,
            limit: TAX_LIMITS.NPS_80CCD1B,
            description: 'Additional ₹50K deduction beyond 80C. Great for retirement.',
            priority: 'MEDIUM',
            suggestedAmount: availableNPS,
            potentialSaving: Math.round(availableNPS * 0.30)
        })
    }

    // Calculate totals
    const totalPotentialSavings = suggestions.reduce((sum: number, inv: TaxInvestment) => sum + inv.potentialSaving, 0)
    const totalDeductions = existing80C + existing80D + existingNPS
    const maxPossibleDeductions = TAX_LIMITS.SECTION_80C + TAX_LIMITS.SECTION_80D_SELF + TAX_LIMITS.SECTION_80D_PARENTS + TAX_LIMITS.NPS_80CCD1B
    const utilizationPercent = Math.round((totalDeductions / maxPossibleDeductions) * 100)

    return {
        annualCTC,
        taxableIncome: recommendedRegime === 'OLD' ? oldRegimeTaxableIncome : newRegimeTaxableIncome,
        oldRegimeTax,
        newRegimeTax,
        recommendedRegime,
        regimeSavings,
        totalDeductions,
        maxPossibleDeductions,
        utilizationPercent,
        investments: suggestions.filter((i: TaxInvestment) => i.suggestedAmount > 0),
        totalPotentialSavings,
        monthlyImpact: Math.round(totalPotentialSavings / 12)
    }
}
