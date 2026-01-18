'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createUserProfile } from '@/actions/user.actions'
import { toast } from 'sonner'
import { User, Wallet, Shield, Settings2, Save, Briefcase, CalendarClock, Ban } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

export default function SettingsClient({ user }: { user: any }) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [activeTab, setActiveTab] = useState('financial')

    // Initial State from Server Data
    const [formData, setFormData] = useState({
        email: user?.email || '',
        name: user?.name || '',
        careerLevel: user?.careerLevel || '',
        monthlySalary: user?.monthlySalary || '',
        annualCTC: user?.annualCTC || '',
        taxRate: user?.taxRate || '0',
        targetSavingsRate: user?.targetSavingsRate || '20',
        sideSavingsGoal: user?.sideSavingsGoal || '0',
        paydayDate: user?.paydayDate || '1',
        deductUnpaidLeaves: user?.deductUnpaidLeaves || false,
        halfDayFactor: user?.halfDayFactor || '0.5',
        autoCreditSalary: user?.autoCreditSalary || false,
        password: '',
        confirmPassword: ''
    })

    const handleSave = async () => {
        setLoading(true)

        if (formData.password && formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match")
            setLoading(false)
            return
        }

        const result = await createUserProfile({
            ...formData,
            monthlySalary: Number(formData.monthlySalary),
            annualCTC: Number(formData.annualCTC),
            taxRate: Number(formData.taxRate),
            targetSavingsRate: Number(formData.targetSavingsRate),
            sideSavingsGoal: Number(formData.sideSavingsGoal),
            paydayDate: Number(formData.paydayDate),
            halfDayFactor: Number(formData.halfDayFactor),
            estimatedMarketValue: user?.estimatedMarketValue || 0
        })

        if (result.success) {
            toast.success('Settings updated successfully!')
            router.refresh()
        } else {
            toast.error('Failed to update settings')
        }
        setLoading(false)
    }

    const tabs = [
        { id: 'general', label: 'Profile Identity', icon: User },
        { id: 'financial', label: 'Financial Config', icon: Wallet },
        { id: 'work', label: 'Work & Leaves', icon: Briefcase },
        { id: 'security', label: 'Security', icon: Shield },
    ]

    return (
        <div className="main-with-sidebar p-8 min-h-screen">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight mb-2">System Configuration</h1>
                        <p className="text-slate-400 font-medium">Calibrate your Wealth OS parameters and preferences.</p>
                    </div>
                    <Button
                        onClick={handleSave}
                        disabled={loading}
                        className="btn-premium px-6 py-2 h-auto flex items-center gap-2 rounded-xl"
                    >
                        <Save className="w-4 h-4" />
                        {loading ? 'Syncing...' : 'Save Changes'}
                    </Button>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 p-1 bg-zinc-900/50 backdrop-blur-md rounded-2xl w-fit border border-white/5">
                    {tabs.map(tab => {
                        const Icon = tab.icon
                        const isActive = activeTab === tab.id
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={cn(
                                    "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300",
                                    isActive
                                        ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shadow-lg shadow-indigo-500/10"
                                        : "text-slate-400 hover:text-white hover:bg-white/5"
                                )}
                            >
                                <Icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        )
                    })}
                </div>

                {/* Content Area */}
                <div className="premium-glass rounded-3xl p-8 border-indigo-500/20 relative overflow-hidden min-h-[400px]">

                    {/* General Tab */}
                    {activeTab === 'general' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Display Name</label>
                                <input
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">System Email</label>
                                <input
                                    disabled
                                    value={formData.email}
                                    className="w-full bg-zinc-950/30 border border-white/5 rounded-xl px-4 py-3 text-slate-400 cursor-not-allowed"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Career Role</label>
                                <input
                                    value={formData.careerLevel}
                                    onChange={e => setFormData({ ...formData, careerLevel: e.target.value })}
                                    className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50"
                                />
                            </div>
                        </div>
                    )}

                    {/* Financial Config Tab */}
                    {activeTab === 'financial' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Monthly Salary (Gross)</label>
                                    <input
                                        type="number"
                                        value={formData.monthlySalary}
                                        onChange={e => setFormData({ ...formData, monthlySalary: e.target.value })}
                                        className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Annual CTC</label>
                                    <input
                                        type="number"
                                        value={formData.annualCTC}
                                        onChange={e => setFormData({ ...formData, annualCTC: e.target.value })}
                                        className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Tax Rate (%)</label>
                                    <input
                                        type="number"
                                        value={formData.taxRate}
                                        onChange={e => setFormData({ ...formData, taxRate: e.target.value })}
                                        className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-rose-500/50"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Side Savings Goal</label>
                                    <input
                                        type="number"
                                        value={formData.sideSavingsGoal}
                                        onChange={e => setFormData({ ...formData, sideSavingsGoal: e.target.value })}
                                        className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50"
                                    />
                                </div>
                            </div>

                            <div className="h-px bg-white/5" />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                                        <CalendarClock className="w-3 h-3" /> Payday Date (1-31)
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="31"
                                        value={formData.paydayDate}
                                        onChange={e => setFormData({ ...formData, paydayDate: e.target.value })}
                                        className="w-full bg-zinc-950/50 border border-emerald-500/20 rounded-xl px-4 py-3 text-emerald-300 focus:outline-none focus:border-emerald-500/50"
                                    />
                                    <p className="text-[10px] text-slate-500">Day of month when income credit occurs.</p>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-zinc-950/30 rounded-xl border border-white/5">
                                    <div>
                                        <label className="text-sm font-bold text-white block mb-1">Auto-Credit Salary</label>
                                        <p className="text-xs text-slate-400">Automatically log salary txn on payday.</p>
                                    </div>
                                    <Switch
                                        checked={formData.autoCreditSalary}
                                        onCheckedChange={(c) => setFormData({ ...formData, autoCreditSalary: c })}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Work Tab */}
                    {activeTab === 'work' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center justify-between p-6 bg-rose-500/5 rounded-2xl border border-rose-500/10">
                                <div>
                                    <label className="text-sm font-bold text-rose-200 block mb-1 flex items-center gap-2">
                                        <Ban className="w-4 h-4" /> Deduct Salary for Leaves
                                    </label>
                                    <p className="text-xs text-rose-200/60 max-w-sm">
                                        If enabled, "SICK", "CASUAL", "VACATION" leaves in Work Log will proportionately reduce your Safe-to-Spend limit.
                                        Cost Cutting Mode.
                                    </p>
                                </div>
                                <Switch
                                    checked={formData.deductUnpaidLeaves}
                                    onCheckedChange={(c) => setFormData({ ...formData, deductUnpaidLeaves: c })}
                                    className="data-[state=checked]:bg-rose-500"
                                />
                            </div>

                            <div className="space-y-2 max-w-xs">
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Half-Day Deduction Factor</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    value={formData.halfDayFactor}
                                    onChange={e => setFormData({ ...formData, halfDayFactor: e.target.value })}
                                    className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                                />
                                <p className="text-[10px] text-slate-500">Multiplier for half-leave cost (0.5 = 50% deduction).</p>
                            </div>
                        </div>
                    )}

                    {/* Security Tab */}
                    {activeTab === 'security' && (
                        <div className="space-y-6 max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">New Secure Key</label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50"
                                    placeholder="••••••••"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Confirm Key</label>
                                <input
                                    type="password"
                                    value={formData.confirmPassword}
                                    onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    className="w-full bg-zinc-950/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
