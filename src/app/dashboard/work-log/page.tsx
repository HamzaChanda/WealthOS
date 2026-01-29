import { prisma } from '@/lib/prisma'
import { WorkLogClient } from './WorkLogClient'

export const dynamic = 'force-dynamic'

async function getUser() {
    return prisma.user.findFirst({ orderBy: { createdAt: 'desc' } })
}

export default async function WorkLogPage() {
    const user = await getUser()
    if (!user) return <div className="main-with-sidebar p-8">Please set up your profile in the dashboard first.</div>

    const workLogs = await prisma.workLog.findMany({
        where: { userId: user.id },
        orderBy: { date: 'desc' },
        take: 60
    })

    return <WorkLogClient userId={user.id} workLogs={workLogs} />
}
