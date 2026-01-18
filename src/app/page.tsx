'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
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
  ChevronDown,
  Play,
  Check,
  X,
  AlertTriangle,
  Clock,
  Calculator,
  Lightbulb,
  MousePointer,
  ArrowUpRight,
  BadgeIndianRupee,
  Lock,
  Database,
  Code,
  Briefcase,
  GraduationCap,
  Building,
  Laptop,
  HelpCircle,
  Minus,
  Layers
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  RunwayDemo,
  GoalVelocityDemo,
  SpendingAIDemo,
  TaxShieldDemo,
  MarketRankDemo
} from '@/components/landing/InteractiveDemos'
import { motion, AnimatePresence } from 'framer-motion'

const FEATURES = [
  { icon: Gauge, title: 'Runway Meter', desc: 'Know exactly how many months you can survive without income. Never be caught off-guard.', gradient: 'from-rose-500 to-orange-500', size: 'large' },
  { icon: Brain, title: 'Spending AI', desc: 'Machine learning that detects anomalies, predicts your end-of-month balance, and suggests budget fixes.', gradient: 'from-blue-500 to-cyan-600', size: 'large' },
  { icon: TrendingUp, title: 'Market Pulsar', desc: 'See exactly where your salary ranks among developers in your city, stack, and experience level.', gradient: 'from-cyan-500 to-blue-600', size: 'medium' },
  { icon: Target, title: 'Goal Velocity', desc: 'Visual countdown to your dreams. Track how fast you\'re approaching each wishlist item.', gradient: 'from-emerald-500 to-teal-600', size: 'medium' },
  { icon: Shield, title: 'Tax Shield', desc: 'Maximize your in-hand salary with 80C, 80D, NPS optimization and old vs new regime comparison.', gradient: 'from-emerald-500 to-green-600', size: 'medium' },
  { icon: Rocket, title: 'Career ROI Engine', desc: 'Simulate exactly how each skill you learn impacts your future CTC. Make data-driven career moves.', gradient: 'from-slate-500 to-blue-600', size: 'medium' },
  { icon: Zap, title: 'Decision Hub', desc: '24-hour purchase cooldown with impact analysis. Make smarter spending decisions.', gradient: 'from-amber-500 to-orange-600', size: 'small' },
  { icon: Crown, title: 'Neural Brief', desc: 'Personalized weekly coaching from your AI financial advisor based on your actual data.', gradient: 'from-amber-400 to-yellow-500', size: 'small' },
  { icon: BarChart3, title: 'Skill Tree', desc: 'RPG-style career progression. Track XP, levels, and skill mastery like a game.', gradient: 'from-pink-500 to-rose-600', size: 'small' },
  { icon: Wallet, title: 'Safe-to-Spend', desc: 'Daily budget that automatically protects your savings goals. Spend guilt-free.', gradient: 'from-sky-500 to-blue-600', size: 'small' },
  { icon: PieChart, title: 'Net Worth Tracker', desc: 'All your assets - bank, mutual funds, crypto, real estate - in one beautiful view.', gradient: 'from-fuchsia-500 to-pink-600', size: 'small' },
  { icon: Activity, title: 'Wealth Waterfall', desc: 'Visualize exactly where every rupee flows. Income → Expenses → Savings breakdown.', gradient: 'from-teal-500 to-cyan-600', size: 'small' }
]

const PROBLEMS = [
  { icon: AlertTriangle, problem: 'No idea where money goes', solution: 'AI-powered spending categorization' },
  { icon: Clock, problem: 'Tracking expenses is tedious', solution: 'Smart CSV import + auto-categorize' },
  { icon: Calculator, problem: 'Tax planning is confusing', solution: '80C/80D optimizer with regime comparison' },
  { icon: Target, problem: 'Goals feel far away', solution: 'Visual velocity tracking with milestones' },
  { icon: TrendingUp, problem: 'No salary market context', solution: 'Real percentile comparison by stack' },
  { icon: Lightbulb, problem: 'Career moves feel risky', solution: 'Skill-to-salary simulation engine' }
]

const STATS = [
  { value: '₹2.75L', label: 'Max Tax Savings', sublabel: 'per year with 80C + 80D + NPS' },
  { value: '12x', label: 'Goal Clarity', sublabel: 'better with visual milestones' },
  { value: '30%', label: 'Spending Reduction', sublabel: 'with anomaly detection' },
  { value: '₹15K+', label: 'Subscription Leaks', sublabel: 'average found per user' }
]

const STEPS = [
  { number: '01', title: 'Import Your Data', desc: 'Upload bank statements or add transactions manually. We auto-categorize everything.', icon: Wallet, detail: 'Supports all major banks' },
  { number: '02', title: 'Get AI Insights', desc: 'Our algorithms analyze your patterns, detect anomalies, and surface hidden opportunities.', icon: Brain, detail: 'Updated in real-time' },
  { number: '03', title: 'Execute & Grow', desc: 'Act on personalized recommendations. Watch your runway extend and goals approach faster.', icon: Rocket, detail: 'Track progress daily' }
]

const COMPARISON = [
  { feature: 'Expense Tracking', wealthos: true, spreadsheet: true, mint: true, notes: 'Auto-categorized with AI' },
  { feature: 'Runway Calculation', wealthos: true, spreadsheet: false, mint: false, notes: 'Months of survival runway' },
  { feature: 'Salary Benchmarking', wealthos: true, spreadsheet: false, mint: false, notes: 'Compare vs market by stack' },
  { feature: 'Tax Optimization', wealthos: true, spreadsheet: false, mint: false, notes: '80C/80D/NPS simulator' },
  { feature: 'Career ROI Simulation', wealthos: true, spreadsheet: false, mint: false, notes: 'Skill → Salary projection' },
  { feature: 'Goal Velocity Tracking', wealthos: true, spreadsheet: false, mint: false, notes: 'Visual countdown + milestones' },
  { feature: 'Spending Anomaly Detection', wealthos: true, spreadsheet: false, mint: true, notes: 'AI-powered pattern analysis' },
  { feature: 'Free Forever', wealthos: true, spreadsheet: true, mint: false, notes: 'Core features always free' }
]

const PERSONAS = [
  {
    icon: Laptop,
    title: 'Salaried Developers',
    desc: 'Track where your ₹1L+ salary actually goes. Optimize taxes. Watch your runway grow.',
    features: ['Tax Shield Optimizer', 'Safe-to-Spend Daily', 'Market Salary Comparison']
  },
  {
    icon: Briefcase,
    title: 'Freelancers',
    desc: 'Irregular income? We got you. Track project earnings, calculate true runway, and smooth cash flow.',
    features: ['Runway Meter', 'Income Smoothing', 'Project ROI Tracking']
  },
  {
    icon: GraduationCap,
    title: 'Career Switchers',
    desc: 'Simulate how learning React, DevOps, or AI impacts your future CTC. Make data-backed moves.',
    features: ['Career ROI Engine', 'Skill Tree', 'Salary Projection']
  },
  {
    icon: Building,
    title: 'First-Time Earners',
    desc: 'Just landed your first job? Build wealth habits from day one with guided savings goals.',
    features: ['Goal Velocity', 'Savings Milestones', 'Weekly AI Coaching']
  }
]

const FAQ = [
  {
    question: 'Is my financial data safe?',
    answer: 'Yes. Your data never leaves your device for our servers. We use local storage and browser-based processing. No bank passwords required - just upload CSV statements.'
  },
  {
    question: 'How is Wealth OS free?',
    answer: 'Core features are free forever. We plan to offer premium features like advanced AI coaching, team dashboards, and API access for power users in the future.'
  },
  {
    question: 'Which banks are supported?',
    answer: 'Any bank that lets you export transactions as CSV works. This includes HDFC, ICICI, SBI, Axis, Kotak, and most others. We auto-detect the format.'
  },
  {
    question: 'Do I need to link my bank account?',
    answer: 'No. We never ask for bank credentials. You manually upload CSV files or enter transactions. Your financial data stays 100% in your control.'
  },
  {
    question: 'How accurate is the salary benchmarking?',
    answer: 'We use aggregated market data from multiple sources including industry surveys, job postings, and community contributions. Ranges are accurate to ±10-15%.'
  },
  {
    question: 'Can I use this on mobile?',
    answer: 'The web app is fully responsive and works great on mobile browsers. Native iOS/Android apps are on our roadmap for 2026.'
  }
]

const PRICING = [
  {
    name: 'Free',
    price: '₹0',
    period: 'forever',
    desc: 'Everything you need to get started',
    features: [
      'Unlimited transactions',
      'Runway Meter',
      'Tax Shield Optimizer',
      'Goal Velocity Tracker',
      'Spending AI (basic)',
      'Market Salary Comparison',
      'CSV Import'
    ],
    cta: 'Start Free',
    highlighted: false
  },
  {
    name: 'Pro',
    price: '₹299',
    period: '/month',
    desc: 'Advanced features for power users',
    features: [
      'Everything in Free',
      'Advanced AI Coaching',
      'Custom Categories',
      'Export Reports (PDF)',
      'Priority Support',
      'API Access',
      'Team Dashboards (soon)'
    ],
    cta: 'Coming Soon',
    highlighted: true,
    badge: 'COMING SOON'
  }
]

const FEATURE_DEEP_DIVE = [
  {
    icon: Gauge,
    title: 'Runway Meter',
    subtitle: 'Your Financial Safety Net',
    gradient: 'from-rose-500 to-orange-500',
    description: 'See exactly how many months you can survive without income. The Runway Meter calculates your burn rate and shows a real-time countdown.',
    benefits: ['Never be financially blindsided', 'Plan career moves with confidence', 'Know when to cut spending'],
    howItWorks: 'We analyze your monthly expenses, subtract from your liquid assets, and project how long your runway extends. Updated daily as you log transactions.',
    metric: '8.2 months',
    metricLabel: 'Average runway'
  },
  {
    icon: Brain,
    title: 'Spending AI',
    subtitle: 'Your Pattern Detective',
    gradient: 'from-blue-500 to-cyan-600',
    description: 'Machine learning that learns YOUR spending patterns. Detects unusual spikes, predicts month-end balance, and suggests smart budget adjustments.',
    benefits: ['Catch subscription creep', 'Predict overspending before it happens', 'Get personalized budget advice'],
    howItWorks: 'Our AI compares your current month to your historical patterns. When spending in any category exceeds your norm by 30%+, you get an instant alert.',
    metric: '₹15K+',
    metricLabel: 'Avg. savings found'
  },
  {
    icon: TrendingUp,
    title: 'Market Pulsar',
    subtitle: 'Know Your Worth',
    gradient: 'from-cyan-500 to-blue-600',
    description: 'See exactly where your salary ranks compared to others in your role, city, and tech stack. No more guessing if you\'re underpaid.',
    benefits: ['Negotiate with data', 'Plan skill investments strategically', 'Track your market position'],
    howItWorks: 'We aggregate salary data from industry surveys, job postings, and community contributions. You see your percentile rank and gap to next tier.',
    metric: 'Top 28%',
    metricLabel: 'Your market rank'
  },
  {
    icon: Target,
    title: 'Goal Velocity',
    subtitle: 'Dreams On A Timeline',
    gradient: 'from-emerald-500 to-teal-600',
    description: 'Add your wishlist items - a bike, vacation, or emergency fund. Watch the countdown as your savings velocity gets you closer every day.',
    benefits: ['Visual motivation', 'Milestone celebrations', 'Velocity tracking (speeding up or slowing down)'],
    howItWorks: 'We calculate your daily net savings rate and project exactly when you\'ll hit each goal. Milestones at 25%, 50%, 75% keep you motivated.',
    metric: '87 days',
    metricLabel: 'To Honda Hornet'
  },
  {
    icon: Shield,
    title: 'Tax Shield',
    subtitle: 'Maximize Take-Home',
    gradient: 'from-emerald-500 to-green-600',
    description: 'The Indian tax system is complex. We simplify it. See exactly how much you can save with 80C, 80D, and NPS investments.',
    benefits: ['Old vs New regime comparison', 'Investment recommendations', 'Real-time tax liability'],
    howItWorks: 'We track your existing investments, calculate remaining limits, and show exactly how much tax you\'ll save with each ₹1,000 invested.',
    metric: '₹46,800',
    metricLabel: 'Potential savings'
  },
  {
    icon: Rocket,
    title: 'Career ROI Engine',
    subtitle: 'Skill = Salary',
    gradient: 'from-slate-500 to-blue-600',
    description: 'Before you spend 100 hours learning a new skill, know the ROI. See how each skill impacts your market value.',
    benefits: ['Data-driven skill selection', 'CTC projection models', 'Time-to-payback estimates'],
    howItWorks: 'We analyze market demand for skills and calculate the expected salary bump. You see exactly how much each skill adds to your CTC.',
    metric: '+₹4.2L',
    metricLabel: 'Avg. skill ROI'
  }
]

// Detailed Feature Card Component
function FeatureDeepDiveCard({ feature, index }: { feature: typeof FEATURE_DEEP_DIVE[0], index: number }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const Icon = feature.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className={`relative rounded-3xl overflow-hidden transition-all duration-500 ${isExpanded ? 'bg-white/[0.05]' : 'bg-white/[0.02]'
        } border border-white/10 hover:border-white/20`}
    >
      {/* Header - Always Visible */}
      <div
        className="p-6 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <motion.div
              className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-lg`}
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              <Icon className="w-7 h-7 text-white" />
            </motion.div>
            <div>
              <h3 className="text-xl font-bold text-white">{feature.title}</h3>
              <p className="text-sm text-zinc-400">{feature.subtitle}</p>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-2xl font-black bg-gradient-to-r ${feature.gradient} bg-clip-text text-transparent`}>
              {feature.metric}
            </p>
            <p className="text-xs text-zinc-500">{feature.metricLabel}</p>
          </div>
        </div>

        <p className="mt-4 text-zinc-400 leading-relaxed">{feature.description}</p>

        {/* Expand Indicator */}
        <div className="flex items-center justify-center mt-4">
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center"
          >
            <ChevronDown className="w-4 h-4 text-zinc-400" />
          </motion.div>
        </div>
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6 border-t border-white/5 pt-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Benefits */}
                <div>
                  <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    Benefits
                  </h4>
                  <ul className="space-y-2">
                    {feature.benefits.map((benefit, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-center gap-2 text-sm text-zinc-300"
                      >
                        <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${feature.gradient}`} />
                        {benefit}
                      </motion.li>
                    ))}
                  </ul>
                </div>

                {/* How It Works */}
                <div>
                  <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    How It Works
                  </h4>
                  <p className="text-sm text-zinc-400 leading-relaxed">{feature.howItWorks}</p>
                </div>
              </div>

              {/* CTA */}
              <div className="mt-6 flex justify-center">
                <Link
                  href="/dashboard"
                  className={`inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r ${feature.gradient} text-white font-semibold text-sm hover:opacity-90 transition-opacity`}
                >
                  Try {feature.title} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// Interactive Tax Calculator Widget
function TaxCalculatorWidget() {
  const [ctc, setCtc] = useState(1200000)
  const [showResults, setShowResults] = useState(false)

  const calculateSavings = () => {
    const section80C = Math.min(150000, ctc * 0.1)
    const section80D = 25000
    const nps = 50000
    const totalDeduction = section80C + section80D + nps
    const taxRate = ctc > 1500000 ? 0.3 : ctc > 1000000 ? 0.2 : 0.1
    const taxSaved = totalDeduction * taxRate
    return { section80C, section80D, nps, totalDeduction, taxSaved }
  }

  const savings = calculateSavings()

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="relative p-8 rounded-3xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl" />

      <div className="relative">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <Calculator className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Tax Savings Calculator</h3>
            <p className="text-sm text-zinc-400">See your potential savings instantly</p>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm text-zinc-400 mb-2">Your Annual CTC</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">₹</span>
            <input
              type="range"
              min={400000}
              max={5000000}
              step={100000}
              value={ctc}
              onChange={(e) => { setCtc(Number(e.target.value)); setShowResults(true) }}
              className="w-full h-2 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-emerald-500"
            />
          </div>
          <div className="flex justify-between mt-2 text-sm">
            <span className="text-zinc-500">₹4L</span>
            <span className="text-2xl font-black text-emerald-400">₹{(ctc / 100000).toFixed(1)}L</span>
            <span className="text-zinc-500">₹50L</span>
          </div>
        </div>

        <AnimatePresence>
          {showResults && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-3"
            >
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-white/5 text-center">
                  <p className="text-xs text-zinc-500 mb-1">80C</p>
                  <p className="font-bold text-white">₹{(savings.section80C / 1000).toFixed(0)}K</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 text-center">
                  <p className="text-xs text-zinc-500 mb-1">80D</p>
                  <p className="font-bold text-white">₹{(savings.section80D / 1000).toFixed(0)}K</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 text-center">
                  <p className="text-xs text-zinc-500 mb-1">NPS</p>
                  <p className="font-bold text-white">₹{(savings.nps / 1000).toFixed(0)}K</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-center">
                <p className="text-sm text-emerald-300 mb-1">Potential Tax Saved</p>
                <p className="text-3xl font-black text-emerald-400">₹{(savings.taxSaved / 1000).toFixed(0)}K</p>
                <p className="text-xs text-zinc-500 mt-1">per year</p>
              </div>

              <Button asChild className="w-full bg-gradient-to-r from-emerald-500 to-teal-600">
                <Link href="/dashboard">Get Full Tax Analysis <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {!showResults && (
          <p className="text-center text-zinc-500 text-sm">← Drag the slider to see your savings</p>
        )}
      </div>
    </motion.div>
  )
}

// Founder Story Section
function FounderStory() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="relative p-8 md:p-12 rounded-3xl bg-gradient-to-br from-white/[0.03] to-transparent border border-white/10"
    >
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Avatar */}
          <div className="shrink-0">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-slate-500 to-blue-600 flex items-center justify-center text-4xl shadow-xl">
              👨‍💻
            </div>
          </div>

          {/* Story */}
          <div>
            <p className="text-lg text-zinc-300 leading-relaxed mb-4">
              "I built Wealth OS because I was tired of not knowing where my money went. As a developer earning ₹20L+,
              I still felt financially confused. Spreadsheets were tedious. Mint didn't understand Indian taxes.
              So I built what I needed — <span className="text-white font-semibold">a command center for my financial life</span>."
            </p>
            <div className="flex items-center gap-3">
              <div>
                <p className="font-bold text-white">Hamza Chanda</p>
                <p className="text-sm text-zinc-500">Full-Stack Developer & Creator</p>
              </div>
              <div className="flex gap-2 ml-auto">
                <Link href="https://github.com/HamzaChanda" target="_blank" className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                  <Code className="w-4 h-4 text-zinc-400" />
                </Link>
                <Link href="https://twitter.com" target="_blank" className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                  <ArrowUpRight className="w-4 h-4 text-zinc-400" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// Risk Reversal Guarantees
function RiskReversalBadges() {
  const guarantees = [
    { icon: Lock, text: 'Delete all data anytime', subtext: 'One-click data wipe' },
    { icon: Database, text: 'Export your data', subtext: 'CSV/JSON export' },
    { icon: Shield, text: 'No vendor lock-in', subtext: 'Your data, your rules' },
    { icon: Code, text: 'Open source', subtext: 'Inspect the code' }
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {guarantees.map((g, i) => {
        const Icon = g.icon
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="p-4 rounded-xl bg-white/[0.02] border border-white/5 text-center"
          >
            <Icon className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-white">{g.text}</p>
            <p className="text-xs text-zinc-500">{g.subtext}</p>
          </motion.div>
        )
      })}
    </div>
  )
}

// Sticky CTA Bar
function StickyCTABar() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 600)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-zinc-950/90 backdrop-blur-xl border-t border-white/10"
        >
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-white font-medium">Ready to take control of your finances?</p>
              <p className="text-sm text-zinc-500">Free forever. No credit card required.</p>
            </div>
            <Button asChild className="bg-gradient-to-r from-slate-500 to-blue-600 shadow-lg shrink-0">
              <Link href="/dashboard">
                Launch Dashboard <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Floating Dashboard Mockup
function DashboardMockup() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.8 }}
      className="relative mt-16 max-w-5xl mx-auto"
    >
      {/* Glow Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-slate-500/20 via-blue-500/20 to-cyan-500/20 blur-3xl -z-10" />

      {/* Browser Frame */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/80 backdrop-blur-xl overflow-hidden shadow-2xl shadow-black/50">
        {/* Browser Bar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-zinc-900">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-rose-500" />
            <div className="w-3 h-3 rounded-full bg-amber-500" />
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
          </div>
          <div className="flex-1 flex justify-center">
            <div className="px-4 py-1 rounded-lg bg-zinc-800 text-xs text-zinc-400 font-mono">
              wealthos.app/dashboard
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="p-6 bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900">
          <div className="grid grid-cols-4 gap-4">
            {/* Runway Card */}
            <motion.div
              className="col-span-2 p-4 rounded-xl bg-gradient-to-br from-rose-500/10 to-orange-500/10 border border-rose-500/20"
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Gauge className="w-4 h-4 text-rose-400" />
                <span className="text-xs text-zinc-400">Runway</span>
              </div>
              <p className="text-2xl font-black text-white">8.2 months</p>
              <div className="mt-2 h-1.5 rounded-full bg-zinc-800">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-500"
                  animate={{ width: ['60%', '68%', '60%'] }}
                  transition={{ duration: 4, repeat: Infinity }}
                />
              </div>
            </motion.div>

            {/* Safe to Spend */}
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <Wallet className="w-4 h-4 text-emerald-400" />
                <span className="text-xs text-zinc-400">Safe to Spend</span>
              </div>
              <p className="text-xl font-black text-emerald-400">₹2,450</p>
              <p className="text-[10px] text-zinc-500">today</p>
            </div>

            {/* Tax Savings */}
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-cyan-400" />
                <span className="text-xs text-zinc-400">Tax Shield</span>
              </div>
              <p className="text-xl font-black text-cyan-400">₹45K</p>
              <p className="text-[10px] text-zinc-500">potential savings</p>
            </div>

            {/* Goal Progress */}
            <div className="col-span-2 p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-400" />
                  <span className="text-xs text-zinc-400">Honda Hornet 2.0</span>
                </div>
                <span className="text-xs text-zinc-500">87 days</span>
              </div>
              <div className="h-2 rounded-full bg-zinc-800">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-500"
                  animate={{ width: ['42%', '48%', '42%'] }}
                  transition={{ duration: 5, repeat: Infinity }}
                />
              </div>
            </div>

            {/* Market Rank */}
            <div className="col-span-2 p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <span className="text-xs text-zinc-400">Market Position</span>
              </div>
              <p className="text-xl font-black text-white">Top 28%</p>
              <p className="text-[10px] text-emerald-400">+₹2.4L to next tier</p>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Labels */}
      <motion.div
        className="absolute -left-4 top-1/4 px-3 py-1.5 rounded-full bg-rose-500/20 border border-rose-500/30 text-xs text-rose-300 font-medium"
        animate={{ x: [0, -5, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        Live Runway
      </motion.div>
      <motion.div
        className="absolute -right-4 top-1/3 px-3 py-1.5 rounded-full bg-blue-500/20 border border-blue-500/30 text-xs text-blue-300 font-medium"
        animate={{ x: [0, 5, 0] }}
        transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
      >
        Goal Tracking
      </motion.div>
      <motion.div
        className="absolute -right-8 bottom-1/4 px-3 py-1.5 rounded-full bg-cyan-500/20 border border-cyan-500/30 text-xs text-cyan-300 font-medium"
        animate={{ x: [0, 5, 0] }}
        transition={{ duration: 2, repeat: Infinity, delay: 1 }}
      >
        Market Intel
      </motion.div>
    </motion.div>
  )
}

// FAQ Item Component
function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="border-b border-white/5">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-5 flex items-center justify-between text-left group"
      >
        <span className="font-medium text-white group-hover:text-slate-400 transition-colors">{question}</span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
          <ChevronDown className="w-5 h-5 text-zinc-500" />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-zinc-400 text-sm leading-relaxed">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Floating numbers animation
function FloatingNumbers() {
  const numbers = ['₹', '12%', '6mo', '₹50K', '80C', '15L', '+₹2K']
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {numbers.map((num, i) => (
        <motion.div
          key={i}
          className="absolute text-white/5 font-black text-4xl"
          style={{ left: `${10 + i * 12}%`, top: `${20 + (i % 3) * 25}%` }}
          animate={{ y: [0, -20, 0], opacity: [0.03, 0.08, 0.03], rotate: [0, 5, 0] }}
          transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.5 }}
        >
          {num}
        </motion.div>
      ))}
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900/20 via-zinc-950 to-zinc-950" />
        <motion.div
          className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[150px]"
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.15, 0.1] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[150px]"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.15, 0.1, 0.15] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-zinc-950/70 border-b border-white/5">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-500 to-blue-600 blur-xl opacity-50 group-hover:opacity-80 transition-opacity" />
              <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-slate-500 to-blue-600 flex items-center justify-center shadow-lg shadow-slate-500/25">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
            </div>
            <div>
              <span className="font-black text-lg tracking-tight">Wealth OS</span>
              <span className="ml-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 text-[9px] font-black text-emerald-400 uppercase tracking-wider">Beta</span>
            </div>
          </motion.div>
          <motion.div
            className="flex items-center gap-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Link href="#features" className="text-sm text-zinc-400 hover:text-white transition-colors hidden md:block font-medium">Features</Link>
            <Link href="#pricing" className="text-sm text-zinc-400 hover:text-white transition-colors hidden md:block font-medium">Pricing</Link>
            <Link href="#faq" className="text-sm text-zinc-400 hover:text-white transition-colors hidden md:block font-medium">FAQ</Link>
            <Button asChild className="bg-gradient-to-r from-slate-500 to-blue-600 hover:from-slate-600 hover:to-blue-700 shadow-lg shadow-slate-500/25">
              <Link href="/dashboard">Launch Free <ArrowRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative container mx-auto px-6 pt-32 pb-8 lg:pt-40 lg:pb-12">
        <FloatingNumbers />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-5xl mx-auto text-center relative"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-white/5 to-white/10 border border-white/10 mb-8 backdrop-blur-sm"
          >
            <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 2, repeat: Infinity }}>
              <BadgeIndianRupee className="w-4 h-4 text-emerald-400" />
            </motion.div>
            <span className="text-sm text-zinc-200 font-medium">The operating system your money deserves</span>
          </motion.div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight mb-8 leading-[1.05]">
            <motion.span initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="block">
              Stop Wondering.
            </motion.span>
            <motion.span initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="block text-transparent bg-clip-text bg-gradient-to-r from-slate-400 via-blue-400 to-cyan-400">
              Start Engineering
            </motion.span>
            <motion.span initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="block">
              Your Wealth.
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="text-lg sm:text-xl text-zinc-400 mb-10 max-w-3xl mx-auto leading-relaxed"
          >
            Track your financial runway. Optimize taxes. Benchmark your salary.
            Simulate career moves. All powered by AI that learns <span className="text-white font-semibold">your</span> patterns.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button asChild size="lg" className="w-full sm:w-auto bg-gradient-to-r from-slate-500 to-blue-600 hover:from-slate-600 hover:to-blue-700 text-white shadow-xl shadow-slate-500/30 text-base px-8 h-14">
              <Link href="/dashboard">Start Free — No Card Required <ArrowRight className="w-5 h-5 ml-2" /></Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto border-white/10 hover:bg-white/5 text-base px-8 h-14">
              <Link href="#demo"><Play className="w-4 h-4 mr-2" /> See It In Action</Link>
            </Button>
          </motion.div>
        </motion.div>

        {/* Dashboard Mockup */}
        <DashboardMockup />
      </header>

      {/* Trust Signals */}
      <section className="container mx-auto px-6 py-12">
        <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-zinc-500">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            <span>Data Stays Local</span>
          </div>
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-slate-400" />
            <span>No Bank Login Required</span>
          </div>
          <div className="flex items-center gap-2">
            <Code className="w-4 h-4 text-cyan-400" />
            <span>Built with Next.js + MongoDB</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>100% Free Core Features</span>
          </div>
        </div>
      </section>

      {/* Problem → Solution Section */}
      <section className="container mx-auto px-6 py-20">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            Sound <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-orange-400">Familiar?</span>
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto">Every pain point, solved with intelligent automation.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {PROBLEMS.map((item, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.1 }}
              className="group relative p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-slate-500/30 transition-all duration-500"
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-slate-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center shrink-0">
                    <X className="w-5 h-5 text-rose-400" />
                  </div>
                  <p className="text-zinc-300 font-medium pt-2">{item.problem}</p>
                </div>
                <motion.div className="flex items-center gap-2 mb-4" initial={{ width: 0 }} whileInView={{ width: '100%' }} viewport={{ once: true }} transition={{ delay: 0.5 + idx * 0.1, duration: 0.5 }}>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-500/50 to-transparent" />
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </motion.div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                    <Check className="w-5 h-5 text-emerald-400" />
                  </div>
                  <p className="text-white font-semibold pt-2">{item.solution}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {STATS.map((stat, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: idx * 0.1 }}
              className="p-6 rounded-2xl bg-gradient-to-br from-white/[0.03] to-white/[0.01] border border-white/5 text-center"
            >
              <motion.p className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-400 to-blue-400 mb-2"
                initial={{ scale: 0.5 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 + idx * 0.1, type: 'spring' }}
              >{stat.value}</motion.p>
              <p className="text-white font-semibold text-sm mb-1">{stat.label}</p>
              <p className="text-zinc-500 text-xs">{stat.sublabel}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Instant Tax Calculator */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            Try It <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">Right Now</span>
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto">No signup required. See your potential tax savings instantly.</p>
        </div>
        <div className="max-w-lg mx-auto">
          <TaxCalculatorWidget />
        </div>
      </section>

      {/* Feature Deep Dive */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-500/10 border border-slate-500/20 mb-6">
            <Layers className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-300 font-medium">Click to explore</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            Deep Dive Into <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-400 to-blue-400">Each Feature</span>
          </h2>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            Tap any card to see exactly how it works, what benefits you get, and real metrics from the dashboard.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {FEATURE_DEEP_DIVE.map((feature, idx) => (
            <FeatureDeepDiveCard key={feature.title} feature={feature} index={idx} />
          ))}
        </div>
      </section>

      {/* Comparison Table */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            Why <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-400 to-blue-400">Wealth OS?</span>
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto">See how we compare to the alternatives.</p>
        </div>

        <div className="max-w-4xl mx-auto overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-4 px-4 text-sm font-medium text-zinc-400">Feature</th>
                <th className="py-4 px-4 text-center">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-400 to-blue-400 font-bold">Wealth OS</span>
                </th>
                <th className="py-4 px-4 text-center text-sm text-zinc-400">Spreadsheet</th>
                <th className="py-4 px-4 text-center text-sm text-zinc-400">Mint/YNAB</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row, idx) => (
                <motion.tr
                  key={idx}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                  className="border-b border-white/5"
                >
                  <td className="py-4 px-4">
                    <p className="text-sm font-medium text-white">{row.feature}</p>
                    <p className="text-xs text-zinc-500">{row.notes}</p>
                  </td>
                  <td className="py-4 px-4 text-center">
                    {row.wealthos ? <Check className="w-5 h-5 text-emerald-400 mx-auto" /> : <Minus className="w-5 h-5 text-zinc-600 mx-auto" />}
                  </td>
                  <td className="py-4 px-4 text-center">
                    {row.spreadsheet ? <Check className="w-5 h-5 text-zinc-400 mx-auto" /> : <Minus className="w-5 h-5 text-zinc-600 mx-auto" />}
                  </td>
                  <td className="py-4 px-4 text-center">
                    {row.mint ? <Check className="w-5 h-5 text-zinc-400 mx-auto" /> : <Minus className="w-5 h-5 text-zinc-600 mx-auto" />}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Personas */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            Built For <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">You</span>
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto">Whether you're salaried, freelancing, or switching careers.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {PERSONAS.map((persona, idx) => {
            const Icon = persona.icon
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="p-6 rounded-2xl bg-gradient-to-br from-white/[0.03] to-transparent border border-white/5 hover:border-slate-500/30 transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-500/20 to-blue-500/20 border border-slate-500/30 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-slate-400" />
                </div>
                <h3 className="font-bold text-white mb-2">{persona.title}</h3>
                <p className="text-sm text-zinc-400 mb-4">{persona.desc}</p>
                <div className="space-y-2">
                  {persona.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-zinc-500">
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Interactive Demos */}
      <section id="demo" className="container mx-auto px-6 py-20">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-500/10 border border-slate-500/20 mb-6">
            <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
              <MousePointer className="w-4 h-4 text-slate-400" />
            </motion.div>
            <span className="text-sm text-slate-300 font-medium">Live & Interactive</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            Try It <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-400 to-blue-400">Right Now</span>
          </h2>
          <p className="text-zinc-400 max-w-2xl mx-auto">Real working components. Hover to explore. These are the actual features you'll get.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}><RunwayDemo /></motion.div>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}><GoalVelocityDemo /></motion.div>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}><SpendingAIDemo /></motion.div>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }}><TaxShieldDemo /></motion.div>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.4 }} className="md:col-span-2 lg:col-span-1"><MarketRankDemo /></motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">15+ Features</span> That Work
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto">Not bloated. Not confusing. Tools that ambitious professionals actually need.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-7xl mx-auto">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon
            return (
              <motion.div key={feature.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.03 }}
                whileHover={{ y: -5 }}
                className={`group relative p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/20 transition-all cursor-pointer ${feature.size === 'large' ? 'md:col-span-2' : ''}`}
              >
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity`} />
                <motion.div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 shadow-lg`} whileHover={{ scale: 1.1, rotate: 5 }}>
                  <Icon className="w-6 h-6 text-white" />
                </motion.div>
                <h3 className="font-bold text-white mb-2 text-lg">{feature.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{feature.desc}</p>
                <ChevronRight className="absolute bottom-6 right-6 w-5 h-5 text-zinc-700 group-hover:text-white group-hover:translate-x-2 transition-all" />
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            Setup in <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-pink-400">5 Minutes</span>
          </h2>
          <p className="text-zinc-400">From zero to financial clarity. No complex onboarding.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {STEPS.map((step, idx) => {
            const Icon = step.icon
            return (
              <motion.div key={step.number} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.15 }} className="relative">
                {idx < STEPS.length - 1 && <div className="hidden md:block absolute top-16 left-[60%] w-full h-px bg-gradient-to-r from-slate-500/30 to-transparent" />}
                <div className="relative p-8 rounded-3xl bg-gradient-to-br from-white/[0.03] to-transparent border border-white/5">
                  <div className="absolute -top-5 left-8 w-10 h-10 rounded-full bg-gradient-to-br from-slate-500 to-blue-600 flex items-center justify-center text-sm font-black shadow-lg">{step.number}</div>
                  <div className="w-20 h-20 rounded-2xl bg-white/5 mx-auto mb-6 flex items-center justify-center">
                    <Icon className="w-10 h-10 text-zinc-300" />
                  </div>
                  <h3 className="font-bold text-xl text-white mb-3 text-center">{step.title}</h3>
                  <p className="text-sm text-zinc-400 text-center mb-4">{step.desc}</p>
                  <p className="text-xs text-slate-400 text-center font-medium">{step.detail}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            Simple <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Pricing</span>
          </h2>
          <p className="text-zinc-400">Free forever for what matters. Premium for power users.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {PRICING.map((plan, idx) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className={`relative p-8 rounded-3xl ${plan.highlighted
                ? 'bg-gradient-to-br from-slate-500/10 to-blue-500/10 border-2 border-slate-500/30'
                : 'bg-white/[0.02] border border-white/10'
                }`}
            >
              {plan.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-slate-500 to-blue-600 text-[10px] font-black text-white uppercase tracking-wider">
                  {plan.badge}
                </span>
              )}
              <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-4xl font-black text-white">{plan.price}</span>
                <span className="text-zinc-500">{plan.period}</span>
              </div>
              <p className="text-sm text-zinc-400 mb-6">{plan.desc}</p>
              <ul className="space-y-3 mb-8">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-zinc-300">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Button
                asChild={!plan.highlighted}
                className={`w-full ${plan.highlighted
                  ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-slate-500 to-blue-600 hover:from-slate-600 hover:to-blue-700'
                  }`}
                disabled={plan.highlighted}
              >
                {plan.highlighted ? <span>{plan.cta}</span> : <Link href="/dashboard">{plan.cta} <ArrowRight className="w-4 h-4 ml-1" /></Link>}
              </Button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            Questions? <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-400">Answered.</span>
          </h2>
        </div>

        <div className="max-w-2xl mx-auto">
          {FAQ.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
            >
              <FAQItem question={item.question} answer={item.answer} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Founder Story */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            Built By <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-400 to-blue-400">A Developer</span>
          </h2>
          <p className="text-zinc-400">For developers who want financial clarity.</p>
        </div>
        <FounderStory />
      </section>

      {/* Risk Reversal */}
      <section className="container mx-auto px-6 py-16">
        <div className="text-center mb-8">
          <h3 className="text-xl font-bold text-white mb-2">Your Data, Your Control</h3>
          <p className="text-zinc-500 text-sm">Zero lock-in. Full transparency.</p>
        </div>
        <div className="max-w-4xl mx-auto">
          <RiskReversalBadges />
        </div>
      </section>

      {/* Final CTA */}
      <section className="container mx-auto px-6 py-20">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          className="relative max-w-5xl mx-auto p-12 md:p-16 rounded-[2.5rem] overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-slate-600 via-blue-600 to-cyan-700" />
          <motion.div className="absolute inset-0" animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }} transition={{ duration: 10, repeat: Infinity, repeatType: 'reverse' }}
            style={{ background: 'radial-gradient(circle at 30% 50%, rgba(255,255,255,0.1), transparent)' }}
          />
          <div className="relative text-center">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-6 text-white">
              Your Wealth.<br />Your Rules.
            </h2>
            <p className="text-white/80 mb-10 max-w-2xl mx-auto text-lg">
              Stop letting money happen to you. Start engineering your financial future with data-driven clarity.
            </p>
            <Button asChild size="lg" className="bg-white text-slate-600 hover:bg-zinc-100 font-bold shadow-2xl text-lg px-10 h-16">
              <Link href="/dashboard">Launch Your Dashboard <Rocket className="w-5 h-5 ml-2" /></Link>
            </Button>
            <div className="flex items-center justify-center gap-6 mt-8 text-white/60 text-sm">
              <span className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-300" /> Free Forever</span>
              <span className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-300" /> No Credit Card</span>
              <span className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-300" /> Setup in 5 min</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-500 to-blue-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold">Wealth OS</span>
            </div>
            <div className="flex items-center gap-8 text-sm text-zinc-500">
              <Link href="#" className="hover:text-white transition-colors">Privacy</Link>
              <Link href="#" className="hover:text-white transition-colors">Terms</Link>
              <Link href="#" className="hover:text-white transition-colors">GitHub</Link>
              <Link href="#" className="hover:text-white transition-colors">Twitter</Link>
            </div>
            <p className="text-sm text-zinc-600">© 2026 Wealth OS. Made in India 🇮🇳</p>
          </div>
        </div>
      </footer>

      {/* Sticky CTA Bar */}
      <StickyCTABar />
    </div>
  )
}
