'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Shield, Key, Mail, User, Eye, EyeOff, ArrowRight, Loader2, Sparkles, Briefcase, Wallet } from 'lucide-react'
import { signupAction } from '@/actions/user.actions'
import { toast } from 'sonner'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export default function SignupClient() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [showKey, setShowKey] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        key: '',
        role: '',
        monthlySalary: '',
        annualCTC: '',
        taxRate: '',
        targetSavingsRate: '20',
        sideSavingsGoal: ''
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        const result = await signupAction({
            ...formData,
            monthlySalary: Number(formData.monthlySalary) || 0,
            annualCTC: Number(formData.annualCTC) || 0,
            taxRate: Number(formData.taxRate) || 0,
            targetSavingsRate: Number(formData.targetSavingsRate) || 20,
            sideSavingsGoal: Number(formData.sideSavingsGoal) || 0
        })

        if (result.success) {
            toast.success('Identity Created Successfully')
            router.push('/dashboard/setup')
            router.refresh()
        } else {
            toast.error(result.error || 'Identity Creation Failed')
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-black flex items-center justify-center p-4 md:p-12 relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-[40%] -translate-y-1/2 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl relative z-10"
            >
                {/* Brand Header */}
                <div className="text-center mb-8 space-y-3">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-[2rem] bg-emerald-500/10 border border-emerald-500/20 mb-4 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                        <Sparkles className="w-8 h-8 text-emerald-400" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black text-white tracking-tighter">
                        Identity <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-indigo-400">Portal</span>
                    </h1>
                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.4em]">
                        Initialize Neural Profile
                    </p>
                </div>

                {/* Signup Form */}
                <div className="premium-glass p-6 md:p-10 rounded-[2.5rem] md:rounded-[3rem] border border-white/5 space-y-8">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Section 1: Core Identity */}
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400 flex items-center gap-2 px-1">
                                <Shield className="w-3 h-3" /> Core Identity
                            </h3>
                            <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Full Name</label>
                                    <div className="relative group">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 transition-colors group-focus-within:text-emerald-400" />
                                        <input
                                            required
                                            type="text"
                                            placeholder="Enter your name"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-emerald-500/50 transition-all placeholder:text-zinc-700"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Identity UID (Email)</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 transition-colors group-focus-within:text-emerald-400" />
                                        <input
                                            required
                                            type="email"
                                            placeholder="your@email.com"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-emerald-500/50 transition-all placeholder:text-zinc-700"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Secure Access Key (Password)</label>
                                    <div className="relative group">
                                        <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 transition-colors group-focus-within:text-emerald-400" />
                                        <input
                                            required
                                            type={showKey ? "text" : "password"}
                                            placeholder="••••••••"
                                            value={formData.key}
                                            onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                                            className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-12 text-white text-sm focus:outline-none focus:border-emerald-500/50 transition-all placeholder:text-zinc-700 font-mono"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowKey(!showKey)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                                        >
                                            {showKey ? (
                                                <EyeOff className="w-4 h-4 text-zinc-500" />
                                            ) : (
                                                <Eye className="w-4 h-4 text-zinc-500" />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full btn-premium py-4 md:py-5 rounded-2xl flex items-center justify-center gap-3 group transition-all"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <span className="text-sm font-black uppercase tracking-widest leading-none">Create Identity & Continue</span>
                                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="text-center pt-2">
                        <Link
                            href="/login"
                            className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 hover:text-white transition-colors"
                        >
                            Already authenticated? Return to Vault
                        </Link>
                    </div>
                </div>

                {/* Footer Info */}
                <p className="mt-8 text-center text-zinc-600 text-[9px] font-bold uppercase tracking-[0.2em] leading-relaxed">
                    Personalized Financial OS • Encrypted Data Sovereignty<br />
                    Start your asset acceleration engine
                </p>
            </motion.div>
        </div>
    )
}
