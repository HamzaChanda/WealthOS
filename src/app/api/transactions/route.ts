import { NextRequest, NextResponse } from 'next/server'
import { addTransaction, getRecentTransactions } from '@/actions/financial.actions'
import { calculateOpportunityCost } from '@/actions/wishlist.actions'
import { TransactionCategory, TransactionType } from '@/types'

export const dynamic = 'force-dynamic'

// GET /api/transactions?userId=xxx&limit=10
export async function GET(request: NextRequest) {
    try {
        const userId = request.nextUrl.searchParams.get('userId')
        const limit = parseInt(request.nextUrl.searchParams.get('limit') || '10')

        if (!userId) {
            return NextResponse.json({ error: 'userId is required' }, { status: 400 })
        }

        const transactions = await getRecentTransactions(userId, limit)
        return NextResponse.json(transactions)
    } catch (error) {
        console.error('Transactions API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// POST /api/transactions - Add a new transaction
export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { userId, amount, description, category, type, isEssential, date } = body

        if (!userId || !amount || !description || !category || !type) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const transaction = await addTransaction(userId, {
            amount: parseFloat(amount),
            description,
            category: category as TransactionCategory,
            type: type as TransactionType,
            isEssential: isEssential ?? true,
            date: date ? new Date(date) : new Date()
        })

        // Calculate opportunity cost for non-essential expenses
        let opportunityCost = null
        if (type === 'EXPENSE' && !isEssential) {
            opportunityCost = await calculateOpportunityCost(userId, parseFloat(amount))
        }

        return NextResponse.json({
            transaction,
            opportunityCost
        })
    } catch (error) {
        console.error('Transactions API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
