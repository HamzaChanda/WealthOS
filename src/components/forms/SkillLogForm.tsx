'use client'

import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X, BookOpen, Clock, BarChart3, AlertCircle } from 'lucide-react'
import { SkillCategory, SkillStatus } from '@/types'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { skillLogSchema, SkillLogFormData, SKILL_CATEGORIES, SKILL_STATUSES } from '@/lib/validation'

interface SkillLogFormProps {
    onSubmit: (data: {
        skillName: string
        category: SkillCategory
        proficiency: number
        hoursLearned: number
        status: SkillStatus
    }) => Promise<void>
    onClose?: () => void
}

export function SkillLogForm({ onSubmit, onClose }: SkillLogFormProps) {
    const {
        register,
        handleSubmit,
        control,
        watch,
        setValue,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<SkillLogFormData>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(skillLogSchema) as any,
        defaultValues: {
            skillName: '',
            category: 'FRONTEND',
            proficiency: 1,
            hoursLearned: 0,
            status: 'IN_PROGRESS'
        }
    })

    const proficiency = watch('proficiency')
    const status = watch('status')

    const onFormSubmit = async (data: SkillLogFormData) => {
        try {
            await onSubmit(data as {
                skillName: string
                category: SkillCategory
                proficiency: number
                hoursLearned: number
                status: SkillStatus
            })

            toast.success('Skill progress logged', {
                description: `${data.skillName} - Level ${data.proficiency}/10`,
                duration: 4000,
            })

            reset()
            onClose?.()
        } catch (error) {
            toast.error('Failed to log skill progress', {
                description: error instanceof Error ? error.message : 'Please try again',
                duration: 5000,
            })
        }
    }

    return (
        <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">Log Skill Progress</h2>
                {onClose && (
                    <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>

            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
                {/* Skill Name */}
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase mb-1.5">
                        <BookOpen className="w-4 h-4" />
                        Skill Name
                    </label>
                    <input
                        type="text"
                        {...register('skillName')}
                        placeholder="e.g., Next.js Server Actions"
                        className={cn(
                            "w-full bg-zinc-900 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors placeholder:text-zinc-500",
                            errors.skillName ? "border-rose-500" : "border-zinc-700"
                        )}
                    />
                    {errors.skillName && (
                        <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {errors.skillName.message}
                        </p>
                    )}
                </div>

                {/* Category */}
                <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase mb-1.5 block">
                        Category
                    </label>
                    <select
                        {...register('category')}
                        className={cn(
                            "w-full bg-zinc-900 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors",
                            errors.category ? "border-rose-500" : "border-zinc-700"
                        )}
                    >
                        {SKILL_CATEGORIES.map(cat => (
                            <option key={cat} value={cat} className="bg-zinc-900 text-white">
                                {cat.replace('_', ' ')}
                            </option>
                        ))}
                    </select>
                    {errors.category && (
                        <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {errors.category.message}
                        </p>
                    )}
                </div>

                {/* Hours Learned */}
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase mb-1.5">
                        <Clock className="w-4 h-4" />
                        Hours Learned Today
                    </label>
                    <input
                        type="number"
                        {...register('hoursLearned', { valueAsNumber: true })}
                        placeholder="How many hours did you study?"
                        min="0"
                        step="0.5"
                        className={cn(
                            "w-full bg-zinc-900 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors placeholder:text-zinc-500",
                            errors.hoursLearned ? "border-rose-500" : "border-zinc-700"
                        )}
                    />
                    {errors.hoursLearned && (
                        <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {errors.hoursLearned.message}
                        </p>
                    )}
                </div>

                {/* Proficiency */}
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase mb-1.5">
                        <BarChart3 className="w-4 h-4" />
                        Proficiency Level: {proficiency}/10
                    </label>
                    <Controller
                        name="proficiency"
                        control={control}
                        render={({ field }) => (
                            <input
                                type="range"
                                min="1"
                                max="10"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                className="w-full accent-[var(--accent-primary)]"
                            />
                        )}
                    />
                    <div className="flex justify-between text-xs text-[var(--text-muted)]">
                        <span>Beginner</span>
                        <span>Expert</span>
                    </div>
                    {errors.proficiency && (
                        <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {errors.proficiency.message}
                        </p>
                    )}
                </div>

                {/* Status */}
                <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase mb-1.5 block">
                        Status
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                        {SKILL_STATUSES.map(s => (
                            <button
                                key={s}
                                type="button"
                                onClick={() => setValue('status', s)}
                                className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${status === s
                                    ? 'bg-[var(--accent-primary)] text-white'
                                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)]'
                                    }`}
                            >
                                {s.replace('_', ' ')}
                            </button>
                        ))}
                    </div>
                    {errors.status && (
                        <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {errors.status.message}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary w-full"
                >
                    {isSubmitting ? 'Saving...' : 'Log Skill Progress'}
                </button>
            </form>
        </div>
    )
}
