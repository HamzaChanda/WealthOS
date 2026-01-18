'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import Papa from 'papaparse'
import {
    Upload,
    FileText,
    X,
    ArrowRight,
    Check,
    AlertCircle,
    Database,
    Table,
    Calendar,
    Type,
    IndianRupee
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { importTransactions } from '@/actions/transaction.actions'
import { cn } from '@/lib/utils'
import { TransactionType } from '@/types'

interface CSVImporterProps {
    userId: string
    isOpen: boolean
    onClose: () => void
}

type Mapping = {
    date: string
    description: string
    amount: string
    type: string
}

export function CSVImporter({ userId, isOpen, onClose }: CSVImporterProps) {
    const [file, setFile] = useState<File | null>(null)
    const [data, setData] = useState<any[]>([])
    const [headers, setHeaders] = useState<string[]>([])
    const [mapping, setMapping] = useState<Mapping>({
        date: '',
        description: '',
        amount: '',
        type: ''
    })
    const [step, setStep] = useState<'UPLOAD' | 'MAP' | 'PREVIEW'>('UPLOAD')
    const [isImporting, setIsImporting] = useState(false)

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const selectedFile = acceptedFiles[0]
        if (selectedFile) {
            setFile(selectedFile)
            Papa.parse(selectedFile, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    setData(results.data)
                    setHeaders(Object.keys(results.data[0] || {}))
                    setStep('MAP')
                }
            })
        }
    }, [])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'text/csv': ['.csv'] },
        multiple: false
    })

    const handleImport = async () => {
        setIsImporting(true)
        try {
            const formatted = data.map(row => {
                const rawAmount = String(row[mapping.amount]).replace(/[^0-9.-]+/g, "")
                const amount = Math.abs(parseFloat(rawAmount))
                const type: TransactionType = row[mapping.type]?.toLowerCase().includes('credit') || parseFloat(rawAmount) > 0
                    ? 'INCOME'
                    : 'EXPENSE'

                return {
                    date: new Date(row[mapping.date]),
                    description: row[mapping.description],
                    amount,
                    type
                }
            }).filter(t => !isNaN(t.amount) && t.date instanceof Date && !isNaN(t.date.getTime()))

            const result = await importTransactions(userId, formatted)
            if (result.success) {
                toast.success(`Successfully imported ${result.count} transactions`)
                onClose()
            } else {
                toast.error(result.error || 'Import failed')
            }
        } catch (error) {
            toast.error('Error processing CSV data')
        } finally {
            setIsImporting(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-2xl premium-glass rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
                {/* Header */}
                <div className="p-6 border-b border-white/5 flex items-center justify-between bg-zinc-900/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                            <Database className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold tracking-tight text-white">Smart CSV Importer</h2>
                            <p className="text-xs text-zinc-500 font-medium">Batch process your financial matrix</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                        <X className="w-5 h-5 text-zinc-400" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    <AnimatePresence mode="wait">
                        {step === 'UPLOAD' && (
                            <div
                                key="upload"
                                {...getRootProps()}
                                className={cn(
                                    "border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center gap-4 transition-all cursor-pointer",
                                    isDragActive ? "border-indigo-500 bg-indigo-500/5" : "border-white/10 hover:border-white/20 bg-white/[0.02]"
                                )}
                            >
                                <input {...getInputProps()} />
                                <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center mb-2">
                                    <Upload className="w-8 h-8 text-indigo-500" />
                                </div>
                                <div className="text-center">
                                    <p className="text-lg font-bold text-white mb-1">
                                        {isDragActive ? "Drop bank statement here" : "Upload your CSV"}
                                    </p>
                                    <p className="text-sm text-zinc-500">Supported: Standard bank exports, excel CSVs</p>
                                </div>
                                <Button className="mt-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl px-6">
                                    Browse Files
                                </Button>
                            </div>
                        )}

                        {step === 'MAP' && (
                            <motion.div
                                key="map"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-6"
                            >
                                <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex gap-3">
                                    <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                                    <p className="text-xs text-amber-200/80 leading-relaxed font-medium">
                                        Map the columns from your CSV to the system fields below. We&apos;ll use these to reconstruct your timeline.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                                    <MapperField
                                        label="Transaction Date"
                                        icon={<Calendar className="w-4 h-4" />}
                                        options={headers}
                                        value={mapping.date}
                                        onChange={(v: string) => setMapping(prev => ({ ...prev, date: v }))}
                                    />
                                    <MapperField
                                        label="Description / Merchant"
                                        icon={<Type className="w-4 h-4" />}
                                        options={headers}
                                        value={mapping.description}
                                        onChange={(v: string) => setMapping(prev => ({ ...prev, description: v }))}
                                    />
                                    <MapperField
                                        label="Amount"
                                        icon={<IndianRupee className="w-4 h-4" />}
                                        options={headers}
                                        value={mapping.amount}
                                        onChange={(v: string) => setMapping(prev => ({ ...prev, amount: v }))}
                                    />
                                    <MapperField
                                        label="Type (Debit/Credit)"
                                        icon={<Table className="w-4 h-4" />}
                                        options={headers}
                                        value={mapping.type}
                                        onChange={(v: string) => setMapping(prev => ({ ...prev, type: v }))}
                                    />
                                </div>

                                <div className="pt-6 border-t border-white/5 flex gap-3">
                                    <Button variant="ghost" onClick={() => setStep('UPLOAD')} className="flex-1 rounded-2xl">
                                        Back
                                    </Button>
                                    <Button
                                        onClick={() => setStep('PREVIEW')}
                                        disabled={!mapping.date || !mapping.description || !mapping.amount}
                                        className="flex-[2] bg-indigo-500 hover:bg-indigo-600 rounded-2xl font-bold"
                                    >
                                        Verify Data <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {step === 'PREVIEW' && (
                            <motion.div
                                key="preview"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-6"
                            >
                                <div className="rounded-2xl border border-white/10 overflow-hidden">
                                    <table className="w-full text-sm">
                                        <thead className="bg-white/5 text-zinc-400 font-bold uppercase text-[10px] tracking-widest">
                                            <tr>
                                                <th className="px-4 py-3 text-left">Date</th>
                                                <th className="px-4 py-3 text-left">Description</th>
                                                <th className="px-4 py-3 text-right">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {data.slice(0, 5).map((row, i) => (
                                                <tr key={i} className="text-zinc-300">
                                                    <td className="px-4 py-3">{row[mapping.date]}</td>
                                                    <td className="px-4 py-3 truncate max-w-[200px]">{row[mapping.description]}</td>
                                                    <td className="px-4 py-3 text-right font-mono">₹{row[mapping.amount]}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <p className="text-center text-xs text-zinc-500">Showing first 5 of {data.length} transactions</p>

                                <div className="pt-6 border-t border-white/5 flex gap-3">
                                    <Button variant="ghost" onClick={() => setStep('MAP')} className="flex-1 rounded-2xl">
                                        Adjust Mapping
                                    </Button>
                                    <Button
                                        onClick={handleImport}
                                        disabled={isImporting}
                                        className="flex-[2] bg-emerald-500 hover:bg-emerald-600 rounded-2xl font-bold"
                                    >
                                        {isImporting ? "Processing Matrix..." : "Confirm & Import All"}
                                        {!isImporting && <Check className="w-4 h-4 ml-2" />}
                                    </Button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    )
}

function MapperField({ label, icon, options, value, onChange }: any) {
    return (
        <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                {icon} {label}
            </label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full h-12 bg-zinc-950/50 border border-white/5 rounded-2xl px-4 text-sm font-medium focus:outline-none focus:border-indigo-500/50 transition-all text-white"
            >
                <option value="">-- No Mapping --</option>
                {options.map((opt: string) => (
                    <option key={opt} value={opt}>{opt}</option>
                ))}
            </select>
        </div>
    )
}
