import { getPrimaryUser } from '@/actions/user.actions'
import SettingsClient from './SettingsClient'
import { redirect } from 'next/navigation'

export default async function SettingsPage() {
    const { user } = await getPrimaryUser()

    if (!user) {
        redirect('/dashboard/setup')
    }

    return <SettingsClient user={user} />
}
