import { NextRequest, NextResponse } from 'next/server'
import {
    calculateWishlistCountdown,
    addWishlistItem,
    markWishlistItemPurchased
} from '@/actions/wishlist.actions'
import { getSkillImpact } from '@/actions/suggestions.actions'

export const dynamic = 'force-dynamic'

// GET /api/wishlist?userId=xxx
export async function GET(request: NextRequest) {
    try {
        const userId = request.nextUrl.searchParams.get('userId')

        if (!userId) {
            return NextResponse.json({ error: 'userId is required' }, { status: 400 })
        }

        const wishlist = await calculateWishlistCountdown(userId)
        return NextResponse.json(wishlist)
    } catch (error) {
        console.error('Wishlist API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// POST /api/wishlist - Add new item or calculate skill impact
export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { userId, action, ...data } = body

        if (!userId) {
            return NextResponse.json({ error: 'userId is required' }, { status: 400 })
        }

        // Calculate "What If" skill impact
        if (action === 'skillImpact') {
            const { skillName, salaryIncrease } = data
            const impact = await getSkillImpact(userId, skillName, salaryIncrease)
            return NextResponse.json(impact)
        }

        // Add new wishlist item
        const item = await addWishlistItem(userId, {
            itemName: data.itemName,
            price: parseFloat(data.price),
            priority: parseInt(data.priority) || 3,
            category: data.category || 'General'
        })

        return NextResponse.json(item)
    } catch (error) {
        console.error('Wishlist API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// PATCH /api/wishlist - Mark as purchased
export async function PATCH(request: NextRequest) {
    try {
        const { itemId } = await request.json()

        if (!itemId) {
            return NextResponse.json({ error: 'itemId is required' }, { status: 400 })
        }

        const item = await markWishlistItemPurchased(itemId)
        return NextResponse.json(item)
    } catch (error) {
        console.error('Wishlist API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
