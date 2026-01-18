import { prisma } from '@/lib/prisma'
import { SkillsClient } from './SkillsClient'

async function getUser() {
    return prisma.user.findFirst({ orderBy: { createdAt: 'desc' } })
}

export default async function SkillsPage() {
    const user = await getUser()
    if (!user) return <div className="main-with-sidebar p-8">Please set up your profile in the dashboard first.</div>

    const skills = await prisma.skillLog.findMany({
        where: { userId: user.id },
        orderBy: { lastUpdated: 'desc' }
    })

    return <SkillsClient userId={user.id} skills={skills} />
}
