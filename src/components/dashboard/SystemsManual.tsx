'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Terminal,
    Zap,
    Shield,
    Target,
    TrendingUp,
    Wallet,
    LineChart,
    Compass,
    FileText,
    PieChart,
    Swords,
    Globe2,
    CheckCircle2,
    Sparkles,
    LayoutDashboard,
    ArrowUpRight,
    ArrowDownRight,
    Activity,
    Info,
    Cpu
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface ManualSection {
    id: string
    title: string
    icon: React.ElementType
    description: string
    howTo: string[]
    lore: string
    color: string
}

const SECTIONS: ManualSection[] = [
    {
        id: 'command-center',
        title: 'Neural Command Center',
        icon: Terminal,
        description: 'The primary cockpit for wealth telemetry. Monitors active financial velocity and runway levels.',
        howTo: [
            'Track "Safe-to-Spend" daily limits to prevent wealth leakage.',
            'Monitor "Runway" to see how many months your current assets cover.',
            'Use the "Quick Action" hub to import data or sync accounts.'
        ],
        lore: 'The OS calculates your velocity by intersecting spending patterns with projected raises, ensuring you never fly blind.',
        color: 'indigo'
    },
    {
        id: 'financial-engine',
        title: 'Financial Liquidity Engine',
        icon: Wallet,
        description: 'Visualizes your asset waterfall and net worth distribution.',
        howTo: [
            'Review the Net Worth Waterfall to see distribution across Cash, Equity, and Stocks.',
            'Monitor the Liquidity Ratio to ensure you have enough ready-access capital.',
            'Upload bank statements to automatically categorize and audit expenses.'
        ],
        lore: 'Capital flows like water; the engine ensures it pools in the right reservoirs for maximum growth.',
        color: 'emerald'
    },
    {
        id: 'career-matrix',
        title: 'Career Velocity Matrix',
        icon: TrendingUp,
        description: 'The skill-to-wealth projection system. Identifies market value gaps.',
        howTo: [
            'Add skills to see their estimated "Salary Uplift" based on market taxonomies.',
            'Check your "Market Percentile" to see how you rank against peers in your city.',
            'Initialize the "Skill Matrix" to unlock predictive wealth boosts.'
        ],
        lore: 'Your earnings are a function of your seasoning; the Matrix identifies the precision skills needed for the next percentile jump.',
        color: 'blue'
    },
    {
        id: 'decision-matrix',
        title: 'Decision Matrix (Simulator)',
        icon: Swords,
        description: 'The "Battle Mode" for financial scenarios. Compare Alpha vs Beta futures.',
        howTo: [
            'Adjust the "Lifestyle Inflation" slider to see how spending affects long-term wealth.',
            'Add "One-Time Spikes" (e.g., car purchase) to see the opportunity cost.',
            'Compare two scenarios side-by-side to choose the optimal path.'
        ],
        lore: 'Every decision has a counter-move; the Decision Matrix simulates the butterfly effects of your spending.',
        color: 'pink'
    },
    {
        id: 'geo-intelligence',
        title: 'Geo-Intelligence Grid',
        icon: Globe2,
        description: 'Localized market ranking and regional cost-of-labor benchmarking.',
        howTo: [
            'Set your Primary State/City during setup for localized ranking.',
            'The OS uses regional multipliers for Tier 1-3 cities (Mumbai, Bangalore, etc.).',
            'View regional benchmarks to see if you are over/underpaid for your exact location.'
        ],
        lore: 'Geography is the silent multiplier of labor value. The OS synchronizes your ranking with regional economic grids.',
        color: 'amber'
    }
]

export function SystemsManual() {
    const [activeSection, setActiveSection] = useState(SECTIONS[0].id)

    const current = SECTIONS.find(s => s.id === activeSection) || SECTIONS[0]

    return (
        <div className="flex flex-col lg:flex-row gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Sidebar Navigation */}
            <div className="w-full lg:w-72 space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600 mb-4 px-2">Navigation Logic</p>
                {SECTIONS.map((section) => {
                    const Icon = section.icon
                    const isActive = activeSection === section.id
                    return (
                        <button
                            key={section.id}
                            onClick={() => setActiveSection(section.id)}
                            className={cn(
                                "w-full flex items-center gap-3 px-4 py-4 rounded-2xl transition-all group",
                                isActive
                                    ? "bg-white/5 border border-white/10 shadow-[0_0_20px_rgba(255,255,255,0.02)]"
                                    : "hover:bg-white/[0.02] border border-transparent"
                            )}
                        >
                            <div className={cn(
                                "w-8 h-8 rounded-xl flex items-center justify-center border",
                                isActive
                                    ? `bg-${section.color}-500/20 border-${section.color}-500/30 text-${section.color}-400`
                                    : "bg-black border-white/5 text-zinc-600"
                            )}>
                                <Icon className="w-4 h-4" />
                            </div>
                            <div className="text-left">
                                <p className={cn(
                                    "text-[10px] font-black uppercase tracking-widest",
                                    isActive ? "text-white" : "text-zinc-500 group-hover:text-zinc-300"
                                )}>
                                    {section.title.split(' ')[0]}
                                </p>
                                <p className={cn(
                                    "text-xs font-bold",
                                    isActive ? "text-zinc-400" : "text-zinc-600"
                                )}>
                                    {section.title.split(' ').slice(1).join(' ')}
                                </p>
                            </div>
                        </button>
                    )
                })}
            </div>

            {/* Content Display */}
            <div className="flex-1 space-y-8">
                <div className="relative group">
                    <div className={cn(
                        "absolute -inset-[2px] blur-2xl opacity-10 transition-opacity group-hover:opacity-20 rounded-[2.5rem]",
                        `bg-gradient-to-br from-${current.color}-500/50 to-transparent`
                    )} />
                    <div className="relative premium-glass p-8 md:p-12 rounded-[2.5rem] border border-white/10 space-y-10">
                        {/* Title & Icon */}
                        <div className="flex flex-col md:flex-row md:items-center gap-8">
                            <div className={cn(
                                "w-20 h-20 rounded-3xl flex items-center justify-center border-2 shrink-0 shadow-2xl",
                                `bg-${current.color}-500/10 border-${current.color}-500/20 text-${current.color}-400`
                            )}>
                                <current.icon className="w-10 h-10" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-3xl md:text-5xl font-black text-white tracking-tighter uppercase italic">{current.title}</h3>
                                <p className="text-lg text-zinc-400 font-medium max-w-2xl leading-relaxed">{current.description}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                            {/* How To Sync */}
                            <div className="space-y-6">
                                <div className="flex items-center gap-3">
                                    <Zap className="w-5 h-5 text-indigo-400" />
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">System Operations</h4>
                                </div>
                                <div className="space-y-4">
                                    {current.howTo.map((step, i) => (
                                        <div key={i} className="flex gap-4 group/step">
                                            <div className="w-6 h-6 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-[10px] font-black text-zinc-500 shrink-0 group-hover/step:border-indigo-500/30 group-hover/step:text-indigo-400 transition-colors">
                                                {i + 1}
                                            </div>
                                            <p className="text-sm font-medium text-zinc-400 leading-relaxed">{step}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Neural Lore */}
                            <div className="space-y-6">
                                <div className="flex items-center gap-3">
                                    <Compass className="w-5 h-5 text-emerald-400" />
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Neural Lore</h4>
                                </div>
                                <div className="p-6 rounded-3xl bg-emerald-500/5 border border-emerald-500/10 italic">
                                    <p className="text-sm font-medium text-emerald-300 leading-relaxed">
                                        "{current.lore}"
                                    </p>
                                </div>
                                <div className="p-6 rounded-3xl bg-zinc-950/50 border border-white/5 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Neural Calibration</p>
                                        <Badge className="bg-emerald-500/20 text-emerald-400 border-none px-2 py-0 h-4 text-[8px] font-black">ACTIVE</Badge>
                                    </div>
                                    <p className="text-xs text-zinc-600 font-bold leading-relaxed">
                                        This system uses continuous telemetry to recalibrate your wealth baseline every 24 hours.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Interactive Display Area */}
                        <div className="pt-8 border-t border-white/5 space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Cpu className="w-5 h-5 text-blue-400" />
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Interactive Matrix Preview</h4>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Live Simulation</span>
                                </div>
                            </div>

                            <SystemPreview activeId={activeSection} color={current.color} />

                            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-start gap-4">
                                <Info className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                                <p className="text-[10px] text-zinc-500 font-medium leading-relaxed">
                                    This simulation uses high-fidelity mock data to demonstrate OS mechanics. Real dashboard telemetry will vary based on your personal financial vectors.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function SystemPreview({ activeId, color }: { activeId: string, color: string }) {
    return (
        <div className="relative aspect-video rounded-[2.5rem] bg-[#050505] border border-white/10 overflow-hidden shadow-2xl">
            {/* Background Neural Grid */}
            <div className="absolute inset-0 opacity-20"
                style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)', backgroundSize: '24px 24px' }}
            />

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeId}
                    initial={{ opacity: 0, scale: 0.98, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 1.02, y: -10 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="absolute inset-0 p-8 flex items-center justify-center"
                >
                    {activeId === 'command-center' && <CommandCenterDemo />}
                    {activeId === 'financial-engine' && <FinancialEngineDemo />}
                    {activeId === 'career-matrix' && <CareerMatrixDemo />}
                    {activeId === 'decision-matrix' && <DecisionMatrixDemo />}
                    {activeId === 'geo-intelligence' && <GeoIntelligenceDemo />}
                </motion.div>
            </AnimatePresence>

            {/* Aesthetic Corner Accents */}
            <div className="absolute top-8 left-8 w-12 h-px bg-white/10" />
            <div className="absolute top-8 left-8 h-12 w-px bg-white/10" />
            <div className="absolute bottom-8 right-8 w-12 h-px bg-white/10" />
            <div className="absolute bottom-8 right-8 h-12 w-px bg-white/10" />
        </div>
    )
}

function CommandCenterDemo() {
    return (
        <div className="w-full max-w-md space-y-6">
            <div className="grid grid-cols-2 gap-4">
                <div className="px-6 py-4 rounded-3xl bg-indigo-500/5 border border-indigo-500/10 space-y-2">
                    <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Safe-to-Spend</p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-black text-white italic">₹2,450</span>
                        <span className="text-[10px] text-zinc-500 font-bold uppercase">Today</span>
                    </div>
                    <div className="h-1 w-full bg-zinc-900 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '65%' }}
                            transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse' }}
                            className="h-full bg-indigo-500"
                        />
                    </div>
                </div>
                <div className="px-6 py-4 rounded-3xl bg-emerald-500/5 border border-emerald-500/10 space-y-2">
                    <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Final Runway</p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-black text-white italic">14.2</span>
                        <span className="text-[10px] text-zinc-500 font-bold uppercase">Months</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <TrendingUp className="w-3 h-3 text-emerald-400" />
                        <span className="text-[10px] text-emerald-400 font-black">+2.1%</span>
                    </div>
                </div>
            </div>
            <div className="p-6 rounded-[2rem] bg-zinc-950 border border-white/5 space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-indigo-400" />
                        <span className="text-[10px] font-black text-white uppercase tracking-widest">Telemetry Stream</span>
                    </div>
                    <span className="text-[9px] font-mono text-zinc-600">ID: 0x994827...</span>
                </div>
                <div className="space-y-2">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="flex items-center justify-between py-2 border-b border-white/[0.02]">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-white/10" />
                                <div className="h-2 w-24 bg-white/5 rounded-full" />
                            </div>
                            <div className="h-2 w-12 bg-white/10 rounded-full" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

function FinancialEngineDemo() {
    return (
        <div className="w-full max-w-md h-40 flex items-end justify-around gap-2 px-10">
            {[40, 70, 55, 90, 60].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-4">
                    <div className="relative w-full">
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${h}%` }}
                            transition={{ delay: i * 0.1, duration: 1 }}
                            className={cn(
                                "w-full rounded-t-2xl shadow-2xl relative",
                                i === 3 ? "bg-emerald-500" : "bg-white/10"
                            )}
                        >
                            {i === 3 && (
                                <div className="absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap bg-emerald-500 text-[10px] font-black px-2 py-1 rounded-lg">
                                    ₹4.8L Peak
                                </div>
                            )}
                        </motion.div>
                    </div>
                    <div className="text-[8px] font-black text-zinc-600 uppercase tracking-tighter">
                        {['Cash', 'Invest', 'Equity', 'Peak', 'Base'][i]}
                    </div>
                </div>
            ))}
        </div>
    )
}

function CareerMatrixDemo() {
    const stats = [
        { label: 'Market Rank', val: '84th', icon: Zap, color: 'text-blue-400' },
        { label: 'Skill Uplift', val: '₹12.5L', icon: TrendingUp, color: 'text-emerald-400' },
        { label: 'Seasoning', val: '4.2yr', icon: Activity, color: 'text-amber-400' }
    ]

    return (
        <div className="w-full flex flex-col items-center gap-8">
            <div className="relative w-24 h-24">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 rounded-full border-2 border-dashed border-blue-500/20"
                />
                <div className="absolute inset-2 rounded-full border border-blue-500/40 flex items-center justify-center">
                    <Zap className="w-8 h-8 text-blue-400" />
                </div>
            </div>
            <div className="grid grid-cols-3 gap-6 w-full max-w-sm px-4">
                {stats.map((s, i) => (
                    <div key={i} className="text-center space-y-1">
                        <div className={cn("text-[8px] font-black uppercase tracking-widest", s.color)}>{s.label}</div>
                        <div className="text-lg font-black text-white italic tracking-tighter">{s.val}</div>
                    </div>
                ))}
            </div>
        </div>
    )
}

function DecisionMatrixDemo() {
    return (
        <div className="w-full grid grid-cols-2 gap-8 px-10">
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Alpha Future</span>
                </div>
                <div className="p-4 rounded-3xl bg-indigo-500/5 border border-indigo-500/10 space-y-4">
                    <div className="grid grid-cols-3 gap-1 h-12 items-end">
                        {[4, 7, 9, 12, 10].map((v, i) => (
                            <div key={i} className="bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)] rounded-t-sm" style={{ height: `${v * 8}%` }} />
                        ))}
                    </div>
                    <div className="text-center">
                        <span className="text-xl font-black text-white italic">₹8.4Cr</span>
                        <p className="text-[8px] font-bold text-zinc-500 uppercase">20-Year NW</p>
                    </div>
                </div>
            </div>
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-rose-500" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Beta Future</span>
                </div>
                <div className="p-4 rounded-3xl bg-rose-500/5 border border-rose-500/10 space-y-4">
                    <div className="grid grid-cols-3 gap-1 h-12 items-end">
                        {[6, 8, 7, 5, 4].map((v, i) => (
                            <div key={i} className="bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)] rounded-t-sm" style={{ height: `${v * 8}%` }} />
                        ))}
                    </div>
                    <div className="text-center">
                        <span className="text-xl font-black text-white italic">₹3.2Cr</span>
                        <p className="text-[8px] font-bold text-zinc-500 uppercase">20-Year NW</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

function GeoIntelligenceDemo() {
    return (
        <div className="w-full flex flex-col items-center gap-6">
            <div className="relative w-48 h-32 bg-white/[0.02] border border-white/5 rounded-3xl overflow-hidden">
                {/* Mock Map Grid */}
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="absolute w-full h-px bg-white/[0.03]" style={{ top: `${i * 20}%` }} />
                ))}
                {[...Array(10)].map((_, i) => (
                    <div key={i} className="absolute h-full w-px bg-white/[0.03]" style={{ left: `${i * 10}%` }} />
                ))}

                {/* Pulse Marker */}
                <motion.div
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0.2, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-amber-500/20 rounded-full blur-xl"
                />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-amber-500 rounded-full border-2 border-white" />
            </div>
            <div className="text-center space-y-1">
                <span className="text-xs font-black text-white uppercase tracking-widest italic">Mumbai Sector-7</span>
                <p className="text-[10px] font-bold text-amber-500 uppercase tracking-tight">Regional Multiplier: 1.42x</p>
            </div>
        </div>
    )
}

function Badge({ children, className }: any) {
    return (
        <div className={cn("px-4 py-1 rounded-full text-xs font-medium border", className)}>
            {children}
        </div>
    )
}
