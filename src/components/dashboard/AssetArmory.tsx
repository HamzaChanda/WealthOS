'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Wallet,
    Plus,
    TrendingUp,
    Bitcoin,
    Briefcase,
    PieChart,
    Trash2,
    ChevronDown,
    ChevronUp,
    ShieldCheck,
    Gem
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Asset, AssetType } from '@prisma/client'
import { upsertAsset, deleteAsset } from '@/actions/assets.actions'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface AssetArmoryProps {
    userId: string
    initialAssets: Asset[]
    className?: string
}

const ASSET_ICONS: Record<AssetType, any> = {
    EQUITY: Briefcase,
    CRYPTO: Bitcoin,
    STOCK: TrendingUp,
    CASH_EQUIVALENT: Wallet,
    OTHER: Gem
}

export function AssetArmory({ userId, initialAssets, className }: AssetArmoryProps) {
    const [assets, setAssets] = useState<Asset[]>(initialAssets)
    const [isAdding, setIsAdding] = useState(false)
    const [isExpanded, setIsExpanded] = useState(true)

    const totalValue = assets.reduce((acc, a) => acc + a.value, 0)

    const handleAddAsset = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const name = formData.get('name') as string
        const type = formData.get('type') as AssetType
        const value = parseFloat(formData.get('value') as string)

        try {
            const newAsset = await upsertAsset(userId, { name, type, value })
            setAssets([...assets, newAsset as Asset])
            setIsAdding(false)
            toast.success("Asset added to Armory")
        } catch (error) {
            toast.error("Failed to add asset")
        }
    }

    const handleDelete = async (id: string) => {
        try {
            await deleteAsset(userId, id)
            setAssets(assets.filter(a => a.id !== id))
            toast.success("Asset removed")
        } catch (error) {
            toast.error("Failed to remove asset")
        }
    }

    return (
        <div className={cn(
            "premium-glass rounded-[2rem] border border-white/5 overflow-hidden transition-all duration-500",
            className
        )}>
            {/* Header */}
            <div className="p-6 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                        <ShieldCheck className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                        <h3 className="text-lg font-black text-white uppercase tracking-tighter italic">Asset Armory</h3>
                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Wealth Inventory</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Total Valuation</p>
                    <p className="text-xl font-black text-white italic">₹{(totalValue / 100000).toFixed(1)}L</p>
                </div>
            </div>

            <div className="p-6 space-y-6">
                {/* Asset List */}
                <div className="space-y-3">
                    {assets.map((asset) => {
                        const Icon = ASSET_ICONS[asset.type]
                        return (
                            <motion.div
                                layout
                                key={asset.id}
                                className="group flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/5 group-hover:border-white/10 transition-colors">
                                        <Icon className="w-5 h-5 text-zinc-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-white uppercase tracking-tight">{asset.name}</p>
                                        <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">{asset.type}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <p className="text-sm font-black text-zinc-300 italic">₹{(asset.value / 1000).toFixed(0)}k</p>
                                    <button
                                        onClick={() => handleDelete(asset.id)}
                                        className="p-2 rounded-lg bg-rose-500/10 text-rose-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500/20"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </motion.div>
                        )
                    })}

                    {assets.length === 0 && !isAdding && (
                        <div className="py-8 text-center border-2 border-dashed border-white/5 rounded-[2rem]">
                            <p className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.2em] italic">Armory is Empty</p>
                        </div>
                    )}
                </div>

                {/* Add Asset Form */}
                <AnimatePresence>
                    {isAdding ? (
                        <motion.form
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            onSubmit={handleAddAsset}
                            className="p-6 rounded-[2rem] bg-indigo-500/5 border border-indigo-500/10 space-y-4"
                        >
                            <div className="space-y-4">
                                <input
                                    name="name"
                                    placeholder="Asset Name (e.g. Bitcoin)"
                                    required
                                    className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-sm font-bold text-white placeholder:text-zinc-700 outline-none focus:border-indigo-500/50 transition-colors"
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <select
                                        name="type"
                                        className="bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-xs font-bold text-white outline-none appearance-none"
                                    >
                                        {Object.keys(ASSET_ICONS).map(type => (
                                            <option key={type} value={type} className="bg-zinc-900">{type}</option>
                                        ))}
                                    </select>
                                    <input
                                        name="value"
                                        type="number"
                                        placeholder="Value (INR)"
                                        required
                                        className="bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-sm font-bold text-emerald-400 placeholder:text-zinc-700 outline-none focus:border-emerald-500/50 transition-colors"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button type="button" onClick={() => setIsAdding(false)} variant="ghost" className="flex-1 rounded-xl text-[10px] font-black uppercase">Cancel</Button>
                                <Button type="submit" className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-black rounded-xl text-[10px] font-black uppercase">Add Asset</Button>
                            </div>
                        </motion.form>
                    ) : (
                        <Button
                            onClick={() => setIsAdding(true)}
                            className="w-full h-14 rounded-[1.5rem] bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-500 hover:text-white flex items-center justify-center gap-3 transition-all"
                        >
                            <Plus className="w-5 h-5" />
                            <span className="text-xs font-black uppercase tracking-widest italic">Add to Armory</span>
                        </Button>
                    )}
                </AnimatePresence>

                {/* Allocation Hint */}
                <div className="p-4 rounded-2xl bg-zinc-500/5 border border-white/5 flex items-center gap-3">
                    <PieChart className="w-4 h-4 text-zinc-600" />
                    <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-tight">
                        Your armory increases your <span className="text-white italic">Base Power (Net Worth)</span> which accelerates all Manifestation goals.
                    </p>
                </div>
            </div>
        </div>
    )
}
