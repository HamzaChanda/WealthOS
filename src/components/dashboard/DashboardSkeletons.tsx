import React from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export function CommandBriefSkeleton() {
    return (
        <div className="premium-glass p-8 rounded-[2.5rem] border border-white/5 space-y-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-shimmer" />
            <div className="flex items-start justify-between">
                <div className="space-y-3">
                    <Skeleton className="h-3 w-24 bg-white/10" />
                    <Skeleton className="h-8 w-48 bg-white/10" />
                </div>
                <Skeleton className="w-12 h-12 rounded-2xl bg-white/10" />
            </div>
            <div className="space-y-4 pt-4">
                <Skeleton className="h-4 w-full bg-white/10" />
                <Skeleton className="h-4 w-3/4 bg-white/10" />
            </div>
        </div>
    )
}

export function VelocityChartSkeleton() {
    return (
        <div className="premium-glass p-6 rounded-[2rem] border border-white/5 space-y-6 h-[312px]">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-2 w-20 bg-white/10" />
                    <Skeleton className="h-6 w-32 bg-white/10" />
                </div>
                <Skeleton className="h-2 w-2 rounded-full bg-white/10" />
            </div>
            <div className="h-[200px] w-full bg-white/5 rounded-[1.5rem] animate-pulse" />
        </div>
    )
}

export function AnalyticsCardSkeleton() {
    return (
        <Card className="bento-card border-0 overflow-hidden">
            <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                    <Skeleton className="w-10 h-10 rounded-xl bg-white/10" />
                    <div className="space-y-2">
                        <Skeleton className="h-2 w-16 bg-white/10" />
                        <Skeleton className="h-4 w-24 bg-white/10" />
                    </div>
                </div>
                <Skeleton className="h-2 w-full bg-white/10" />
                <div className="flex justify-between">
                    <Skeleton className="h-3 w-12 bg-white/10" />
                    <Skeleton className="h-3 w-12 bg-white/10" />
                </div>
            </CardContent>
        </Card>
    )
}

export function DashboardShellSkeleton() {
    return (
        <div className="space-y-8 pb-10 p-2 md:p-6 lg:ml-16 animate-pulse">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <CommandBriefSkeleton />
                    <VelocityChartSkeleton />
                </div>
                <div className="space-y-6">
                    <Skeleton className="h-64 w-full rounded-[2rem] bg-white/5" />
                    <Skeleton className="h-96 w-full rounded-[2rem] bg-white/5" />
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map(i => (
                    <AnalyticsCardSkeleton key={i} />
                ))}
            </div>
        </div>
    )
}
