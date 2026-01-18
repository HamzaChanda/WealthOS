'use client'

import { Sparkles, X, Lightbulb, Target, Zap, Coffee } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface AISuggestionCardProps {
    suggestion?: any
    onDismiss?: () => void
}

export function AISuggestionCard({ suggestion, onDismiss }: AISuggestionCardProps) {
    if (!suggestion) {
        return (
            <Card className="ai-card border-0">
                <CardHeader className="pb-2">
                    <CardTitle className="label-muted flex items-center gap-2">
                        <div className="sparkle-icon">
                            <Sparkles className="w-3.5 h-3.5" />
                        </div>
                        AI Intelligence
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-8 pb-12 text-center">
                    <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-10 text-indigo-400" />
                    <p className="text-sm font-bold text-slate-300">Neural Insights Offline</p>
                    <p className="text-xs text-slate-500 mt-1">Sync your financial data to wake the advisor.</p>
                </CardContent>
            </Card>
        )
    }

    const { projectSuggestion, savingTip, studyHoursToEarn, motivationalMessage } = suggestion

    return (
        <Card className="ai-card relative overflow-hidden group border-0">
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                {onDismiss && (
                    <Button variant="ghost" size="icon" onClick={onDismiss} className="h-6 w-6 text-slate-500 hover:bg-white/5">
                        <X className="w-3 h-3" />
                    </Button>
                )}
            </div>

            <CardHeader className="pb-4">
                <CardTitle className="label-muted flex items-center gap-2">
                    <div className="sparkle-icon">
                        <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    Neural Career Advisor
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* Project Suggestion */}
                {projectSuggestion && (
                    <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl group/item hover:bg-indigo-500/10 transition-colors">
                        <div className="flex items-center gap-2 mb-3">
                            <Lightbulb className="w-3.5 h-3.5 text-indigo-400" strokeWidth={2} />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400/80">Growth Project</span>
                        </div>
                        <p className="text-sm font-bold text-white tracking-tight group-hover/item:text-indigo-300 transition-colors">{projectSuggestion.name}</p>
                        <p className="text-xs text-slate-400 mt-2 leading-relaxed">{projectSuggestion.description}</p>
                        {projectSuggestion.skills && (
                            <div className="flex flex-wrap gap-1.5 mt-4">
                                {projectSuggestion.skills.map((skill: string) => (
                                    <Badge key={skill} variant="secondary" className="text-[9px] font-bold uppercase tracking-tighter px-2 py-0 h-4 bg-indigo-500/10 text-indigo-300 border-none hover:bg-indigo-500/20">
                                        {skill}
                                    </Badge>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Saving Tip */}
                {savingTip && (
                    <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                        <div className="flex items-center gap-2 mb-3">
                            <Target className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2} />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400/80">Capital Efficiency</span>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-300 font-medium">{savingTip.tip}</p>
                        {savingTip.potentialSavings && (
                            <p className="text-[10px] font-bold text-emerald-400 mt-3 uppercase tracking-widest flex items-center gap-2">
                                <span className="w-1 h-3 bg-emerald-500/30 rounded-full" />
                                Est. Delta: +₹{savingTip.potentialSavings.toLocaleString()}
                            </p>
                        )}
                    </div>
                )}

                {/* Focus Hours */}
                {studyHoursToEarn > 0 && (
                    <div className="flex items-center gap-4 p-4 bg-white/5 border border-white/5 rounded-2xl">
                        <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/10 shadow-inner">
                            <Zap className="w-4 h-4 text-indigo-400" strokeWidth={1.5} />
                        </div>
                        <div>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Efficiency Multiplier</p>
                            <p className="text-sm font-bold text-white">{studyHoursToEarn}h Deep Work Phase</p>
                        </div>
                    </div>
                )}

                {/* Motivation */}
                {motivationalMessage && (
                    <div className="relative p-6 pt-8 text-center bg-gradient-to-b from-indigo-500/5 to-transparent rounded-2xl border border-white/5">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 p-2 rounded-full bg-zinc-900 border border-white/5">
                            <Coffee className="w-3 h-3 text-indigo-400/50" />
                        </div>
                        <p className="text-xs italic text-slate-400 leading-relaxed font-medium">
                            &quot;{motivationalMessage}&quot;
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
