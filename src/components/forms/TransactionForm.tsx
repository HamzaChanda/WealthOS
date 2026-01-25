'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { X, DollarSign, Tag, Calendar, FileText, ToggleLeft, ToggleRight, Clock, AlertCircle } from 'lucide-react'
import { TransactionCategory, TransactionType } from '@/types'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { transactionSchema, TransactionFormData, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/validation'
import { useEffect } from 'react'

interface TransactionFormProps {
    onSubmit: (data: {
        amount: number
        description: string
        category: TransactionCategory
        type: TransactionType
        isEssential: boolean
        date: Date
        effortHours?: number
    }) => Promise<void>
    onClose?: () => void
    monthlySalary?: number
    initialData?: {
        id?: string
        amount: number
        description: string
        category: TransactionCategory
        type: TransactionType
        isEssential: boolean
        date: Date
    }
}

export function TransactionForm({ onSubmit, onClose, monthlySalary = 0, initialData }: TransactionFormProps) {
    const {
        register,
        handleSubmit,
        watch,
        setValue,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<TransactionFormData>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(transactionSchema) as any,
        defaultValues: initialData ? {
            ...initialData,
            date: new Date(initialData.date)
        } : {
            type: 'EXPENSE',
            category: 'FOOD',
            isEssential: false,
            date: new Date(),
            amount: undefined,
            description: '',
            effortHours: undefined
        }
    })

    const type = watch('type')
    const amount = watch('amount')
    const isEssential = watch('isEssential')
    const category = watch('category')

    const categories = type === 'INCOME' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

    // Calculate preview impact for luxury expenses
    const previewImpact = (() => {
        const numAmount = amount
        if (numAmount && numAmount > 0 && type === 'EXPENSE' && !isEssential && monthlySalary > 0) {
            const hourlyRate = (monthlySalary / 22) / 8
            const hours = (numAmount / hourlyRate).toFixed(1)
            const isGapWarning = new Date().getDate() < 7
            return { hours, isGapWarning }
        }
        return null
    })()

    // Reset category when type changes
    useEffect(() => {
        if (type === 'INCOME') {
            setValue('category', 'SALARY')
        } else {
            setValue('category', 'FOOD')
        }
    }, [type, setValue])

    // Auto-toggle essential for luxury/entertainment
    useEffect(() => {
        if (category === 'LUXURY' || category === 'ENTERTAINMENT' || category === 'SHOPPING') {
            setValue('isEssential', false)
        }
    }, [category, setValue])

    const onFormSubmit = async (data: TransactionFormData) => {
        try {
            await onSubmit({
                amount: data.amount,
                description: data.description,
                category: data.category as TransactionCategory,
                type: data.type as TransactionType,
                isEssential: data.type === 'INCOME' ? true : data.isEssential,
                date: data.date,
                effortHours: data.category === 'FREELANCE' ? data.effortHours : undefined
            })

            toast.success(`Transaction ${initialData ? 'updated' : 'added'} successfully`, {
                description: `${data.type === 'INCOME' ? '+' : '-'}₹${data.amount.toLocaleString()} - ${data.description}`,
                duration: 4000,
            })

            reset()
            onClose?.()
        } catch (error) {
            toast.error(`Failed to ${initialData ? 'update' : 'add'} transaction`, {
                description: error instanceof Error ? error.message : 'Please try again',
                duration: 5000,
            })
        }
    }

    return (
        <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">{initialData ? 'Edit' : 'Add'} Transaction</h2>
                {onClose && (
                    <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>

            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
                {/* Type Toggle */}
                <div className="flex gap-3 p-1 bg-zinc-900/50 rounded-lg border border-zinc-700">
                    <button
                        type="button"
                        onClick={() => setValue('type', 'EXPENSE')}
                        className={`flex-1 py-3 px-4 rounded-lg font-semibold text-sm transition-all ${type === 'EXPENSE'
                            ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30 border border-rose-400'
                            : 'bg-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                            }`}
                    >
                        Expense
                    </button>
                    <button
                        type="button"
                        onClick={() => setValue('type', 'INCOME')}
                        className={`flex-1 py-3 px-4 rounded-lg font-semibold text-sm transition-all ${type === 'INCOME'
                            ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 border border-emerald-400'
                            : 'bg-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                            }`}
                    >
                        Income
                    </button>
                </div>

                {/* Amount */}
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase mb-1.5">
                        <DollarSign className="w-4 h-4" />
                        Amount
                    </label>
                    <input
                        type="number"
                        {...register('amount', { valueAsNumber: true })}
                        placeholder="Enter amount"
                        min="0"
                        step="0.01"
                        className={cn(
                            "w-full bg-zinc-900 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors placeholder:text-zinc-500",
                            errors.amount ? "border-rose-500" : "border-zinc-700"
                        )}
                    />
                    {errors.amount && (
                        <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {errors.amount.message}
                        </p>
                    )}

                    {previewImpact && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={cn(
                                "mt-3 p-3 rounded-xl border-dashed border transition-colors",
                                previewImpact.isGapWarning ? "bg-amber-500/10 border-amber-500/20" : "bg-rose-500/10 border-rose-500/20"
                            )}>
                            <p className={cn("text-[10px] font-bold uppercase tracking-widest mb-1",
                                previewImpact.isGapWarning ? "text-amber-500" : "text-rose-500")}>
                                {previewImpact.isGapWarning ? "🚨 Gap Mode Warning" : "⌛ Life-Hour Reality Check"}
                            </p>
                            <p className="text-xs text-slate-300 leading-relaxed font-medium">
                                This luxury expense costs you <span className="text-white font-bold">{previewImpact.hours} hours</span> of your life.
                                {previewImpact.isGapWarning && " You are in the pre-payday buffer zone - avoid high risk!"}
                            </p>
                        </motion.div>
                    )}
                </div>

                {/* Description */}
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase mb-1.5">
                        <FileText className="w-4 h-4" />
                        Description
                    </label>
                    <input
                        type="text"
                        {...register('description')}
                        placeholder="What was this for?"
                        className={cn(
                            "w-full bg-zinc-900 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors placeholder:text-zinc-500",
                            errors.description ? "border-rose-500" : "border-zinc-700"
                        )}
                    />
                    {errors.description && (
                        <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {errors.description.message}
                        </p>
                    )}
                </div>

                {/* Category */}
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase mb-1.5">
                        <Tag className="w-4 h-4" />
                        Category
                    </label>
                    <select
                        {...register('category')}
                        className={cn(
                            "w-full bg-zinc-900 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors capitalize",
                            errors.category ? "border-rose-500" : "border-zinc-700"
                        )}
                    >
                        {categories.map(cat => (
                            <option key={cat} value={cat} className="bg-zinc-900 text-white py-2">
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

                {/* Effort Hours (only for Freelance) */}
                {category === 'FREELANCE' && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="overflow-hidden"
                    >
                        <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase mb-1.5">
                            <Clock className="w-4 h-4 text-indigo-400" />
                            Effort Hours (Optional)
                        </label>
                        <input
                            type="number"
                            {...register('effortHours', { valueAsNumber: true })}
                            placeholder="How many hours did this take?"
                            min="0"
                            step="0.5"
                            className="w-full bg-zinc-900 text-white border border-indigo-500/30 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 hover:border-indigo-400 transition-colors placeholder:text-zinc-500"
                        />
                        <p className="text-[10px] text-indigo-400/70 mt-1.5 ml-1">Used to calculate your Arbitrage ROI vs Day Job.</p>
                    </motion.div>
                )}

                {/* Date */}
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase mb-1.5">
                        <Calendar className="w-4 h-4" />
                        Date
                    </label>
                    <input
                        type="date"
                        {...register('date', {
                            valueAsDate: true,
                        })}
                        defaultValue={new Date().toISOString().split('T')[0]}
                        className={cn(
                            "w-full bg-zinc-900 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary hover:border-zinc-600 transition-colors [color-scheme:dark]",
                            errors.date ? "border-rose-500" : "border-zinc-700"
                        )}
                    />
                    {errors.date && (
                        <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {errors.date.message}
                        </p>
                    )}
                </div>

                {/* Essential Toggle (only for expenses) */}
                {type === 'EXPENSE' && (
                    <div className="flex items-center justify-between p-3 bg-[var(--bg-tertiary)] rounded-lg">
                        <div>
                            <p className="font-medium">Essential Expense?</p>
                            <p className="text-sm text-[var(--text-muted)]">
                                Non-essential expenses affect your opportunity cost
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setValue('isEssential', !isEssential)}
                            className="text-[var(--accent-primary)]"
                        >
                            {isEssential ? (
                                <ToggleRight className="w-8 h-8" />
                            ) : (
                                <ToggleLeft className="w-8 h-8 text-[var(--text-muted)]" />
                            )}
                        </button>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary w-full"
                >
                    {isSubmitting
                        ? (initialData ? 'Updating...' : 'Adding...')
                        : (initialData ? 'Update Transaction' : `Add ${type === 'INCOME' ? 'Income' : 'Expense'}`)
                    }
                </button>
            </form>
        </div>
    )
}
