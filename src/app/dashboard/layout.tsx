import { Sidebar } from '@/components/ui/Sidebar'
import { MobileNav } from '@/components/ui/MobileNav'
import { InstallPWA } from '@/components/ui/InstallPWA'
import { GestureSwitcher } from '@/components/ui/GestureSwitcher'

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-background">
            <Sidebar />
            <div className="pb-20 lg:pb-0">
                <GestureSwitcher>
                    {children}
                </GestureSwitcher>
            </div>
            <MobileNav />
            <InstallPWA />
        </div>
    )
}
