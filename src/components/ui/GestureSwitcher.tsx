'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { navItems } from '@/config/navigation'
import { cn } from '@/lib/utils'

interface GestureSwitcherProps {
    children: React.ReactNode
}

export function GestureSwitcher({ children }: GestureSwitcherProps) {
    const router = useRouter()
    const pathname = usePathname()
    const [isEnabled, setIsEnabled] = useState(false)
    const [isGestureActive, setIsGestureActive] = useState(false)
    const [selectedIndex, setSelectedIndex] = useState(-1)
    const longPressTimer = useRef<NodeJS.Timeout | null>(null)
    const containerRef = useRef<HTMLDivElement>(null)

    // Check preference with real-time sync
    useEffect(() => {
        const checkPreference = () => {
            const storedPref = localStorage.getItem('gesture_nav_enabled')
            setIsEnabled(storedPref === null ? true : storedPref === 'true')
        }

        checkPreference()

        // 1. Listen for changes in other tabs
        window.addEventListener('storage', checkPreference)

        // 2. Listen for custom event from settings page
        window.addEventListener('gestureSettingsUpdated', checkPreference)

        // 3. Polling fallback for absolute reliability
        const interval = setInterval(checkPreference, 1000)

        return () => {
            window.removeEventListener('storage', checkPreference)
            window.removeEventListener('gestureSettingsUpdated', checkPreference)
            clearInterval(interval)
        }
    }, [])

    // Smooth motion for the zoom effect
    const scale = useSpring(1, { stiffness: 300, damping: 30 })

    const isEntryPage = ['/login', '/signup', '/dashboard/setup'].includes(pathname)

    const handleTouchStart = (e: React.TouchEvent) => {
        if (!isEnabled || isEntryPage) return
        // Only trigger on mobile/tablet
        if (window.innerWidth >= 1024) return

        longPressTimer.current = setTimeout(() => {
            setIsGestureActive(true)

            // Find current index to start scrubbing from
            const currentIdx = navItems.findIndex(item => item.href === pathname)
            setSelectedIndex(currentIdx !== -1 ? currentIdx : 0)

            // Haptic feedback if available
            if ('vibrate' in navigator) navigator.vibrate(20)
        }, 400) // 400ms for solid long-press detection
    }

    const itemRefs = useRef<(HTMLDivElement | null)[]>([])

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!isGestureActive) {
            if (longPressTimer.current) {
                clearTimeout(longPressTimer.current)
                longPressTimer.current = null
            }
            return
        }

        e.preventDefault()

        const touchX = e.touches[0].clientX
        const touchY = e.touches[0].clientY

        let minDistance = Infinity
        let closestIndex = selectedIndex

        // Distance-based 2D selection
        itemRefs.current.forEach((ref, idx) => {
            if (!ref) return
            const rect = ref.getBoundingClientRect()
            const centerX = rect.left + rect.width / 2
            const centerY = rect.top + rect.height / 2

            const dist = Math.sqrt(
                Math.pow(touchX - centerX, 2) + Math.pow(touchY - centerY, 2)
            )

            if (dist < minDistance) {
                minDistance = dist
                closestIndex = idx
            }
        })

        if (closestIndex !== selectedIndex) {
            setSelectedIndex(closestIndex)
            if ('vibrate' in navigator) navigator.vibrate(10)
        }
    }

    const handleTouchEnd = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current)
            longPressTimer.current = null
        }

        if (isGestureActive) {
            setIsGestureActive(false)

            const targetItem = navItems[selectedIndex]
            if (targetItem && targetItem.href !== pathname) {
                router.push(targetItem.href)
            }
        }
    }

    return (
        <div
            ref={containerRef}
            className="relative w-full h-full min-h-screen overflow-x-hidden"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            <motion.div
                animate={{
                    filter: isGestureActive ? "brightness(0.4) blur(4px)" : "brightness(1) blur(0px)",
                    opacity: isGestureActive ? 0.7 : 1
                }}
                className={cn(
                    "w-full h-full transition-all duration-500",
                    isGestureActive ? "pointer-events-none" : "",
                    isEntryPage ? "pointer-events-auto" : ""
                )}
            >
                {children}
            </motion.div>

            <AnimatePresence>
                {isGestureActive && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 50 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 50 }}
                        className="fixed inset-0 z-[200] flex flex-col items-center justify-center pointer-events-none"
                    >
                        {/* 2x4 Selector Grid */}
                        <div className="grid grid-cols-4 gap-6 p-10 bg-black/60 backdrop-blur-3xl rounded-[3rem] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
                            {navItems.map((item, idx) => {
                                const Icon = item.icon
                                const isFocused = idx === selectedIndex

                                return (
                                    <motion.div
                                        key={item.href}
                                        ref={el => { itemRefs.current[idx] = el }}
                                        animate={{
                                            scale: isFocused ? 1.4 : 1,
                                            opacity: isFocused ? 1 : 0.4,
                                            y: isFocused ? -5 : 0
                                        }}
                                        className="relative flex flex-col items-center gap-3"
                                    >
                                        <div className={cn(
                                            "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-300",
                                            isFocused ? `bg-gradient-to-br ${item.gradient} shadow-[0_0_25px_rgba(99,102,241,0.4)]` : "bg-white/5"
                                        )}>
                                            <Icon className={cn(
                                                "w-6 h-6",
                                                isFocused ? "text-white" : "text-zinc-500"
                                            )} />
                                        </div>
                                        <motion.span
                                            animate={{
                                                opacity: isFocused ? 1 : 0.6,
                                                scale: isFocused ? 1 : 0.8
                                            }}
                                            className={cn(
                                                "text-[8px] font-black uppercase tracking-[0.1em] transition-colors whitespace-nowrap",
                                                isFocused ? "text-white" : "text-zinc-600"
                                            )}
                                        >
                                            {item.label}
                                        </motion.span>
                                    </motion.div>
                                )
                            })}
                        </div>

                        <div className="mt-16 text-white/40 text-[9px] font-black uppercase tracking-[0.4em] animate-pulse">
                            2D Scrub to Switch • Release to Select
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
