import { Suspense } from 'react'
import { RoadmapClient } from './RoadmapClient'
import { getCareerRoadmap } from '@/actions/roadmap.actions'
import { getWealthProjection } from '@/actions/projection.actions'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export default async function RoadmapPage() {
    const user = await prisma.user.findFirst({
        orderBy: { createdAt: 'desc' }
    })

    if (!user) redirect('/dashboard/setup')

    const [roadmapData, wealthProjection] = await Promise.all([
        getCareerRoadmap(user.id),
        getWealthProjection(user.id)
    ])

    return (
        <div className="min-h-screen bg-[#050505] text-white p-6 md:p-12">
            <Suspense fallback={<div>Loading Roadmap...</div>}>
                <RoadmapClient
                    userId={user.id}
                    roadmapData={roadmapData}
                    wealthProjection={wealthProjection}
                />
            </Suspense>
        </div>
    )
}
