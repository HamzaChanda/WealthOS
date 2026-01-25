'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { navItems } from '@/config/navigation'
import { Settings, LayoutGrid } from 'lucide-react'
import { CommandGrid } from './CommandGrid'

export function MobileNav() {
    const pathname = usePathname()
    const [isGridOpen, setIsGridOpen] = useState(false)

    // Hide dock on entry pages and onboarding
    const hideDock = ['/login', '/signup', '/dashboard/setup'].includes(pathname)
    if (hideDock) return null

    // Select specific focus items for the minimalist dock: Command, Flow, Goals, Intel
    const dockItems = [
        navItems[0], // Command
        navItems[1], // Flow
        navItems[3], // Goals
        navItems[7], // Intel (Analytics)
    ]

    return (
        <>
            <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-[95%] max-w-md perspective-1000">
                <div className="premium-glass rounded-[2.5rem] border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.6)] p-2 backdrop-blur-3xl bg-zinc-950/40">
                    <nav className="flex items-center justify-between relative px-2">
                        {dockItems.map(item => {
                            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
                            const Icon = item.icon

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="relative flex-1 flex flex-col items-center justify-center h-16"
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="dockActivePill"
                                            className={cn(
                                                "absolute inset-x-1 inset-y-1 rounded-3xl z-0",
                                                "bg-gradient-to-br opacity-10",
                                                item.gradient
                                            )}
                                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                        />
                                    )}

                                    <motion.div
                                        whileTap={{
                                            scale: 1.25,
                                            z: 50,
                                            transition: { type: "spring", stiffness: 400, damping: 10 }
                                        }}
                                        className="relative z-10 flex flex-col items-center justify-center gap-1"
                                    >
                                        <Icon className={cn(
                                            "w-5 h-5 transition-all duration-300",
                                            isActive ? "text-white scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" : "text-zinc-500"
                                        )} strokeWidth={isActive ? 2.5 : 2} />

                                        {isActive && (
                                            <motion.span
                                                initial={{ opacity: 0, scale: 0.8 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="text-[7px] font-black uppercase tracking-[0.2em] text-white/90 whitespace-nowrap"
                                            >
                                                {item.label}
                                            </motion.span>
                                        )}

                                        {isActive && (
                                            <motion.div
                                                layoutId="activeDot"
                                                className="w-1 h-1 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)] mt-0.5"
                                            />
                                        )}
                                    </motion.div>
                                </Link>
                            )
                        })}

                        {/* Neural Launcher Icon */}
                        <button
                            onClick={() => setIsGridOpen(true)}
                            className="relative flex-1 flex flex-col items-center justify-center h-16"
                        >
                            <motion.div
                                whileTap={{
                                    scale: 1.25,
                                    z: 50,
                                    transition: { type: "spring", stiffness: 400, damping: 10 }
                                }}
                                className="relative z-10 flex flex-col items-center justify-center"
                            >
                                <div className={cn(
                                    "w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-300",
                                    isGridOpen ? "bg-white/20 text-white" : "text-zinc-500"
                                )}>
                                    <LayoutGrid className="w-5 h-5" strokeWidth={2} />
                                </div>
                            </motion.div>
                        </button>

                        <div className="w-[1px] h-8 bg-white/10 mx-1" />

                        <Link
                            href="/dashboard/settings"
                            className="relative flex-1 flex flex-col items-center justify-center h-16"
                        >
                            {pathname === '/dashboard/settings' && (
                                <motion.div
                                    layoutId="dockActivePill"
                                    className="absolute inset-x-1 inset-y-1 rounded-3xl z-0 bg-white/5"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                />
                            )}
                            <motion.div
                                whileTap={{
                                    scale: 1.25,
                                    z: 50,
                                    transition: { type: "spring", stiffness: 400, damping: 10 }
                                }}
                                className="relative z-10 flex flex-col items-center justify-center gap-1"
                            >
                                <Settings className={cn(
                                    "w-5 h-5 transition-all duration-300",
                                    pathname === '/dashboard/settings' ? "text-white scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" : "text-zinc-500"
                                )} strokeWidth={pathname === '/dashboard/settings' ? 2.5 : 2} />

                                {pathname === '/dashboard/settings' && (
                                    <motion.span
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="text-[7px] font-black uppercase tracking-[0.2em] text-white/90 whitespace-nowrap"
                                    >
                                        Setup
                                    </motion.span>
                                )}

                                {pathname === '/dashboard/settings' && (
                                    <motion.div
                                        layoutId="activeDot"
                                        className="w-1 h-1 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)] mt-0.5"
                                    />
                                )}
                            </motion.div>
                        </Link>
                    </nav>
                </div>
            </div>

            <CommandGrid
                isOpen={isGridOpen}
                onClose={() => setIsGridOpen(false)}
                currentPath={pathname}
            />
        </>
    )
}
