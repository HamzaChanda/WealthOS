'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ShieldAlert,
    Zap,
    Clock,
    ArrowRight,
    Target,
    Timer,
    Flame,
    Radar,
    Search,
    AlertCircle,
    CheckCircle2,
    Plus
} from 'lucide-react'
import { evaluatePurchaseDecision } from '@/actions/decision.actions'
import { addWishlistItem } from '@/actions/wishlist.actions'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface DecisionHubProps {
    userId: string
    className?: string
}

export function DecisionHub({ userId, className }: DecisionHubProps) {
    const [category, setCategory] = useState('')
    const [price, setPrice] = useState<number | ''>('')
    const [impact, setImpact] = useState<any>(null)
    const [isScanning, setIsScanning] = useState(false)
    const [isSaving, setIsSaving] = useState(false)

    const handleScan = async () => {
        if (!price || !category) return

        setIsScanning(true)
        setImpact(null)

        try {
            // Simulated artificial intelligence delay for "Scanning" feel
            await new Promise(resolve => setTimeout(resolve, 1500))
            const result = await evaluatePurchaseDecision(userId, Number(price), category)
            setImpact(result)
        } catch (error) {
            toast.error('Scan Failed', { description: 'Could not connect to decision engine.' })
        } finally {
            setIsScanning(false)
        }
    }

    const handleSaveForLater = async () => {
        if (!price || !category) return
        setIsSaving(true)
        try {
            await addWishlistItem(userId, {
                itemName: category,
                price: Number(price),
                priority: 3, // LOW
                category: 'WISHLIST'
            })
            toast.success('Strategy Adjusted', { description: `${category} moved to low-priority wishlist.` })
            setImpact(null)
            setQuery('')
            setPrice('')
        } catch (error) {
            toast.error('Adjustment Failed')
        } finally {
            setIsSaving(false)
        }
    }

    const setQuery = (val: string) => setCategory(val)

    return (
        <div className={cn(
            "premium-glass rounded-[2.5rem] border border-white/5 overflow-hidden group transition-all duration-500",
            className
        )}>
            {/* Holographic Header */}
            <div className="p-8 space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center relative overflow-hidden">
                            <Radar className={cn("w-6 h-6 text-indigo-400 z-10", isScanning && "animate-spin-slow")} />
                            {isScanning && (
                                <motion.div
                                    className="absolute inset-0 bg-indigo-500/20"
                                    animate={{ opacity: [0, 1, 0], scale: [1, 1.5, 1] }}
                                    transition={{ duration: 1.5, repeat: Infinity }}
                                />
                            )}
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-white uppercase tracking-tighter italic">Quantum Decision Hub</h3>
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">Spending Shield v2.0</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative group">
                        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-700">
                            <Search className="w-4 h-4" />
                        </div>
                        <input
                            type="text"
                            placeholder="WHAT ARE YOU BUYING?"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full bg-black/40 border border-white/5 rounded-2xl pl-14 pr-6 py-4 text-xs font-black text-white placeholder:text-zinc-800 outline-none focus:border-indigo-500/50 transition-all uppercase tracking-widest"
                        />
                    </div>
                    <div className="flex gap-4">
                        <div className="relative group flex-1">
                            <input
                                type="number"
                                placeholder="PRICE (INR)"
                                value={price}
                                onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                                className="w-full bg-black/40 border border-white/5 rounded-2xl px-6 py-4 text-xs font-black text-emerald-400 placeholder:text-zinc-800 outline-none focus:border-emerald-500/50 transition-all uppercase tracking-widest"
                            />
                        </div>
                        <button
                            onClick={handleScan}
                            disabled={!price || !category || isScanning}
                            className="px-8 bg-indigo-500 hover:bg-indigo-400 disabled:bg-zinc-800 disabled:opacity-50 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2"
                        >
                            {isScanning ? "SCANNING..." : "SCAN"}
                        </button>
                    </div>
                </div>
            </div>

            {/* Analysis Matrix (Bento) */}
            <AnimatePresence mode='wait'>
                {isScanning && (
                    <motion.div
                        key="scanning"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="px-8 pb-8 space-y-4"
                    >
                        <div className="h-40 rounded-3xl bg-white/[0.02] border border-dashed border-white/5 flex flex-col items-center justify-center gap-4">
                            <div className="flex gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <motion.div
                                        key={i}
                                        className="w-1.5 h-1.5 rounded-full bg-indigo-500"
                                        animate={{ opacity: [0.2, 1, 0.2] }}
                                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.1 }}
                                    />
                                ))}
                            </div>
                            <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] animate-pulse">Running Opportunity Cost Simulation...</p>
                        </div>
                    </motion.div>
                )}

                {impact && !isScanning && (
                    <motion.div
                        key="results"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="px-8 pb-8 space-y-6"
                    >
                        {/* Status Verdict Bar */}
                        <div className={cn(
                            "p-5 rounded-3xl flex items-center justify-between border",
                            impact.verdict === 'NO-GO' ? "bg-rose-500/10 border-rose-500/20" :
                                impact.verdict === 'CAUTION' ? "bg-amber-500/10 border-amber-500/20" :
                                    "bg-emerald-500/10 border-emerald-500/20"
                        )}>
                            <div className="flex items-center gap-4">
                                <div className={cn(
                                    "w-10 h-10 rounded-xl flex items-center justify-center",
                                    impact.verdict === 'NO-GO' ? "bg-rose-500/20 text-rose-500" :
                                        impact.verdict === 'CAUTION' ? "bg-amber-500/20 text-amber-500" :
                                            "bg-emerald-500/20 text-emerald-500"
                                )}>
                                    {impact.verdict === 'NO-GO' ? <ShieldAlert className="w-5 h-5" /> :
                                        impact.verdict === 'CAUTION' ? <AlertCircle className="w-5 h-5" /> :
                                            <CheckCircle2 className="w-5 h-5" />}
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-[10px] font-black uppercase text-white tracking-widest italic">{impact.verdict} VERDICT</h4>
                                    <p className="text-sm font-bold text-white/90">{impact.message}</p>
                                </div>
                            </div>
                        </div>

                        {/* Bento Grid Analytics */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Regret Meter */}
                            <div className="col-span-1 md:col-span-2 p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 space-y-4">
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Probability of Regret</span>
                                    <span className="text-xs font-black text-white italic">{Math.round(impact.analysis.impactPercentage)}%</span>
                                </div>
                                <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                                    <motion.div
                                        className={cn(
                                            "h-full rounded-full",
                                            impact.analysis.impactPercentage > 60 ? "bg-rose-500" :
                                                impact.analysis.impactPercentage > 30 ? "bg-amber-500" :
                                                    "bg-indigo-500"
                                        )}
                                        initial={{ width: 0 }}
                                        animate={{ width: `${impact.analysis.impactPercentage}%` }}
                                        transition={{ duration: 1, ease: "easeOut" }}
                                    />
                                </div>
                                <p className="text-[9px] font-bold text-zinc-600 uppercase leading-relaxed tracking-tight">
                                    Based on life-hour consumption relative to monthly velocity.
                                </p>
                            </div>

                            {/* Temporal Impact */}
                            <div className="p-6 rounded-[2rem] bg-indigo-500/5 border border-indigo-500/10 flex flex-col justify-between">
                                <div className="flex items-center gap-2 text-indigo-400">
                                    <Clock className="w-4 h-4" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Temporal Drag</span>
                                </div>
                                <div>
                                    <p className="text-3xl font-black text-white italic">-{impact.analysis.formattedDays}</p>
                                    <p className="text-[9px] font-black text-indigo-400 uppercase tracking-tighter">Delay to Hornet</p>
                                </div>
                            </div>
                        </div>

                        {/* Bottom Row Decisions */}
                        <div className="flex gap-4">
                            {impact.verdict === 'CLEAR' ? (
                                <button className="flex-1 py-4 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
                                    EXECUTE ACQUISITION
                                </button>
                            ) : (
                                <>
                                    <button
                                        onClick={handleSaveForLater}
                                        disabled={isSaving}
                                        className="flex-1 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-3"
                                    >
                                        <Clock className="w-3 h-3 text-zinc-500" />
                                        {isSaving ? "SYNCING..." : "SAVE FOR LATER (STRATEGIC DELAY)"}
                                    </button>
                                    <button className="px-8 py-4 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-500 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
                                        CANCEL
                                    </button>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {!impact && !isScanning && (
                <div className="px-8 pb-8 flex items-center gap-3 opacity-30">
                    <Timer className="w-4 h-4 text-zinc-700" />
                    <p className="text-[10px] font-bold text-zinc-700 uppercase tracking-widest italic">Standing by for scanning sequence...</p>
                </div>
            )}
        </div>
    )
}
