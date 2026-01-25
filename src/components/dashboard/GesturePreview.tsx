'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutDashboard, Wallet, Target, ShoppingBag, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

export function GesturePreview() {
    const [isGestureActive, setIsGestureActive] = useState(false)
    const [selectedIndex, setSelectedIndex] = useState(0)

    const previewItems = [
        { label: 'Command', icon: LayoutDashboard, gradient: 'from-indigo-500 to-violet-600' },
        { label: 'Flow', icon: Wallet, gradient: 'from-emerald-500 to-teal-600' },
        { label: 'Budget', icon: Target, gradient: 'from-amber-500 to-orange-600' },
        { label: 'Goals', icon: ShoppingBag, gradient: 'from-pink-500 to-rose-600' },
        { label: 'Skills', icon: Zap, gradient: 'from-cyan-500 to-blue-600' },
    ]

    useEffect(() => {
        const interval = setInterval(() => {
            setIsGestureActive(true)
            setTimeout(() => {
                let current = 0
                const scrubInterval = setInterval(() => {
                    setSelectedIndex(current)
                    current++
                    if (current >= previewItems.length) {
                        clearInterval(scrubInterval)
                        setTimeout(() => {
                            setIsGestureActive(false)
                        }, 500)
                    }
                }, 400)
            }, 500)
        }, 6000)

        return () => clearInterval(interval)
    }, [])

    return (
        <div className="relative w-full aspect-video bg-zinc-950 rounded-2xl border border-white/5 overflow-hidden flex items-center justify-center group pointer-events-none">
            {/* Mock Dashboard Content */}
            <motion.div
                animate={{
                    scale: isGestureActive ? 0.85 : 1,
                    filter: isGestureActive ? 'brightness(0.5)' : 'brightness(1)'
                }}
                className="w-full h-full p-4 space-y-4"
            >
                <div className="flex gap-4">
                    <div className="h-20 w-full bg-white/5 rounded-2xl" />
                    <div className="h-20 w-full bg-white/5 rounded-2xl" />
                </div>
                <div className="h-32 w-full bg-white/5 rounded-2xl" />
                <div className="grid grid-cols-2 gap-4">
                    <div className="h-20 bg-white/5 rounded-2xl" />
                    <div className="h-20 bg-white/5 rounded-2xl" />
                </div>
            </motion.div>

            {/* Gesture UI Overlay */}
            <AnimatePresence>
                {isGestureActive && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="absolute inset-0 z-10 flex flex-col items-center justify-center"
                    >
                        <div className="flex items-center gap-4 px-6 py-8 bg-black/60 backdrop-blur-3xl rounded-[2.5rem] border border-white/10">
                            {previewItems.map((item, idx) => {
                                const Icon = item.icon
                                const isFocused = idx === selectedIndex

                                return (
                                    <motion.div
                                        key={item.label}
                                        animate={{
                                            scale: isFocused ? 1.4 : 1,
                                            opacity: isFocused ? 1 : 0.4,
                                            y: isFocused ? -8 : 0
                                        }}
                                        className="flex flex-col items-center gap-2"
                                    >
                                        <div className={cn(
                                            "w-10 h-10 rounded-xl flex items-center justify-center",
                                            isFocused ? `bg-gradient-to-br ${item.gradient} shadow-xl` : "bg-white/5"
                                        )}>
                                            <Icon className={cn(
                                                "w-5 h-5",
                                                isFocused ? "text-white" : "text-zinc-500"
                                            )} />
                                        </div>
                                    </motion.div>
                                )
                            })}
                        </div>
                        <div className="mt-8 text-[8px] font-black uppercase tracking-[0.4em] text-white/40">
                            Simulated Gesture Active
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Instruction Callout */}
            <div className="absolute top-4 left-4 flex flex-col gap-1">
                <span className="text-[10px] font-black text-white uppercase tracking-widest">Tutorial Preview</span>
                <span className="text-[8px] text-zinc-500 max-w-[140px]">Hold anywhere to zoom out, then slide left/right to scrub tabs.</span>
            </div>
        </div>
    )
}
