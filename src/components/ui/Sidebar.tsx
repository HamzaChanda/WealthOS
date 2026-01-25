'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import {
    LayoutDashboard,
    Wallet,
    ShoppingBag,
    Zap,
    Briefcase,
    BarChart3,
    Settings,
    Target,
    Map,
    LogOut
} from 'lucide-react'
import { cn } from '@/lib/utils'

import { navItems } from '@/config/navigation'
import { logoutAction } from '@/actions/user.actions'
import { useRouter } from 'next/navigation'

export function Sidebar() {
    const pathname = usePathname()
    const router = useRouter()

    const handleLogout = async () => {
        await logoutAction()
        router.push('/login')
    }

    return (
        <aside className="fixed left-0 top-0 h-full w-16 bg-zinc-950/90 backdrop-blur-xl border-r border-white/5 z-50 hidden lg:flex flex-col py-4">
            {/* Logo */}
            <Link href="/dashboard" className="flex justify-center mb-6 group">
                <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-emerald-500 blur-xl opacity-40 group-hover:opacity-70 transition-opacity duration-500 rounded-2xl scale-150" />
                    <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                        <span className="text-white font-black text-lg">W</span>
                    </div>
                </div>
            </Link>

            {/* Divider */}
            <div className="mx-4 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-4" />

            {/* Navigation */}
            <nav className="flex-1 flex flex-col items-center gap-2 px-2">
                {navItems.map(item => {
                    const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
                    const Icon = item.icon

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="relative group"
                        >
                            {/* Tooltip */}
                            <div className="absolute left-full ml-3 px-3 py-1.5 rounded-lg bg-zinc-900/95 border border-white/10 opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 whitespace-nowrap z-50 shadow-xl">
                                <span className="text-xs font-bold text-white">{item.label}</span>
                                <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-2 h-2 bg-zinc-900/95 border-l border-b border-white/10 rotate-45" />
                            </div>

                            {/* Icon Button */}
                            <motion.div
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                className={cn(
                                    "w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 relative overflow-hidden",
                                    isActive
                                        ? `bg-gradient-to-br ${item.gradient} shadow-lg`
                                        : "bg-white/5 hover:bg-white/10"
                                )}
                            >
                                {/* Glow effect for active */}
                                {isActive && (
                                    <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} blur-xl opacity-50`} />
                                )}
                                <Icon className={cn(
                                    "w-5 h-5 relative z-10",
                                    isActive ? "text-white" : "text-zinc-500 group-hover:text-white"
                                )} strokeWidth={1.5} />
                            </motion.div>

                            {/* Active dot indicator */}
                            {isActive && (
                                <motion.div
                                    layoutId="activeDot"
                                    className="absolute -right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white"
                                />
                            )}
                        </Link>
                    )
                })}
            </nav>

            {/* Divider */}
            <div className="mx-4 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-4" />

            {/* Bottom Actions (Settings & Logout) */}
            <div className="flex flex-col items-center gap-4 mb-2">
                <Link href="/dashboard/settings" className="relative group">
                    <div className="absolute left-full ml-3 px-3 py-1.5 rounded-lg bg-zinc-900/95 border border-white/10 opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 whitespace-nowrap z-50 shadow-xl">
                        <span className="text-xs font-bold text-white">Settings</span>
                        <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-2 h-2 bg-zinc-900/95 border-l border-b border-white/10 rotate-45" />
                    </div>
                    <motion.div
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        className="w-11 h-11 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all"
                    >
                        <Settings className="w-5 h-5 text-zinc-500 group-hover:text-white" strokeWidth={1.5} />
                    </motion.div>
                </Link>

                <button
                    onClick={handleLogout}
                    className="relative group"
                >
                    <div className="absolute left-full ml-3 px-3 py-1.5 rounded-lg bg-rose-900/95 border border-rose-500/20 opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 whitespace-nowrap z-50 shadow-xl">
                        <span className="text-xs font-bold text-white">Lock Vault</span>
                        <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-2 h-2 bg-rose-900/95 border-l border-b border-rose-500/20 rotate-45" />
                    </div>
                    <motion.div
                        whileHover={{ scale: 1.1, backgroundColor: 'rgba(244, 63, 94, 0.1)' }}
                        whileTap={{ scale: 0.95 }}
                        className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center transition-all"
                    >
                        <LogOut className="w-5 h-5 text-zinc-500 group-hover:text-rose-400" strokeWidth={1.5} />
                    </motion.div>
                </button>
            </div>
        </aside>
    )
}
