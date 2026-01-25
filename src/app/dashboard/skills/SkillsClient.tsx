'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Plus,
    BookOpen,
    Clock,
    Target,
    Trash2,
    Zap,
    Award,
    TrendingUp,
    Brain,
    Code,
    Layout,
    Server,
    Database,
    Smartphone,
    Shield,
    Search,
    Sparkles
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { SkillLogForm } from '@/components/forms/SkillLogForm'
import { addOrUpdateSkill } from '@/actions/skills.actions'
import { cn } from '@/lib/utils'
import { SkillNodeData } from '@/lib/constants/skill-taxonomy'
import { toast } from 'sonner'

interface Skill {
    id: string
    skillName: string
    category: string
    proficiency: number
    hoursLearned: number
    status: string
}

interface SkillsClientProps {
    userId: string
    skills: Skill[]
    taxonomy: SkillNodeData[]
}

const CATEGORY_ICONS: Record<string, any> = {
    FRONTEND: Layout,
    BACKEND: Server,
    DEVOPS: Shield,
    DATABASE: Database,
    AI_ML: Brain,
    MOBILE: Smartphone,
    DESIGN: Award,
    SOFT_SKILLS: Zap,
    MANAGEMENT: TrendingUp,
    CORE: BookOpen,
    ADVANCED: Award,
    EXPERT: Sparkles,
    ADMIN: Shield,
    FOUNDATION: Target,
    GROWTH: TrendingUp,
    EXPANSION: Zap,
    ENDGAME: Shield,
    OTHER: Code
}

const STATUS_VARIANTS: Record<string, any> = {
    NOT_STARTED: "secondary",
    IN_PROGRESS: "warning",
    COMPLETED: "success",
    MASTERED: "default"
}

export function SkillsClient({ userId, skills, taxonomy }: SkillsClientProps) {
    const router = useRouter()
    const [showForm, setShowForm] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [addingSkill, setAddingSkill] = useState<string | null>(null)

    const handleSubmit = async (data: any) => {
        await addOrUpdateSkill(userId, data)
        setShowForm(false)
        router.refresh()
    }

    const handleQuickAdd = async (skillNode: SkillNodeData) => {
        setAddingSkill(skillNode.id)
        try {
            await addOrUpdateSkill(userId, {
                skillName: skillNode.name,
                category: skillNode.category as any,
                proficiency: 1,
                hoursLearned: 0,
                status: 'IN_PROGRESS'
            })
            toast.success(`Initialization Sequence Complete: ${skillNode.name} added.`)
            router.refresh()
        } catch (error) {
            toast.error("Initialization Failed")
        } finally {
            setAddingSkill(null)
        }
    }

    const inProgress = skills.filter(s => s.status === 'IN_PROGRESS')
    const completed = skills.filter(s => s.status === 'COMPLETED' || s.status === 'MASTERED')
    const totalHours = skills.reduce((sum, s) => sum + s.hoursLearned, 0)

    const skillNames = new Set(skills.map(s => s.skillName.toLowerCase()))
    const recommendations = taxonomy.filter(node => !skillNames.has(node.name.toLowerCase()))

    const filteredSkills = skills.filter(s =>
        s.skillName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="main-with-sidebar space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-medium">Career Velocity</h1>
                    <p className="text-sm text-muted-foreground">Track skill acquisition and its impact on your market value.</p>
                </div>
                <Button onClick={() => setShowForm(true)} size="sm">
                    <Plus className="w-4 h-4 mr-1" /> Add Skill
                </Button>
            </div>

            {/* Neural Recommendations */}
            <AnimatePresence>
                {recommendations.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-4"
                    >
                        <div className="flex items-center gap-2 px-2">
                            <Sparkles className="w-4 h-4 text-emerald-400" />
                            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-emerald-400">Neural Recommendations</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {recommendations.slice(0, 4).map(node => {
                                const Icon = CATEGORY_ICONS[node.category.toUpperCase()] || Sparkles
                                return (
                                    <div key={node.id} className="premium-glass p-5 rounded-[2rem] border border-emerald-500/10 group relative transition-all hover:border-emerald-500/30">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                                <Icon className="w-5 h-5 text-emerald-400" />
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[9px] font-black text-emerald-500 uppercase tracking-tighter">Potential Impact</p>
                                                <p className="text-xs font-black text-white italic">+₹{(node.salaryUplift / 1000).toFixed(0)}k</p>
                                            </div>
                                        </div>
                                        <h4 className="text-sm font-bold text-white mb-1">{node.name}</h4>
                                        <p className="text-[10px] text-zinc-500 line-clamp-2 leading-relaxed mb-4">{node.description}</p>

                                        <Button
                                            disabled={addingSkill === node.id}
                                            onClick={() => handleQuickAdd(node)}
                                            variant="ghost"
                                            className="w-full h-9 rounded-xl border border-white/5 bg-white/5 hover:bg-emerald-500/10 hover:border-emerald-500/20 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-emerald-400"
                                        >
                                            {addingSkill === node.id ? 'Initializing...' : 'Quick Initialize'}
                                        </Button>
                                    </div>
                                )
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-lg bg-blue-500/10">
                                <BookOpen className="w-4 h-4 text-blue-500" strokeWidth={1.5} />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Active Learning</p>
                                <p className="text-lg font-semibold tracking-tight">{inProgress.length} Skills</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-lg bg-emerald-500/10">
                                <Clock className="w-4 h-4 text-emerald-500" strokeWidth={1.5} />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Focus Time</p>
                                <p className="text-lg font-semibold tracking-tight">{totalHours.toFixed(1)} Hours</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bento-card border-0">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-lg bg-emerald-500/10">
                                < Award className="w-4 h-4 text-emerald-500" strokeWidth={1.5} />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Mastered</p>
                                <p className="text-lg font-semibold tracking-tight">{completed.length} Core Skills</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Skills Grid/List */}
            <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-4">
                        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Skill Inventory</h2>
                        <div className="relative group">
                            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search skills..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-8 pr-3 py-1 bg-accent/20 border border-border/50 rounded-full text-xs focus:outline-none focus:ring-1 focus:ring-primary w-40 group-hover:w-60 transition-all duration-300"
                            />
                        </div>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">{filteredSkills.length} Units</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredSkills.map(skill => {
                        const Icon = CATEGORY_ICONS[skill.category.toUpperCase()] || Code
                        return (
                            <Card key={skill.id} className="bento-card border-0 group transition-all duration-300">
                                <CardContent className="p-5">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center">
                                                <Icon className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-sm">{skill.skillName}</h3>
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{skill.category.replace('_', ' ')}</p>
                                            </div>
                                        </div>
                                        <Badge variant="outline" className="text-[10px] font-normal border-border/50 bg-accent/10">
                                            {skill.status.replace('_', ' ')}
                                        </Badge>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-muted-foreground">Proficiency</span>
                                            <span className="font-mono text-[10px] font-bold">{skill.proficiency}%</span>
                                        </div>
                                        <div className="progress-slim">
                                            <div
                                                className={cn(
                                                    "progress-slim-fill",
                                                    skill.status === 'MASTERED' ? "bg-primary" : "bg-emerald-500"
                                                )}
                                                style={{ width: `${skill.proficiency}%` }}
                                            />
                                        </div>
                                        <div className="flex items-center justify-between pt-1">
                                            <span className="text-[10px] text-muted-foreground uppercase">{skill.hoursLearned}h track record</span>
                                            <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <TrendingUp className="w-3 h-3 text-muted-foreground" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </div>

            {/* Add Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <Card className="w-full max-w-md border-border/50 shadow-2xl">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-lg">Add Competency</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <SkillLogForm onSubmit={handleSubmit} onClose={() => setShowForm(false)} />
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}

