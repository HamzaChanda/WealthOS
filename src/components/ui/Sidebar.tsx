'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    Wallet,
    ShoppingBag,
    BookOpen,
    Briefcase,
    BarChart3,
    Settings,
    Sparkles,
    DollarSign
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Logo } from '@/components/ui/Logo'

const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/transactions', label: 'Transactions', icon: Wallet },
    { href: '/dashboard/budget', label: 'Budget', icon: DollarSign },
    { href: '/dashboard/wishlist', label: 'Wishlist', icon: ShoppingBag },
    { href: '/dashboard/skills', label: 'Skills', icon: BookOpen },
    { href: '/dashboard/work-log', label: 'Work Log', icon: Briefcase },
    { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
]

export function Sidebar() {
    const pathname = usePathname()

    return (
        <aside className="sidebar-slim group">
            {/* Logo */}
            <div className="px-2.5 py-3 mb-6 relative group/logo">
                <Link href="/dashboard" className="flex items-center gap-3">
                    <div className="relative">
                        <div className="absolute inset-0 bg-indigo-500 blur-[6px] opacity-20 group-hover/logo:opacity-50 transition-opacity duration-500" />
                        <div className="relative w-9 h-9 rounded-xl bg-zinc-900/50 flex items-center justify-center shadow-lg border border-white/5 group-hover/logo:scale-105 transition-transform duration-300">
                            <Logo size={20} />
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <span className="sidebar-label font-bold text-sm tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-400 group-hover/logo:from-emerald-400 group-hover/logo:to-cyan-400 transition-all duration-300">Wealth OS</span>
                        <span className="sidebar-label text-[10px] text-slate-500 font-medium tracking-widest uppercase">Premium</span>
                    </div>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 px-2">
                {navItems.map(item => {
                    const isActive = pathname === item.href
                    const Icon = item.icon

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-2 px-2 py-2.5 rounded-lg transition-all duration-200",
                                isActive
                                    ? "bg-accent text-foreground"
                                    : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                            )}
                        >
                            <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                            <span className="sidebar-label text-sm">{item.label}</span>
                        </Link>
                    )
                })}
            </nav>

            {/* Settings */}
            <div className="p-2 border-t border-border">
                <Link
                    href="/dashboard/settings"
                    className="flex items-center gap-2 px-2 py-2.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-all"
                >
                    <Settings className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span className="sidebar-label text-sm">Settings</span>
                </Link>
            </div>
        </aside>
    )
}
