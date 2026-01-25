'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { TransactionCategory, TransactionType } from '@/types'
import { calculateWishlistCountdown } from './wishlist.actions'

export interface CSVTransaction {
    date: Date
    description: string
    amount: number
    type: TransactionType
    category?: TransactionCategory
    isEssential?: boolean
}

const CATEGORY_KEYWORDS: Record<string, TransactionCategory> = {
    'uber': 'TRANSPORT',
    'ola': 'TRANSPORT',
    'zomato': 'FOOD',
    'swiggy': 'FOOD',
    'starbucks': 'FOOD',
    'blinkit': 'FOOD',
    'amazon': 'SHOPPING',
    'flipkart': 'SHOPPING',
    'netflix': 'SUBSCRIPTION',
    'spotify': 'SUBSCRIPTION',
    'recharge': 'UTILITIES',
    'bill': 'UTILITIES',
    'rent': 'RENT',
    'salary': 'SALARY',
    'bonus': 'BONUS'
}

function autoCategorize(description: string, type: TransactionType): TransactionCategory {
    const desc = description.toLowerCase()

    // Check keywords
    for (const [kw, cat] of Object.entries(CATEGORY_KEYWORDS)) {
        if (desc.includes(kw)) return cat
    }

    // Fallbacks
    return type === 'INCOME' ? 'OTHER' : 'LUXURY' // Default expenses to luxury to force "Opportunity Cost" visibility
}

export async function importTransactions(userId: string, transactions: CSVTransaction[]) {
    try {
        const result = await prisma.$transaction(
            transactions.map(t => {
                const category = t.category || autoCategorize(t.description, t.type)
                return prisma.transaction.create({
                    data: {
                        userId,
                        amount: t.amount,
                        description: t.description,
                        category: category as any,
                        type: t.type,
                        date: t.date,
                        isEssential: t.isEssential ?? (category !== 'LUXURY' && category !== 'ENTERTAINMENT')
                    }
                })
            })
        )

        revalidatePath('/dashboard')

        // Trigger wishlist update
        await calculateWishlistCountdown(userId);
        revalidatePath('/dashboard/wishlist');

        return { success: true, count: result.length }
    } catch (error) {
        console.error('Error importing transactions:', error)
        return { success: false, error: 'Failed to import transactions' }
    }
}
