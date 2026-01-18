'use client'

import Link from 'next/link'
import {
  ArrowRight,
  Sparkles,
  TrendingUp,
  Target,
  Brain,
  BarChart3,
  Wallet,
  Shield,
  Zap,
  PieChart,
  Gauge,
  Crown,
  Rocket,
  Activity,
  ChevronRight,
  Play,
  Check,
  Star,
  MousePointer
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  RunwayDemo,
  GoalVelocityDemo,
  SpendingAIDemo,
  TaxShieldDemo,
  MarketRankDemo
} from '@/components/landing/InteractiveDemos'
import { motion } from 'framer-motion'

const FEATURES = [
  { icon: Gauge, title: 'Runway Meter', desc: 'Know exactly how many months you can survive without income', gradient: 'from-rose-500 to-orange-500', size: 'large' },
  { icon: Brain, title: 'Spending AI', desc: 'Anomaly detection that learns your patterns and predicts end-of-month balance', gradient: 'from-violet-500 to-purple-600', size: 'large' },
  { icon: TrendingUp, title: 'Market Pulsar', desc: 'See where you rank against developer salaries globally', gradient: 'from-cyan-500 to-blue-600', size: 'medium' },
  { icon: Target, title: 'Goal Velocity', desc: 'Track how fast you\'re approaching each wishlist item', gradient: 'from-emerald-500 to-teal-600', size: 'medium' },
  { icon: Shield, title: 'Tax Shield', desc: '80C, 80D, NPS optimization with regime comparison', gradient: 'from-emerald-500 to-green-600', size: 'medium' },
  { icon: Rocket, title: 'Career ROI Engine', desc: 'Simulate how each skill impacts your future CTC', gradient: 'from-indigo-500 to-violet-600', size: 'medium' },
  { icon: Zap, title: 'Decision Hub', desc: 'Spending guardians that analyze purchases before you make them', gradient: 'from-amber-500 to-orange-600', size: 'small' },
  { icon: Crown, title: 'Neural Brief', desc: 'Personalized weekly coaching from your AI financial advisor', gradient: 'from-amber-400 to-yellow-500', size: 'small' },
  { icon: BarChart3, title: 'Skill Tree', desc: 'RPG-style career progression with XP and levels', gradient: 'from-pink-500 to-rose-600', size: 'small' },
  { icon: Wallet, title: 'Safe-to-Spend', desc: 'Daily budget that protects your savings goals', gradient: 'from-sky-500 to-blue-600', size: 'small' },
  { icon: PieChart, title: 'Net Worth Tracker', desc: 'All your assets in one beautiful dashboard', gradient: 'from-fuchsia-500 to-pink-600', size: 'small' },
  { icon: Activity, title: 'Wealth Waterfall', desc: 'Visualize exactly where your money flows', gradient: 'from-teal-500 to-cyan-600', size: 'small' }
]

const STEPS = [
  { number: '01', title: 'Connect Your Data', desc: 'Import transactions via CSV or manually track your income and expenses.', icon: Wallet },
  { number: '02', title: 'Get AI Insights', desc: 'Our algorithms analyze your patterns and surface actionable opportunities.', icon: Brain },
  { number: '03', title: 'Accelerate Wealth', desc: 'Execute on personalized recommendations to maximize your financial velocity.', icon: Rocket }
]

const TESTIMONIALS = [
  { name: 'Rahul S.', role: 'Senior Developer, Bangalore', text: 'Finally, an app that understands my career is my biggest asset. The skill-to-salary projection is mind-blowing.', avatar: '👨‍💻' },
  { name: 'Priya M.', role: 'Full-Stack Engineer, Mumbai', text: 'The Spending AI caught a ₹15K subscription leak I didn\'t even know about. Paid for itself instantly.', avatar: '👩‍💻' },
  { name: 'Vikram K.', role: 'Tech Lead, Hyderabad', text: 'Goal Velocity tracker keeps me motivated. Watching my dream bike get closer every day is addictive.', avatar: '🧑‍💻' }
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-zinc-950 to-zinc-950" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-[128px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[128px] animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-zinc-950/50 border-b border-white/5">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-violet-600 blur-lg opacity-50" />
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
            </div>
            <span className="font-bold text-lg tracking-tight">Wealth OS</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-400">BETA</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="#demo" className="text-sm text-zinc-400 hover:text-white transition-colors hidden sm:block">Live Demo</Link>
            <Link href="#features" className="text-sm text-zinc-400 hover:text-white transition-colors hidden sm:block">Features</Link>
            <Button asChild size="sm" className="bg-white text-zinc-900 hover:bg-zinc-200">
              <Link href="/dashboard">Launch App <ArrowRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="container mx-auto px-6 pt-32 pb-16 lg:pt-40 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-sm text-zinc-300">Built for ambitious tech professionals</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight mb-6 leading-[1.1]">
            Your Financial
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400">
              Operating System
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Track your runway, optimize taxes, accelerate career growth, and turn your income into real assets.
            <span className="text-white font-medium"> All in one intelligent dashboard.</span>
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild size="lg" className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white shadow-lg shadow-indigo-500/25">
              <Link href="/dashboard">Get Started Free <ArrowRight className="w-5 h-5 ml-2" /></Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto border-white/10 hover:bg-white/5">
              <Link href="#demo"><Play className="w-4 h-4 mr-2" /> Try Live Demo</Link>
            </Button>
          </div>

          <div className="flex items-center justify-center gap-6 mt-12 text-sm text-zinc-500">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {['👨‍💻', '👩‍💻', '🧑‍💻', '👨‍💼'].map((emoji, i) => (
                  <div key={i} className="w-8 h-8 rounded-full bg-zinc-800 border-2 border-zinc-950 flex items-center justify-center text-sm">{emoji}</div>
                ))}
              </div>
              <span>1,000+ engineers</span>
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
              <span className="ml-1">4.9/5</span>
            </div>
          </div>
        </motion.div>
      </header>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* LIVE INTERACTIVE DEMOS */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <section id="demo" className="container mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-6">
            <MousePointer className="w-4 h-4 text-indigo-400" />
            <span className="text-sm text-indigo-300 font-medium">Interactive - Hover to pause</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            Experience It
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400"> Live</span>
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto">
            Real functionality, not mockups. See how Wealth OS works before you sign up.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0 }}
          >
            <RunwayDemo />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <GoalVelocityDemo />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <SpendingAIDemo />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <TaxShieldDemo />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="md:col-span-2 lg:col-span-1"
          >
            <MarketRankDemo />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-10"
        >
          <Button asChild size="lg" className="bg-gradient-to-r from-indigo-500 to-violet-600">
            <Link href="/dashboard">See Full Dashboard <ArrowRight className="w-5 h-5 ml-2" /></Link>
          </Button>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            Everything You Need to
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400"> Build Wealth</span>
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto">15+ intelligent features working together to accelerate your financial journey.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon
            const isLarge = feature.size === 'large'
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className={`group relative p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all duration-300 ${isLarge ? 'md:col-span-2' : ''}`}
              >
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity`} />
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">{feature.desc}</p>
                <ChevronRight className="absolute bottom-6 right-6 w-4 h-4 text-zinc-700 group-hover:text-zinc-400 group-hover:translate-x-1 transition-all" />
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            How It<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-pink-400"> Works</span>
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto">Get started in minutes. See results immediately.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {STEPS.map((step, idx) => {
            const Icon = step.icon
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="relative"
              >
                {idx < STEPS.length - 1 && (
                  <div className="hidden md:block absolute top-12 left-[60%] w-full h-px bg-gradient-to-r from-white/10 to-transparent" />
                )}
                <div className="relative p-8 rounded-2xl bg-white/[0.02] border border-white/5 text-center">
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-black">{step.number}</div>
                  <div className="w-16 h-16 rounded-2xl bg-white/5 mx-auto mb-6 flex items-center justify-center">
                    <Icon className="w-8 h-8 text-zinc-400" />
                  </div>
                  <h3 className="font-bold text-lg text-white mb-2">{step.title}</h3>
                  <p className="text-sm text-zinc-500">{step.desc}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            Loved by<span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-400"> Engineers</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {TESTIMONIALS.map((t, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="p-6 rounded-2xl bg-white/[0.02] border border-white/5"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-2xl">{t.avatar}</div>
                <div>
                  <p className="font-bold text-white">{t.name}</p>
                  <p className="text-xs text-zinc-500">{t.role}</p>
                </div>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed">"{t.text}"</p>
              <div className="flex gap-1 mt-4">
                {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="container mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative max-w-4xl mx-auto p-12 rounded-3xl overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700" />
          <div className="relative text-center">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4 text-white">Ready to Take Control?</h2>
            <p className="text-white/70 mb-8 max-w-xl mx-auto">
              Join thousands of engineers who are optimizing their wealth trajectory. Free forever for core features.
            </p>
            <Button asChild size="lg" className="bg-white text-indigo-600 hover:bg-zinc-100 font-bold shadow-xl">
              <Link href="/dashboard">Launch Dashboard <ArrowRight className="w-5 h-5 ml-2" /></Link>
            </Button>
            <p className="text-white/50 text-sm mt-6 flex items-center justify-center gap-2">
              <Check className="w-4 h-4" /> No credit card required
            </p>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold">Wealth OS</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-zinc-500">
              <Link href="#" className="hover:text-white transition-colors">Privacy</Link>
              <Link href="#" className="hover:text-white transition-colors">Terms</Link>
              <Link href="#" className="hover:text-white transition-colors">Contact</Link>
            </div>
            <p className="text-sm text-zinc-600">© 2026 Wealth OS. Built with ❤️ for engineers.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
