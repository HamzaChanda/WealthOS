'use client'

import React from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { navItems } from '@/config/navigation'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CommandGridProps {
    isOpen: boolean
    onClose: () => void
    currentPath: string
}

export function CommandGrid({ isOpen, onClose, currentPath }: CommandGridProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[200] flex flex-col items-center justify-center p-6 bg-black/60 backdrop-blur-3xl"
                >
                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-10 right-10 p-4 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                    >
                        <X className="w-6 h-6 text-white" />
                    </button>

                    <div className="w-full max-w-lg space-y-12">
                        {/* Header */}
                        <div className="text-center space-y-2">
                            <motion.h2
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-4xl font-black text-white tracking-tighter"
                            >
                                Neural <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">Launcher</span>
                            </motion.h2>
                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em]"
                            >
                                Tap to Deploy • Hold to Switch
                            </motion.p>
                        </div>

                        {/* Grid */}
                        <div className="grid grid-cols-3 gap-6">
                            {navItems.map((item, idx) => {
                                const Icon = item.icon
                                const isActive = currentPath === item.href

                                return (
                                    <motion.div
                                        key={item.href}
                                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        transition={{ delay: 0.1 + (idx * 0.05) }}
                                    >
                                        <Link
                                            href={item.href}
                                            onClick={onClose}
                                            className="group relative flex flex-col items-center gap-3 p-4 rounded-3xl transition-all"
                                        >
                                            <div className={cn(
                                                "w-16 h-16 rounded-[2rem] flex items-center justify-center transition-all duration-500 border border-white/5 shadow-2xl group-hover:scale-110 group-active:scale-95",
                                                isActive
                                                    ? `bg-gradient-to-br ${item.gradient} border-white/20 shadow-indigo-500/20`
                                                    : "bg-white/5 hover:bg-white/10"
                                            )}>
                                                <Icon className={cn(
                                                    "w-7 h-7 transition-all duration-300",
                                                    isActive ? "text-white" : "text-zinc-500 group-hover:text-white"
                                                )} strokeWidth={isActive ? 2.5 : 2} />
                                            </div>
                                            <span className={cn(
                                                "text-[9px] font-black uppercase tracking-[0.2em] transition-colors",
                                                isActive ? "text-white" : "text-zinc-500 group-hover:text-white"
                                            )}>
                                                {item.label}
                                            </span>
                                        </Link>
                                    </motion.div>
                                )
                            })}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
