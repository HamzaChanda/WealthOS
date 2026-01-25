'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Shield, Key, Mail, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react'
import { loginAction } from '@/actions/user.actions'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function LoginClient() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [showKey, setShowKey] = useState(false)
    const [formData, setFormData] = useState({
        email: '',
        key: ''
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        const result = await loginAction(formData.email, formData.key)

        if (result.success) {
            toast.success('Access Granted')
            router.push('/dashboard')
            router.refresh()
        } else {
            toast.error(result.error || 'Authentication Failed')
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-[60%] -translate-y-1/2 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md relative z-10"
            >
                {/* Brand Header */}
                <div className="text-center mb-10 space-y-3">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-[2rem] bg-indigo-500/10 border border-indigo-500/20 mb-4 shadow-[0_0_30px_rgba(99,102,241,0.2)]">
                        <Shield className="w-8 h-8 text-indigo-400" />
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tighter">
                        Secure <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">Vault</span>
                    </h1>
                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.4em]">
                        Neural Identity Verification
                    </p>
                </div>

                {/* Login Form */}
                <div className="premium-glass p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Identity UID</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 transition-colors group-focus-within:text-indigo-400" />
                                <input
                                    required
                                    type="email"
                                    placeholder="your@email.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 transition-all placeholder:text-zinc-700"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Access Key</label>
                            <div className="relative group">
                                <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 transition-colors group-focus-within:text-indigo-400" />
                                <input
                                    required
                                    type={showKey ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={formData.key}
                                    onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                                    className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-12 text-white focus:outline-none focus:border-indigo-500/50 transition-all placeholder:text-zinc-700 font-mono"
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

                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full btn-premium py-4 rounded-2xl flex items-center justify-center gap-2 group transition-all"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <span className="text-sm font-black uppercase tracking-widest">Authorize</span>
                                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="text-center pt-2">
                        <Link
                            href="/signup"
                            className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 hover:text-white transition-colors"
                        >
                            New here? Initialize Identity
                        </Link>
                    </div>
                </div>

                {/* Footer Info */}
                <p className="mt-8 text-center text-zinc-600 text-[9px] font-bold uppercase tracking-[0.2em] leading-relaxed">
                    Protected by Neural Encryption • Wealth OS Unified Access<br />
                    All sessions are monitored and encrypted
                </p>
            </motion.div>
        </div>
    )
}
