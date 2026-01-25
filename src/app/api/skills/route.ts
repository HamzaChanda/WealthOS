import { NextRequest, NextResponse } from 'next/server'
import { addOrUpdateSkill, getSkillProgress, logWorkDay, getWorkStats } from '@/actions/skills.actions'
import { SkillCategory, SkillStatus, LeaveType } from '@/types'

export const dynamic = 'force-dynamic'

// GET /api/skills?userId=xxx
export async function GET(request: NextRequest) {
    try {
        const userId = request.nextUrl.searchParams.get('userId')
        const type = request.nextUrl.searchParams.get('type') // 'skills' or 'work'

        if (!userId) {
            return NextResponse.json({ error: 'userId is required' }, { status: 400 })
        }

        if (type === 'work') {
            const stats = await getWorkStats(userId)
            return NextResponse.json(stats)
        }

        const skills = await getSkillProgress(userId)
        return NextResponse.json(skills)
    } catch (error) {
        console.error('Skills API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// POST /api/skills - Log skill or work
export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { userId, type, ...data } = body

        if (!userId) {
            return NextResponse.json({ error: 'userId is required' }, { status: 400 })
        }

        // Log work day
        if (type === 'work') {
            const workLog = await logWorkDay(userId, {
                date: new Date(data.date || new Date()),
                hoursWorked: parseFloat(data.hoursWorked) || 8,
                leaveType: data.leaveType as LeaveType | undefined,
                productivityScore: parseInt(data.productivityScore) || 7,
                notes: data.notes
            })
            return NextResponse.json(workLog)
        }

        // Log skill
        const skill = await addOrUpdateSkill(userId, {
            skillName: data.skillName,
            category: (data.category || 'OTHER') as SkillCategory,
            proficiency: parseInt(data.proficiency) || 1,
            hoursLearned: parseFloat(data.hoursLearned) || 0,
            status: (data.status || 'IN_PROGRESS') as SkillStatus
        })

        return NextResponse.json(skill)
    } catch (error) {
        console.error('Skills API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
