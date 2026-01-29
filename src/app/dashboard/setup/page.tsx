import { prisma } from '@/lib/prisma'
import { getPrimaryUser } from '@/actions/user.actions'
import SetupClient from './SetupClient'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function SetupPage() {
    const { user } = await getPrimaryUser()

    if (!user) {
        redirect('/signup')
    }

    const [skills, wishlist] = await Promise.all([
        prisma.skillLog.findMany({ where: { userId: user.id } }),
        prisma.wishlistItem.findMany({
            where: { userId: user.id, isPurchased: false },
            orderBy: { priority: 'asc' },
            take: 1
        })
    ])

    return (
        <SetupClient
            user={user}
            initialSkills={skills}
            initialGoal={wishlist[0]}
        />
    )
}
