'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Gauge, TrendingUp, TrendingDown, Zap, Target, Shield, Brain, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

// Interactive Runway Meter Demo
export function RunwayDemo() {
    const [months, setMonths] = useState(8.2)
    const [isHovered, setIsHovered] = useState(false)

    useEffect(() => {
        if (!isHovered) {
            const interval = setInterval(() => {
                setMonths(prev => {
                    const next = prev + (Math.random() - 0.4) * 0.3
                    return Math.max(3, Math.min(15, next))
                })
            }, 2000)
            return () => clearInterval(interval)
        }
    }, [isHovered])

    const getStatus = () => {
        if (months >= 12) return { label: 'FORTRESS', color: 'emerald', gradient: 'from-emerald-500 to-teal-500' }
        if (months >= 6) return { label: 'STABLE', color: 'cyan', gradient: 'from-cyan-500 to-blue-500' }
        if (months >= 3) return { label: 'CAUTION', color: 'amber', gradient: 'from-amber-500 to-orange-500' }
        return { label: 'CRITICAL', color: 'rose', gradient: 'from-rose-500 to-red-500' }
    }

    const status = getStatus()
    const progress = Math.min(100, (months / 12) * 100)

    return (
        <motion.div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="p-6 rounded-2xl bg-zinc-900/50 border border-white/10 backdrop-blur-xl"
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className={cn("w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center", status.gradient)}>
                        <Gauge className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-white">Runway Meter</h4>
                        <p className="text-[10px] text-zinc-500">Survival runway</p>
                    </div>
                </div>
                <motion.div
                    key={status.label}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={cn("px-3 py-1 rounded-full text-[9px] font-black uppercase", `bg-${status.color}-500/20 text-${status.color}-400`)}
                >
                    {status.label}
                </motion.div>
            </div>

            <div className="text-center mb-4">
                <motion.span
                    key={months.toFixed(1)}
                    initial={{ scale: 1.2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-4xl font-black text-white"
                >
                    {months.toFixed(1)}
                </motion.span>
                <span className="text-lg text-zinc-400 ml-1">months</span>
            </div>

            <div className="relative h-3 rounded-full bg-zinc-800 overflow-hidden">
                <motion.div
                    animate={{ width: `${progress}%` }}
                    transition={{ type: 'spring', stiffness: 100 }}
                    className={cn("h-full rounded-full bg-gradient-to-r", status.gradient)}
                />
                <div className="absolute inset-0 flex">
                    {[3, 6, 12].map(mark => (
                        <div key={mark} className="absolute h-full w-px bg-white/20" style={{ left: `${(mark / 12) * 100}%` }} />
                    ))}
                </div>
            </div>

            <div className="flex justify-between mt-2 text-[9px] text-zinc-600 font-bold">
                <span>0</span>
                <span>3m</span>
                <span>6m</span>
                <span>12m+</span>
            </div>
        </motion.div>
    )
}

// Interactive Goal Velocity Demo
export function GoalVelocityDemo() {
    const [progress, setProgress] = useState(42)
    const [daysLeft, setDaysLeft] = useState(87)

    useEffect(() => {
        const interval = setInterval(() => {
            setProgress(prev => {
                const next = prev + 0.5
                if (next >= 100) return 42
                return next
            })
            setDaysLeft(prev => Math.max(1, prev - 1))
        }, 100)
        return () => clearInterval(interval)
    }, [])

    return (
        <motion.div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/10 backdrop-blur-xl">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                    <Target className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h4 className="text-sm font-bold text-white">Goal Velocity</h4>
                    <p className="text-[10px] text-zinc-500">Honda Hornet 2.0</p>
                </div>
            </div>

            <div className="flex items-center justify-between mb-3">
                <span className="text-2xl font-black text-white">{progress.toFixed(0)}%</span>
                <div className="flex items-center gap-1 text-emerald-400">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-sm font-bold">{daysLeft} days</span>
                </div>
            </div>

            <div className="relative h-2 rounded-full bg-zinc-800 overflow-hidden mb-3">
                <motion.div
                    animate={{ width: `${progress}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-500"
                />
                {[25, 50, 75].map(mark => (
                    <motion.div
                        key={mark}
                        className={cn(
                            "absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border-2",
                            progress >= mark ? "bg-emerald-500 border-emerald-400" : "bg-zinc-700 border-zinc-600"
                        )}
                        style={{ left: `${mark}%`, transform: 'translate(-50%, -50%)' }}
                        animate={progress >= mark ? { scale: [1, 1.3, 1] } : {}}
                        transition={{ duration: 0.3 }}
                    />
                ))}
            </div>

            <div className="flex justify-between text-[9px] font-bold text-zinc-600">
                <span>₹0</span>
                <span>₹85K</span>
                <span>₹1.7L</span>
            </div>
        </motion.div>
    )
}

// Interactive Spending AI Demo
export function SpendingAIDemo() {
    const [healthScore, setHealthScore] = useState(78)
    const [anomalies, setAnomalies] = useState([
        { category: 'Food & Dining', spike: 45 },
        { category: 'Entertainment', spike: 23 }
    ])

    useEffect(() => {
        const interval = setInterval(() => {
            setHealthScore(prev => {
                const change = (Math.random() - 0.5) * 5
                return Math.max(40, Math.min(100, prev + change))
            })
        }, 3000)
        return () => clearInterval(interval)
    }, [])

    return (
        <motion.div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/10 backdrop-blur-xl">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                        <Brain className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-white">Spending AI</h4>
                        <p className="text-[10px] text-zinc-500">Pattern analysis</p>
                    </div>
                </div>
                <motion.div
                    key={Math.round(healthScore)}
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    className={cn(
                        "w-12 h-12 rounded-full border-4 flex items-center justify-center font-black",
                        healthScore >= 70 ? "border-emerald-500 text-emerald-400" :
                            healthScore >= 50 ? "border-amber-500 text-amber-400" : "border-rose-500 text-rose-400"
                    )}
                >
                    {Math.round(healthScore)}
                </motion.div>
            </div>

            <div className="space-y-2">
                {anomalies.map((a, i) => (
                    <motion.div
                        key={a.category}
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 border border-amber-500/20"
                    >
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="w-3 h-3 text-amber-400" />
                            <span className="text-xs font-medium text-white">{a.category}</span>
                        </div>
                        <span className="text-xs font-bold text-amber-400">+{a.spike}%</span>
                    </motion.div>
                ))}
            </div>

            <motion.div
                className="mt-4 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity }}
            >
                <div className="flex items-center gap-2">
                    <Zap className="w-3 h-3 text-indigo-400" />
                    <span className="text-[10px] text-indigo-300">AI suggests reducing weekend spending by ₹2K</span>
                </div>
            </motion.div>
        </motion.div>
    )
}

// Interactive Tax Shield Demo
export function TaxShieldDemo() {
    const [utilized, setUtilized] = useState(35)

    useEffect(() => {
        const interval = setInterval(() => {
            setUtilized(prev => {
                if (prev >= 85) return 35
                return prev + 2
            })
        }, 150)
        return () => clearInterval(interval)
    }, [])

    const circumference = 2 * Math.PI * 35
    const progress = (utilized / 100) * circumference

    return (
        <motion.div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/10 backdrop-blur-xl">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h4 className="text-sm font-bold text-white">Tax Shield</h4>
                    <p className="text-[10px] text-zinc-500">80C/80D optimizer</p>
                </div>
            </div>

            <div className="flex items-center justify-center mb-4">
                <div className="relative w-20 h-20">
                    <svg className="w-full h-full -rotate-90">
                        <circle cx="40" cy="40" r="35" strokeWidth="6" stroke="rgb(39 39 42)" fill="none" />
                        <motion.circle
                            cx="40" cy="40" r="35" strokeWidth="6"
                            stroke="url(#shieldGrad)"
                            fill="none"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            animate={{ strokeDashoffset: circumference - progress }}
                        />
                        <defs>
                            <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#10b981" />
                                <stop offset="100%" stopColor="#14b8a6" />
                            </linearGradient>
                        </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-lg font-black text-white">{utilized}%</span>
                        <span className="text-[8px] text-zinc-500">utilized</span>
                    </div>
                </div>
            </div>

            <div className="text-center">
                <span className="text-emerald-400 font-bold">₹{Math.round((275000 * (100 - utilized)) / 100 / 1000)}K</span>
                <span className="text-zinc-500 text-xs"> potential savings</span>
            </div>
        </motion.div>
    )
}

// Live Market Rank Demo
export function MarketRankDemo() {
    const [percentile, setPercentile] = useState(72)

    useEffect(() => {
        const interval = setInterval(() => {
            setPercentile(prev => {
                const change = (Math.random() - 0.3) * 3
                return Math.max(50, Math.min(95, prev + change))
            })
        }, 2500)
        return () => clearInterval(interval)
    }, [])

    return (
        <motion.div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/10 backdrop-blur-xl">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h4 className="text-sm font-bold text-white">Market Pulsar</h4>
                    <p className="text-[10px] text-zinc-500">Salary rank</p>
                </div>
            </div>

            <div className="text-center mb-3">
                <motion.span
                    key={Math.round(percentile)}
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                    className="text-3xl font-black text-cyan-400"
                >
                    Top {100 - Math.round(percentile)}%
                </motion.span>
            </div>

            <div className="flex justify-between text-[9px] font-bold">
                <span className="text-zinc-600">Junior</span>
                <span className="text-zinc-600">Mid</span>
                <span className="text-cyan-400">Senior</span>
                <span className="text-zinc-600">Staff</span>
            </div>
            <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden mt-1">
                <motion.div
                    animate={{ width: `${percentile}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                />
            </div>
        </motion.div>
    )
}
