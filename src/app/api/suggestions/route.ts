import { NextRequest, NextResponse } from 'next/server'
import { generateSuggestions, getCareerAdvice } from '@/actions/suggestions.actions'

export const dynamic = 'force-dynamic'

// GET /api/suggestions?userId=xxx
export async function GET(request: NextRequest) {
    try {
        const userId = request.nextUrl.searchParams.get('userId')

        if (!userId) {
            return NextResponse.json({ error: 'userId is required' }, { status: 400 })
        }

        const suggestions = await generateSuggestions(userId)

        if (!suggestions) {
            return NextResponse.json({ error: 'Failed to generate suggestions' }, { status: 500 })
        }

        return NextResponse.json(suggestions)
    } catch (error) {
        console.error('Suggestions API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// POST /api/suggestions - Generate career advice
export async function POST(request: NextRequest) {
    try {
        const { userId, type } = await request.json()

        if (!userId) {
            return NextResponse.json({ error: 'userId is required' }, { status: 400 })
        }

        const advice = type === 'career'
            ? await getCareerAdvice(userId)
            : await generateSuggestions(userId)
        if (!advice) {
            return NextResponse.json({ error: 'Failed to generate suggestions' }, { status: 500 })
        }
        return NextResponse.json(advice)
    } catch (error) {
        console.error('Suggestions API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
