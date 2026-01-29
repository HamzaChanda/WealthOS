import { prisma } from '@/lib/prisma'
import { TransactionsClient } from './TransactionsClient'

export const dynamic = 'force-dynamic'

async function getUser() {
    return prisma.user.findFirst({ orderBy: { createdAt: 'desc' } })
}

export default async function TransactionsPage() {
    const user = await getUser()
    if (!user) return <div className="main-with-sidebar p-8">Please set up your profile in the dashboard first.</div>

    const transactions = await prisma.transaction.findMany({
        where: { userId: user.id },
        orderBy: { date: 'desc' }
    })

    return <TransactionsClient userId={user.id} transactions={transactions} monthlySalary={user.monthlySalary} />
}
