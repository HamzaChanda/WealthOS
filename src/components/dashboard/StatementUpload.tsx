'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import {
    Upload,
    FileText,
    CheckCircle,
    AlertCircle,
    Loader2,
    ArrowRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { parseCSVStatement } from '@/actions/statement-parser.actions'

interface StatementUploadProps {
    userId: string
    onSuccess?: (count: number) => void
}

type UploadState = 'idle' | 'dragging' | 'uploading' | 'success' | 'error'

const BANK_OPTIONS = [
    { value: 'HDFC', label: 'HDFC Bank' },
    { value: 'ICICI', label: 'ICICI Bank' },
    { value: 'SBI', label: 'SBI' },
    { value: 'AXIS', label: 'Axis Bank' },
    { value: 'KOTAK', label: 'Kotak Mahindra' },
    { value: 'GENERIC', label: 'Other Bank' }
] as const

export default function StatementUpload({ userId, onSuccess }: StatementUploadProps) {
    const [state, setState] = useState<UploadState>('idle')
    const [bank, setBank] = useState<typeof BANK_OPTIONS[number]['value']>('GENERIC')
    const [result, setResult] = useState<{ imported: number; errors: string[] } | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFile = async (file: File) => {
        if (!file.name.endsWith('.csv')) {
            setResult({ imported: 0, errors: ['Please upload a CSV file'] })
            setState('error')
            return
        }

        setState('uploading')
        setResult(null)

        try {
            const content = await file.text()
            const response = await parseCSVStatement(userId, content, bank)

            setResult({ imported: response.imported, errors: response.errors })
            setState(response.success ? 'success' : 'error')

            if (response.imported > 0 && onSuccess) {
                onSuccess(response.imported)
            }
        } catch (error) {
            setResult({ imported: 0, errors: ['Failed to parse statement'] })
            setState('error')
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setState('idle')
        const file = e.dataTransfer.files[0]
        if (file) handleFile(file)
    }

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        setState('dragging')
    }

    const handleDragLeave = () => {
        setState('idle')
    }

    const handleClick = () => {
        fileInputRef.current?.click()
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) handleFile(file)
    }

    const reset = () => {
        setState('idle')
        setResult(null)
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    return (
        <div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/5">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                    <h3 className="font-bold text-white">Import Bank Statement</h3>
                    <p className="text-sm text-zinc-500">Auto-categorize transactions from CSV</p>
                </div>
            </div>

            {/* Bank Selector */}
            <div className="mb-4">
                <label className="block text-sm text-zinc-400 mb-2">Select your bank</label>
                <div className="grid grid-cols-3 gap-2">
                    {BANK_OPTIONS.map(option => (
                        <button
                            key={option.value}
                            onClick={() => setBank(option.value)}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${bank === option.value
                                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                    : 'bg-white/5 text-zinc-400 border border-white/5 hover:border-white/20'
                                }`}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Upload Zone */}
            <motion.div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={handleClick}
                className={`relative p-8 rounded-xl border-2 border-dashed cursor-pointer transition-all ${state === 'dragging'
                        ? 'border-blue-400 bg-blue-500/10'
                        : state === 'success'
                            ? 'border-emerald-500/30 bg-emerald-500/10'
                            : state === 'error'
                                ? 'border-rose-500/30 bg-rose-500/10'
                                : 'border-white/10 hover:border-white/20 hover:bg-white/[0.02]'
                    }`}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleInputChange}
                    className="hidden"
                />

                <div className="text-center">
                    {state === 'uploading' ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex flex-col items-center gap-3"
                        >
                            <Loader2 className="w-10 h-10 text-blue-400 animate-spin" />
                            <p className="text-zinc-400">Parsing transactions...</p>
                        </motion.div>
                    ) : state === 'success' ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex flex-col items-center gap-3"
                        >
                            <CheckCircle className="w-10 h-10 text-emerald-400" />
                            <p className="text-white font-medium">
                                {result?.imported} transactions imported!
                            </p>
                            <Button variant="outline" size="sm" onClick={reset}>
                                Upload Another
                            </Button>
                        </motion.div>
                    ) : state === 'error' ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex flex-col items-center gap-3"
                        >
                            <AlertCircle className="w-10 h-10 text-rose-400" />
                            <div className="text-center">
                                <p className="text-white font-medium">Import had issues</p>
                                {result?.imported && result.imported > 0 && (
                                    <p className="text-sm text-emerald-400">{result.imported} imported successfully</p>
                                )}
                                {result?.errors.slice(0, 2).map((err, i) => (
                                    <p key={i} className="text-xs text-rose-400 mt-1">{err}</p>
                                ))}
                            </div>
                            <Button variant="outline" size="sm" onClick={reset}>
                                Try Again
                            </Button>
                        </motion.div>
                    ) : (
                        <>
                            <Upload className={`w-10 h-10 mx-auto mb-3 ${state === 'dragging' ? 'text-blue-400' : 'text-zinc-500'
                                }`} />
                            <p className="text-white font-medium mb-1">
                                Drop your CSV file here
                            </p>
                            <p className="text-sm text-zinc-500">
                                or click to browse
                            </p>
                        </>
                    )}
                </div>
            </motion.div>

            {/* Instructions */}
            <div className="mt-4 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <p className="text-xs text-zinc-500 mb-2">
                    <span className="font-semibold text-zinc-400">How to get CSV:</span>
                </p>
                <ol className="text-xs text-zinc-500 space-y-1 list-decimal list-inside">
                    <li>Login to NetBanking</li>
                    <li>Go to Account Statement</li>
                    <li>Select date range & download as CSV</li>
                </ol>
            </div>
        </div>
    )
}
