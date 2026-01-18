'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Sparkles,
    ArrowRight,
    ArrowLeft,
    User,
    Wallet,
    Target,
    Cpu,
    CheckCircle2,
    ShieldCheck,
    Plus,
    X,
    TrendingUp,
    Zap,
    Briefcase
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { completeOnboarding, OnboardingData } from '@/actions/onboarding.actions'
import { SKILL_CATEGORIES } from '@/lib/validation'
import { SkillCategory, SkillStatus } from '@/types'
import { cn } from '@/lib/utils'

// Types for the wizard
type Step = 'IDENTITY' | 'FINANCE' | 'GROWTH' | 'SKILLS' | 'COMPLETE'

const STEPS: Step[] = ['IDENTITY', 'FINANCE', 'GROWTH', 'SKILLS', 'COMPLETE']

export default function SetupPage() {
    const router = useRouter()
    const [currentStep, setCurrentStep] = useState<Step>('IDENTITY')
    const [loading, setLoading] = useState(false)

    // Form State
    const [formData, setFormData] = useState<OnboardingData>({
        name: '',
        email: '',
        password: '',
        careerLevel: 'Software Engineer',
        monthlySalary: 0,
        annualCTC: 0,
        taxRate: 10,
        targetSavingsRate: 20,
        sideSavingsGoal: 0,
        topGoal: {
            name: '',
            price: 0,
            priority: 1
        },
        initialSkills: []
    })

    const updateFormData = (updates: Partial<OnboardingData>) => {
        setFormData(prev => ({ ...prev, ...updates }))
    }

    const nextStep = () => {
        const currentIndex = STEPS.indexOf(currentStep)
        if (currentIndex < STEPS.length - 1) {
            setCurrentStep(STEPS[currentIndex + 1])
        }
    }

    const prevStep = () => {
        const currentIndex = STEPS.indexOf(currentStep)
        if (currentIndex > 0) {
            setCurrentStep(STEPS[currentIndex - 1])
        }
    }

    const handleOnboarding = async () => {
        setLoading(true)
        try {
            const result = await completeOnboarding(formData)
            if (result.success) {
                setCurrentStep('COMPLETE')
                setTimeout(() => {
                    router.push('/dashboard')
                }, 3000)
            } else {
                toast.error(result.error || 'Setup failed')
            }
        } catch (error) {
            toast.error('A system error occurred during activation')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-black text-white selection:bg-indigo-500/30 overflow-x-hidden">
            {/* Background Decorative Elements */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/5 blur-[120px] rounded-full" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-50 contrast-150" />
            </div>

            <div className="relative z-10 max-w-4xl mx-auto px-6 py-12 md:py-24">
                {/* Header Section */}
                <div className="mb-12 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 mb-6"
                    >
                        <Cpu className="w-3 h-3" /> System Activation Sequence
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-6xl font-black tracking-tighter mb-4"
                    >
                        Initialize <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-white to-emerald-400">Wealth OS</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-zinc-400 font-medium max-w-xl mx-auto text-lg"
                    >
                        Configure your biological and financial parameters to activate the core intelligence engine.
                    </motion.p>
                </div>

                {/* Wizard Container */}
                <div className="premium-glass rounded-[2.5rem] border border-white/5 p-8 md:p-12 shadow-2xl relative overflow-hidden min-h-[500px] flex flex-col">
                    <StepIndicator currentStep={currentStep} steps={STEPS} />

                    <div className="flex-1 mt-12">
                        <AnimatePresence mode="wait">
                            {currentStep === 'IDENTITY' && (
                                <IdentityStep
                                    key="identity"
                                    data={formData}
                                    onUpdate={updateFormData}
                                    onNext={nextStep}
                                />
                            )}
                            {currentStep === 'FINANCE' && (
                                <FinanceStep
                                    key="finance"
                                    data={formData}
                                    onUpdate={updateFormData}
                                    onNext={nextStep}
                                    onBack={prevStep}
                                />
                            )}
                            {currentStep === 'GROWTH' && (
                                <GrowthStep
                                    key="growth"
                                    data={formData}
                                    onUpdate={updateFormData}
                                    onNext={nextStep}
                                    onBack={prevStep}
                                />
                            )}
                            {currentStep === 'SKILLS' && (
                                <SkillsStep
                                    key="skills"
                                    data={formData}
                                    onUpdate={updateFormData}
                                    onNext={handleOnboarding}
                                    onBack={prevStep}
                                    loading={loading}
                                />
                            )}
                            {currentStep === 'COMPLETE' && (
                                <CompleteStep key="complete" />
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                <div className="mt-8 text-center text-zinc-600 text-[10px] font-bold uppercase tracking-widest">
                    v2.1.0 Neural Core // Encrypted Transmission Matrix
                </div>
            </div>
        </div>
    )
}

// ---------------- SUB-COMPONENTS ----------------

function StepIndicator({ currentStep, steps }: { currentStep: Step; steps: Step[] }) {
    const currentIndex = steps.indexOf(currentStep)

    return (
        <div className="flex items-center justify-between relative max-w-lg mx-auto w-full">
            <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white/5 -translate-y-1/2" />
            <div
                className="absolute top-1/2 left-0 h-[2px] bg-gradient-to-r from-indigo-500 to-emerald-500 -translate-y-1/2 transition-all duration-700 ease-out"
                style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
            />

            {steps.map((step, idx) => {
                const isActive = steps.indexOf(currentStep) >= idx
                const isCurrent = currentStep === step

                return (
                    <div key={step} className="relative z-10 flex flex-col items-center gap-3">
                        <div className={cn(
                            "w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-500 scale-90 md:scale-100",
                            isCurrent ? "bg-indigo-500 border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.5)] scale-110" :
                                isActive ? "bg-zinc-900 border-indigo-500/50" : "bg-black border-white/5"
                        )}>
                            {isActive ? (
                                <CheckCircle2 className={cn("w-5 h-5", isCurrent ? "text-white" : "text-indigo-400")} />
                            ) : (
                                <span className="text-zinc-600 font-black text-xs">{idx + 1}</span>
                            )}
                        </div>
                        <span className={cn(
                            "absolute top-14 text-[9px] font-black uppercase tracking-[0.1em] transition-colors whitespace-nowrap",
                            isActive ? "text-indigo-400" : "text-zinc-700"
                        )}>
                            {step}
                        </span>
                    </div>
                )
            })}
        </div>
    )
}

function IdentityStep({ data, onUpdate, onNext }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
        >
            <div>
                <h2 className="text-2xl font-bold flex items-center gap-3 mb-2">
                    <User className="text-indigo-400" /> Professional Identity
                </h2>
                <p className="text-zinc-400 text-sm">Define your profile for baseline career benchmarking.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputGroup
                    label="Full Biological/Legal Name"
                    icon={<User className="w-3 h-3" />}
                    placeholder="e.g. Satoshi Nakamoto"
                    value={data.name}
                    onChange={(val: string) => onUpdate({ name: val })}
                    required
                />
                <InputGroup
                    label="Active Neural Relay Email"
                    icon={<User className="w-3 h-3" />}
                    placeholder="relay@network.com"
                    type="email"
                    value={data.email}
                    onChange={(val: string) => onUpdate({ email: val })}
                    required
                />
                <InputGroup
                    label="System Entry Password"
                    icon={<ShieldCheck className="w-3 h-3" />}
                    placeholder="••••••••"
                    type="password"
                    value={data.password}
                    onChange={(val: string) => onUpdate({ password: val })}
                    required
                />
                <InputGroup
                    label="Current Career Status/Role"
                    icon={<Briefcase className="w-3 h-3" />}
                    placeholder="e.g. Senior Software Engineer"
                    value={data.careerLevel}
                    onChange={(val: string) => onUpdate({ careerLevel: val })}
                    required
                />
            </div>

            <div className="pt-6">
                <Button
                    onClick={onNext}
                    disabled={!data.name || !data.email || !data.password}
                    className="w-full h-14 rounded-2xl bg-indigo-500 hover:bg-indigo-600 font-bold group"
                >
                    Establish Identity
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
            </div>
        </motion.div>
    )
}

function FinanceStep({ data, onUpdate, onNext, onBack }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
        >
            <div>
                <h2 className="text-2xl font-bold flex items-center gap-3 mb-2">
                    <Wallet className="text-emerald-400" /> Financial Engine
                </h2>
                <p className="text-zinc-400 text-sm">Calibrate your income flows and core deduction metrics.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputGroup
                    label="Monthly Take-Home (Net)"
                    icon={<Wallet className="w-3 h-3" />}
                    placeholder="₹ Monthly Cashflow"
                    type="number"
                    value={data.monthlySalary}
                    onChange={(val: string) => onUpdate({ monthlySalary: Number(val) })}
                    required
                />
                <InputGroup
                    label="Total Annual CTC (Gross)"
                    icon={<TrendingUp className="w-3 h-3" />}
                    placeholder="₹ Gross Total"
                    type="number"
                    value={data.annualCTC}
                    onChange={(val: string) => onUpdate({ annualCTC: Number(val) })}
                    required
                />
                <InputGroup
                    label="Expected Tax Rate (%)"
                    icon={<X className="w-3 h-3" />}
                    placeholder="10"
                    type="number"
                    value={data.taxRate}
                    onChange={(val: string) => onUpdate({ taxRate: Number(val) })}
                />
                <InputGroup
                    label="Primary Monthly Savings Goal"
                    icon={<Target className="w-3 h-3" />}
                    placeholder="₹ Monthly Target"
                    type="number"
                    value={data.sideSavingsGoal}
                    onChange={(val: string) => onUpdate({ sideSavingsGoal: Number(val) })}
                />
            </div>

            <div className="flex gap-4 pt-6">
                <Button variant="ghost" onClick={onBack} className="h-14 px-8 rounded-2xl hover:bg-white/5 border border-white/5">
                    <ArrowLeft className="mr-2 w-5 h-5" /> Back
                </Button>
                <Button
                    onClick={onNext}
                    className="flex-1 h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-600 font-bold group"
                >
                    Sync Financials
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
            </div>
        </motion.div>
    )
}

function GrowthStep({ data, onUpdate, onNext, onBack }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
        >
            <div>
                <div className="inline-flex items-center gap-2 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[9px] font-black uppercase tracking-widest text-amber-500 mb-2">
                    High Priority
                </div>
                <h2 className="text-2xl font-bold flex items-center gap-3 mb-2">
                    <Target className="text-amber-400" /> Primary Growth Target
                </h2>
                <p className="text-zinc-400 text-sm">Wealth is meaningless without objective goals. Define your first target.</p>
            </div>

            <div className="bg-amber-500/5 border border-amber-500/10 rounded-3xl p-8 space-y-6">
                <InputGroup
                    label="Desired Possession/Goal Name"
                    icon={<Target className="w-3 h-3" />}
                    placeholder="e.g. BMW M4 or MacBook Pro M3 Max"
                    value={data.topGoal.name}
                    onChange={(val: string) => onUpdate({ topGoal: { ...data.topGoal, name: val } })}
                    required
                />
                <InputGroup
                    label="Market Value/Price (₹)"
                    icon={<Wallet className="w-3 h-3" />}
                    placeholder="₹ 2,50,000"
                    type="number"
                    value={data.topGoal.price}
                    onChange={(val: string) => onUpdate({ topGoal: { ...data.topGoal, price: Number(val) } })}
                    required
                />
            </div>

            <div className="flex gap-4 pt-6">
                <Button variant="ghost" onClick={onBack} className="h-14 px-8 rounded-2xl hover:bg-white/5 border border-white/5">
                    <ArrowLeft className="mr-2 w-5 h-5" /> Back
                </Button>
                <Button
                    onClick={onNext}
                    disabled={!data.topGoal.name || !data.topGoal.price}
                    className="flex-1 h-14 rounded-2xl bg-amber-500 hover:bg-amber-600 font-bold text-black group"
                >
                    Set Growth Target
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
            </div>
        </motion.div>
    )
}

function SkillsStep({ data, onUpdate, onNext, onBack, loading }: any) {
    const [name, setName] = useState('')
    const [category, setCategory] = useState<SkillCategory>('FRONTEND')
    const [proficiency, setProficiency] = useState(1)

    const addSkill = () => {
        if (!name) return
        const newSkill = { name, category, proficiency, status: 'IN_PROGRESS' as SkillStatus }
        onUpdate({ initialSkills: [...(data.initialSkills || []), newSkill] })
        setName('')
    }

    const removeSkill = (idx: number) => {
        const skills = [...(data.initialSkills || [])]
        skills.splice(idx, 1)
        onUpdate({ initialSkills: skills })
    }

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
        >
            <div>
                <h2 className="text-2xl font-bold flex items-center gap-3 mb-2">
                    <Zap className="text-indigo-400" /> Initial Skill Inventory
                </h2>
                <p className="text-zinc-400 text-sm">Add your primary tech stack to begin ROI calculations.</p>
            </div>

            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div className="md:col-span-5">
                        <input
                            placeholder="Skill Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full h-11 bg-black border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:border-indigo-500"
                        />
                    </div>
                    <div className="md:col-span-4">
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value as SkillCategory)}
                            className="w-full h-11 bg-black border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:border-indigo-500"
                        >
                            {SKILL_CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                    <div className="md:col-span-3">
                        <Button onClick={addSkill} className="w-full h-11 rounded-xl bg-indigo-500 hover:bg-indigo-600 gap-2">
                            <Plus className="w-4 h-4" /> Add
                        </Button>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 py-4">
                    {data.initialSkills.map((skill: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full group">
                            <span className="text-xs font-bold text-indigo-400 uppercase tracking-tighter">{skill.name}</span>
                            <button onClick={() => removeSkill(idx)} className="text-zinc-600 hover:text-white transition-colors">
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                    {data.initialSkills.length === 0 && (
                        <p className="text-zinc-600 text-xs italic py-4">No skills registered yet. Try adding &quot;Next.js&quot; or &quot;System Design&quot;.</p>
                    )}
                </div>
            </div>

            <div className="flex gap-4 pt-6">
                <Button variant="ghost" onClick={onBack} className="h-14 px-8 rounded-2xl hover:bg-white/5 border border-white/5">
                    <ArrowLeft className="mr-2 w-5 h-5" /> Back
                </Button>
                <Button
                    onClick={onNext}
                    disabled={loading}
                    className="flex-1 h-14 rounded-2xl bg-indigo-500 hover:bg-indigo-600 font-bold group shadow-[0_0_30px_rgba(99,102,241,0.3)]"
                >
                    {loading ? 'Activating Neural Core...' : 'Sync & Activate Dashboard'}
                    {!loading && <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                </Button>
            </div>
        </motion.div>
    )
}

function CompleteStep() {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-12 text-center"
        >
            <div className="w-24 h-24 rounded-full bg-emerald-500/20 flex items-center justify-center mb-8 relative">
                <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping" />
                <CheckCircle2 className="w-12 h-12 text-emerald-400 relative z-10" />
            </div>
            <h2 className="text-4xl font-black tracking-tighter mb-4">Core Activated</h2>
            <p className="text-zinc-400 font-medium max-w-sm mb-8">
                Your profile has been synchronized with the Wealth OS grid. Redirecting to your command center...
            </p>
            <div className="w-64 h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 3 }}
                    className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500"
                />
            </div>
        </motion.div>
    )
}

function InputGroup({ label, icon, placeholder, value, onChange, type = 'text', required = false }: any) {
    return (
        <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                {icon} {label} {required && <span className="text-indigo-500">*</span>}
            </label>
            <input
                required={required}
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-zinc-950/50 border border-white/5 rounded-2xl px-5 py-4 text-white font-medium focus:outline-none focus:border-indigo-500/50 focus:bg-zinc-900/50 border-b-2 focus:border-b-indigo-500 transition-all placeholder:text-zinc-800"
                placeholder={placeholder}
            />
        </div>
    )
}
