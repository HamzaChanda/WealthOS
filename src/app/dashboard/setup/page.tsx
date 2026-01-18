'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createUserProfile } from '@/actions/user.actions'
import { toast } from 'sonner'
import { Sparkles, ArrowRight, User, Wallet, Briefcase, Target } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function SetupPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        monthlySalary: '',
        annualCTC: '',
        taxRate: '10',
        targetSavingsRate: '20',
        sideSavingsGoal: '',
        careerLevel: 'Software Engineer'
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        if (formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match")
            setLoading(false)
            return
        }

        if (formData.password.length < 6) {
            toast.error("Password must be at least 6 characters")
            setLoading(false)
            return
        }

        const result = await createUserProfile({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            monthlySalary: Number(formData.monthlySalary),
            annualCTC: Number(formData.annualCTC),
            taxRate: Number(formData.taxRate),
            targetSavingsRate: Number(formData.targetSavingsRate),
            sideSavingsGoal: Number(formData.sideSavingsGoal),
            careerLevel: formData.careerLevel,
            estimatedMarketValue: Number(formData.annualCTC) // Default for setup
        })

        if (result.success) {
            toast.success('Profile created successfully!')
            router.push('/dashboard')
        } else {
            toast.error('Failed to create profile')
        }
        setLoading(false)
    }

    return (
        <div className="main-with-sidebar flex items-center justify-center p-4">
            <div className="w-full max-w-2xl premium-glass rounded-3xl border border-white/5 p-8 md:p-12 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Sparkles className="w-32 h-32 text-indigo-500" />
                </div>

                <div className="relative">
                    <div className="mb-10 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-4">
                            <Sparkles className="w-3 h-3" /> Initial Configuration
                        </div>
                        <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Initialize Your Profile</h1>
                        <p className="text-slate-400 font-medium max-w-md">Configure your core financial and career parameters to activate the Wealth OS engine.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 col-span-1 md:col-span-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                <User className="w-3 h-3" /> Profile Identity
                            </label>
                            <input
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
                                placeholder="Full Name"
                            />
                        </div>

                        <div className="space-y-2 col-span-1 md:col-span-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                <User className="w-3 h-3" /> System Relay Email
                            </label>
                            <input
                                required
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
                                placeholder="email@example.com"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                <User className="w-3 h-3" /> Secure Access Key
                            </label>
                            <input
                                required
                                type="password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
                                placeholder="Password"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                <User className="w-3 h-3" /> Confirm Access Key
                            </label>
                            <input
                                required
                                type="password"
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
                                placeholder="Confirm Password"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                <Wallet className="w-3 h-3" /> Base Monthly Salary (Gross)
                            </label>
                            <input
                                required
                                type="number"
                                value={formData.monthlySalary}
                                onChange={(e) => setFormData({ ...formData, monthlySalary: e.target.value })}
                                className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                                placeholder="₹ Gross Monthly Income"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                <Briefcase className="w-3 h-3" /> Annual Aggregate CTC
                            </label>
                            <input
                                required
                                type="number"
                                value={formData.annualCTC}
                                onChange={(e) => setFormData({ ...formData, annualCTC: e.target.value })}
                                className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                                placeholder="₹ Total Compensation"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                <Target className="w-3 h-3" /> Tax Rate (%)
                            </label>
                            <input
                                required
                                type="number"
                                value={formData.taxRate}
                                onChange={(e) => setFormData({ ...formData, taxRate: e.target.value })}
                                className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-rose-500/50 transition-colors"
                                placeholder="10"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                <Target className="w-3 h-3" /> Target Savings Rate (%)
                            </label>
                            <input
                                required
                                type="number"
                                value={formData.targetSavingsRate}
                                onChange={(e) => setFormData({ ...formData, targetSavingsRate: e.target.value })}
                                className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
                                placeholder="20"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                <Target className="w-3 h-3" /> Side Savings Goal
                            </label>
                            <input
                                required
                                type="number"
                                value={formData.sideSavingsGoal}
                                onChange={(e) => setFormData({ ...formData, sideSavingsGoal: e.target.value })}
                                className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
                                placeholder="₹ Monthly Savings Target"
                            />
                        </div>

                        <div className="space-y-2 col-span-1 md:col-span-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                <Briefcase className="w-3 h-3" /> Current Career Role
                            </label>
                            <input
                                required
                                value={formData.careerLevel}
                                onChange={(e) => setFormData({ ...formData, careerLevel: e.target.value })}
                                className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                                placeholder="Software Engineer / Consultant"
                            />
                        </div>

                        <div className="col-span-1 md:col-span-2 pt-6">
                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-premium py-6 rounded-2xl text-md font-bold transition-all group"
                            >
                                {loading ? 'Initializing Engine...' : 'Sync Profile & Activate Dashboard'}
                                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}
