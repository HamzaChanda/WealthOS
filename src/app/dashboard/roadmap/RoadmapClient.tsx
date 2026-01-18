'use client'

import React from 'react'
import { SkillTree } from '@/components/dashboard/SkillTree'
import { WealthWaterfallChart } from '@/components/dashboard/WealthWaterfallChart'
import { RoadmapData, WealthProjectionData, SimulationParams } from '@/types'
import { ArrowLeft, Map as MapIcon, TrendingUp, Sparkles, Sliders } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { getWealthProjection } from '@/actions/projection.actions'
import { DecisionMatrix } from '@/components/dashboard/DecisionMatrix'

interface RoadmapClientProps {
    userId: string
    roadmapData: RoadmapData
    wealthProjection: WealthProjectionData
}

export function RoadmapClient({ userId, roadmapData, wealthProjection: initialProjection }: RoadmapClientProps) {
    const router = useRouter()
    const [projection, setProjection] = React.useState<WealthProjectionData>(initialProjection)
    const [isSimulating, setIsSimulating] = React.useState(false)

    const handleSimulationChange = async (params: SimulationParams) => {
        setIsSimulating(true)
        try {
            const updated = await getWealthProjection(userId, params)
            setProjection(updated)
        } catch (error) {
            console.error('Simulation Error:', error)
        } finally {
            setIsSimulating(false)
        }
    }

    return (
        <div className="max-w-7xl mx-auto space-y-12 pb-20">
            {/* Header ... */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                    <Button
                        variant="ghost"
                        onClick={() => router.push('/dashboard')}
                        className="p-0 h-auto hover:bg-transparent text-zinc-500 hover:text-white flex items-center gap-2 group transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Back to Dashboard</span>
                    </Button>
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                            <MapIcon className="w-6 h-6 text-indigo-400" />
                        </div>
                        <h1 className="text-4xl font-black text-white tracking-tighter">
                            Career <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">Roadmap</span>
                        </h1>
                    </div>
                    <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-[0.3em] pl-1">
                        Professional Skill Matrix & ROI Visualization
                    </p>
                </div>

                <div className="flex gap-4">
                    <div className="p-4 rounded-2xl premium-glass border-white/5 space-y-1">
                        <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Unexploited Value</p>
                        <p className="text-xl font-black text-emerald-400">₹{(roadmapData.totalPotentialUplift / 100000).toFixed(1)}L <span className="text-xs text-zinc-500 font-bold uppercase">/ Year</span></p>
                    </div>
                </div>
            </div>

            {/* Main Immersive Grid */}
            <div className="grid grid-cols-1 gap-12">
                {/* 1. Skill Tree (Top) */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="premium-glass p-8 md:p-12 rounded-[3.5rem] border border-white/5 relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] pointer-events-none" />
                    <div className="flex items-center gap-3 mb-10">
                        <Sparkles className="w-5 h-5 text-indigo-400" />
                        <h2 className="text-xl font-black text-white uppercase tracking-wider italic">Evolution Matrix</h2>
                    </div>
                    <SkillTree data={roadmapData} />
                </motion.div>

                {/* 2. Decision Matrix: Battle of Alternative Futures */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="premium-glass p-8 md:p-12 rounded-[3.5rem] border border-white/5 relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 w-[40%] h-[40%] bg-pink-500/5 blur-[120px] pointer-events-none" />
                    <DecisionMatrix userId={userId} />
                </motion.div>
            </div>

            {/* Footer Advice */}
            <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                <div className="w-1 px-12 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                <p className="text-zinc-500 max-w-md text-sm font-medium">
                    This roadmap is dynamically adjusted based on your mastery speed and market demand fluctuations. Update your skill logs regularly for maximum accuracy.
                </p>
            </div>
        </div>
    )
}
