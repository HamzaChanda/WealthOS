import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Target, Brain, Award, Zap, Bookmark } from "lucide-react"
import { cn } from "@/lib/utils"

interface MarketBenchmarkCardProps {
    benchmark: {
        percentile: string
        salaryPercentile: string
        skillPercentile: string
        grade: string
        label: string
        experienceLabel: string
        pathfinderAdvice: string
    } | null
}

export function MarketBenchmarkCard({ benchmark }: MarketBenchmarkCardProps) {
    if (!benchmark) return null;

    const rank = parseFloat(benchmark.percentile);

    return (
        <Card className="bento-card border-none bg-zinc-900/40 inner-glow overflow-hidden group h-full">
            <CardContent className="p-5 flex flex-col h-full">
                {/* Header Section */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                            <Target className="w-5 h-5 text-indigo-400" />
                        </div>
                        <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-[0.1em]">Market Rank</p>
                    </div>
                    <Badge className={cn(
                        "text-[10px] uppercase font-bold px-3 py-1 rounded-full border shadow-lg transition-colors",
                        benchmark.grade === 'S' ? "bg-amber-500/20 text-amber-400 border-amber-500/30 shadow-amber-500/10" :
                            benchmark.grade === 'A' ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-emerald-500/10" :
                                "bg-blue-600/20 text-blue-400 border-blue-500/30 shadow-blue-500/10"
                    )}>
                        {benchmark.grade}-Tier ({benchmark.percentile}th)
                    </Badge>
                </div>

                {/* Main Standing Display */}
                <div className="flex items-center gap-6 mb-8">
                    <div className="relative w-20 h-20 flex items-center justify-center">
                        <svg className="w-full h-full -rotate-90">
                            <circle
                                cx="40" cy="40" r="34"
                                className="stroke-zinc-800/50 fill-transparent"
                                strokeWidth="8"
                            />
                            <circle
                                cx="40" cy="40" r="34"
                                className={cn(
                                    "fill-transparent transition-all duration-1000",
                                    benchmark.grade === 'S' ? "stroke-amber-500" :
                                        benchmark.grade === 'A' ? "stroke-emerald-500" : "stroke-blue-500"
                                )}
                                strokeWidth="8"
                                strokeDasharray={213.6}
                                strokeDashoffset={213.6 - (213.6 * rank) / 100}
                                strokeLinecap="round"
                                style={{ filter: `drop-shadow(0 0 6px ${benchmark.grade === 'S' ? 'rgba(245,158,11,0.4)' : benchmark.grade === 'A' ? 'rgba(16,185,129,0.4)' : 'rgba(59,130,246,0.4)'})` }}
                            />
                        </svg>
                        <span className="absolute text-2xl font-black text-white">{benchmark.grade}</span>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none mb-2">Current Standing</p>
                        <p className="text-xl font-bold text-white mb-1">{benchmark.label}</p>
                        <p className="text-[11px] text-zinc-400 leading-tight italic max-w-[180px]">
                            You earn more than {benchmark.salaryPercentile}% of developers with {benchmark.experienceLabel} of experience.
                        </p>
                    </div>
                </div>

                {/* Progress Indicators */}
                <div className="space-y-4 mb-8">
                    <div className="group/bar">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest group-hover/bar:text-zinc-300 transition-colors">Salary PERCENTILE</p>
                            <span className="text-[10px] font-bold text-zinc-300 tracking-tight">{benchmark.salaryPercentile}th</span>
                        </div>
                        <div className="h-1.5 bg-zinc-800/60 rounded-full overflow-hidden border border-white/5">
                            <div
                                className="h-full bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.5)] transition-all duration-1000"
                                style={{ width: `${benchmark.salaryPercentile}%` }}
                            />
                        </div>
                    </div>
                    <div className="group/bar">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest group-hover/bar:text-zinc-300 transition-colors">SKILL PROFICIENCY</p>
                            <span className="text-[10px] font-bold text-zinc-300 tracking-tight">{benchmark.skillPercentile}th</span>
                        </div>
                        <div className="h-1.5 bg-zinc-800/60 rounded-full overflow-hidden border border-white/5">
                            <div
                                className="h-full bg-purple-500 shadow-[0_0_12px_rgba(168,85,247,0.5)] transition-all duration-1000"
                                style={{ width: `${benchmark.skillPercentile}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Pathfinder CTA Box */}
                <div className="mt-auto p-4 rounded-2xl bg-[#525dfb]/5 border border-[#525dfb]/20 relative overflow-hidden group-hover:border-[#525dfb]/40 transition-all duration-500">
                    <div className="flex items-start gap-4">
                        <div className="mt-1">
                            <Zap className="w-4 h-4 text-amber-400 fill-amber-400/20 animate-pulse" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                <p className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.15em]">Path to S-Tier</p>
                                <Bookmark className="w-3.5 h-3.5 text-indigo-400/60" />
                            </div>
                            <p className="text-[12px] text-zinc-200 leading-relaxed font-medium">
                                {benchmark.pathfinderAdvice}
                            </p>
                        </div>
                    </div>
                    {/* Background architectural glow */}
                    <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-indigo-500/10 blur-3xl rounded-full" />
                </div>
            </CardContent>
        </Card>
    )
}
