'use client'

import { useState, useEffect } from 'react'
import { Plus, X, Smartphone, Share, Loader2, ShieldAlert, Globe } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'

export function InstallPWA() {
    const [installPrompt, setInstallPrompt] = useState<any>(null)
    const [showPopup, setShowPopup] = useState(false)
    const [isIOS, setIsIOS] = useState(false)
    const [isInstalling, setIsInstalling] = useState(false)
    const [isHTTP, setIsHTTP] = useState(false)

    useEffect(() => {
        console.log('[PWA] Initializing installation manager...')

        // 1. Is it secure? (PWA requires HTTPS or localhost)
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        const isSecure = window.location.protocol === 'https:' || isLocalhost
        setIsHTTP(!isSecure)

        // 2. Service Worker Registration
        if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js', { scope: '/' })
                .then(reg => console.log('[PWA] SW registered:', reg.scope))
                .catch(err => console.error('[PWA] SW failed:', err))
        }

        const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
        setIsIOS(isIOSDevice)

        // 3. Standalone Check
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone
        if (isStandalone) return

        // 4. Persistence
        const permanentDismiss = localStorage.getItem('pwa_permanent_dismiss')
        const sessionDismiss = sessionStorage.getItem('pwa_session_dismiss')
        if (permanentDismiss) return

        // 5. Native Native Prompt
        const handler = (e: any) => {
            console.log('[PWA] Native installation READY')
            e.preventDefault()
            setInstallPrompt(e)
            if (!sessionDismiss) setShowPopup(true)
        }

        window.addEventListener('beforeinstallprompt', handler)

        // 6. Fallback for iOS or forced manual check
        const timer = setTimeout(() => {
            if (!sessionDismiss && !permanentDismiss && !showPopup) {
                setShowPopup(true)
            }
        }, 4000)

        return () => {
            window.removeEventListener('beforeinstallprompt', handler)
            clearTimeout(timer)
        }
    }, [showPopup])

    const handleInstall = async () => {
        if (isHTTP) {
            alert("Security Block: PWAs can only be installed over HTTPS. Please use the HTTPS ngrok link provided earlier.")
            return
        }

        if (!installPrompt) {
            console.log('[PWA] Native prompt missing. Using fallback.')
            alert("Your browser is still validating the app. If this persists, use the 'Add to Home Screen' option in your browser menu manually.")
            return
        }

        try {
            setIsInstalling(true)
            await installPrompt.prompt()
            const { outcome } = await installPrompt.userChoice
            if (outcome === 'accepted') {
                setShowPopup(false)
                localStorage.setItem('pwa_permanent_dismiss', 'true')
            }
        } catch (err) {
            console.error('[PWA] Execution Error:', err)
        } finally {
            setIsInstalling(false)
        }
    }

    const dismiss = (permanently = false) => {
        setShowPopup(false)
        if (permanently) {
            localStorage.setItem('pwa_permanent_dismiss', 'true')
        } else {
            sessionStorage.setItem('pwa_session_dismiss', 'true')
        }
    }

    if (!showPopup) return null

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 100 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 100 }}
                className="fixed bottom-24 left-4 right-4 md:left-auto md:right-8 md:bottom-8 md:w-96 z-[200]"
            >
                <div className="bg-zinc-900/98 backdrop-blur-3xl border border-white/10 rounded-2xl p-6 shadow-[0_0_100px_rgba(0,0,0,0.9)] relative overflow-hidden ring-1 ring-white/20">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-600 to-emerald-500" />

                    <button
                        onClick={() => dismiss()}
                        className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
                    >
                        <X className="w-4 h-4 text-zinc-500" />
                    </button>

                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-emerald-500 flex items-center justify-center shadow-2xl shrink-0 border border-white/10">
                            <span className="text-white font-black text-3xl italic">W</span>
                        </div>
                        <div>
                            <h3 className="text-base font-black text-white tracking-widest uppercase italic">Deploy Dashboard</h3>
                            <p className="text-[10px] text-zinc-400 mt-1 font-bold tracking-tighter uppercase">Wealth OS Production Node</p>
                        </div>
                    </div>

                    {isHTTP ? (
                        <div className="space-y-4 bg-rose-500/10 rounded-xl p-5 border border-rose-500/20">
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase text-rose-400 tracking-widest">
                                <ShieldAlert className="w-4 h-4" />
                                <span>Security Protocol Missing</span>
                            </div>
                            <p className="text-[11px] text-rose-200/70 leading-relaxed font-medium">
                                Chrome requires <b className="text-rose-400">HTTPS</b> to enable native installation. You are currently on an insecure HTTP link.
                            </p>
                            <Button
                                onClick={() => dismiss()}
                                className="w-full h-11 font-black bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 active:scale-95 transition-all text-xs border border-rose-500/20 uppercase"
                            >
                                Switch to HTTPS
                            </Button>
                        </div>
                    ) : (isIOS || !installPrompt) ? (
                        <div className="space-y-4 bg-black/40 rounded-xl p-5 border border-white/5 shadow-inner">
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">
                                <Smartphone className="w-3.5 h-3.5" />
                                <span>Platform Manual Override</span>
                            </div>
                            <ol className="text-xs text-zinc-300 space-y-4">
                                <li className="flex items-start gap-4">
                                    <span className="w-6 h-6 rounded-lg bg-indigo-500/20 flex items-center justify-center text-[10px] font-black text-indigo-400 border border-indigo-500/20 shrink-0">01</span>
                                    <span className="pt-0.5 leading-relaxed">Open <Share className="w-3.5 h-3.5 inline mx-1.5 text-indigo-400" /> <b>Browser Actions</b> </span>
                                </li>
                                <li className="flex items-start gap-4">
                                    <span className="w-6 h-6 rounded-lg bg-indigo-500/20 flex items-center justify-center text-[10px] font-black text-indigo-400 border border-indigo-500/20 shrink-0">02</span>
                                    <span className="pt-0.5 leading-relaxed">Select <b>'Add to Home Screen'</b> <Plus className="w-3.5 h-3.5 inline border border-white/20 rounded-md ml-2" /> </span>
                                </li>
                            </ol>
                            <Button
                                onClick={() => dismiss()}
                                className="w-full h-11 font-black bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 active:scale-95 transition-all text-xs border border-indigo-500/20 uppercase"
                            >
                                Acknowledge
                            </Button>
                        </div>
                    ) : (
                        <div className="flex gap-4">
                            <Button
                                onClick={handleInstall}
                                disabled={isInstalling}
                                className="flex-1 h-12 font-black bg-white text-zinc-950 hover:bg-white/90 shadow-2xl active:scale-[0.98] transition-all text-xs uppercase tracking-widest border-none"
                            >
                                {isInstalling ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Fast Install'}
                            </Button>
                            <Button
                                onClick={() => dismiss()}
                                className="px-8 h-12 font-black bg-zinc-950 hover:bg-zinc-900 border border-white/10 active:scale-[0.98] transition-all text-xs text-white uppercase tracking-widest"
                            >
                                Later
                            </Button>
                        </div>
                    )}

                    <button
                        onClick={() => dismiss(true)}
                        className="w-full text-center text-[10px] text-zinc-600 mt-5 hover:text-indigo-400 transition-colors uppercase font-black tracking-[0.2em]"
                    >
                        Disable For This Session
                    </button>
                </div>
            </motion.div>
        </AnimatePresence>
    )
}
