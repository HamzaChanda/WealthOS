import { prisma } from '@/lib/prisma'
import { AnalyticsClient } from './AnalyticsClient'

export const dynamic = 'force-dynamic'

async function getUser() {
    return prisma.user.findFirst({ orderBy: { createdAt: 'desc' } })
}

export default async function AnalyticsPage() {
    const user = await getUser()
    if (!user) return <div className="main-with-sidebar p-8">Please set up your profile in the dashboard first.</div>

    // Fetch data for analytics
    const transactions = await prisma.transaction.findMany({
        where: { userId: user.id },
        orderBy: { date: 'asc' }
    })

    const skills = await prisma.skillLog.findMany({
        where: { userId: user.id }
    })

    const workLogs = await prisma.workLog.findMany({
        where: { userId: user.id },
        orderBy: { date: 'desc' }
    })

    return (
        <AnalyticsClient
            transactions={transactions}
            skills={skills}
            workLogs={workLogs}
            monthlySalary={user.monthlySalary ?? 0}
            taxRate={user.taxRate ?? 0}
        />
    )
}
