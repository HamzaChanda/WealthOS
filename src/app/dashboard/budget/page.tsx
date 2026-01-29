import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { getBudgets, getBudgetSummary } from '@/actions/budget.actions'
import { BudgetClient } from './BudgetClient'

export const dynamic = 'force-dynamic'

export default async function BudgetPage() {
    const user = await prisma.user.findFirst({
        orderBy: { createdAt: 'desc' }
    })

    if (!user) redirect('/dashboard/setup')

    const budgets = await getBudgets(user.id)
    const summary = await getBudgetSummary(user.id)

    return (
        <BudgetClient
            userId={user.id}
            budgets={budgets}
            summary={summary}
        />
    )
}
