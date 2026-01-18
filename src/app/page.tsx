import Link from 'next/link'
import { ArrowRight, Sparkles, TrendingUp, Target, Brain, BarChart3, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <header className="container mx-auto px-6 py-12 lg:py-20">
        <nav className="flex items-center justify-between mb-20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-zinc-300" />
            </div>
            <span className="font-medium">Wealth OS</span>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard">Open Dashboard</Link>
          </Button>
        </nav>

        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight mb-6">
            Engineering Productivity
            <br />
            <span className="text-muted-foreground">meets Wealth Management</span>
          </h1>
          <p className="text-base text-muted-foreground mb-8 max-w-xl mx-auto">
            Track salary, savings goals, and daily expenses while correlating them with your skill growth and career velocity.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button asChild>
              <Link href="/dashboard">
                Get Started <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
            <Button asChild variant="ghost">
              <a href="#features">Learn More</a>
            </Button>
          </div>
        </div>
      </header>

      {/* Features Grid */}
      <section id="features" className="container mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: Wallet, title: 'Safe-to-Spend', desc: 'Know exactly how much you can spend daily' },
            { icon: TrendingUp, title: 'CTC Projection', desc: 'See how skills increase your market value' },
            { icon: Target, title: 'Wishlist Countdown', desc: 'Track days until you can afford goals' },
            { icon: Brain, title: 'AI Career Advisor', desc: 'Get personalized career suggestions' },
            { icon: BarChart3, title: 'Productivity Heatmap', desc: 'GitHub-style contribution tracking' },
            { icon: Sparkles, title: 'Opportunity Cost', desc: 'Understand the impact of each expense' }
          ].map(f => (
            <div key={f.title} className="bento-card p-5">
              <f.icon className="w-5 h-5 text-muted-foreground mb-3" strokeWidth={1.5} />
              <h3 className="font-medium mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 py-16">
        <div className="bento-card p-10 text-center">
          <h2 className="text-2xl font-semibold mb-3">Ready to take control?</h2>
          <p className="text-muted-foreground mb-6">Start tracking your financial health and career velocity today.</p>
          <Button asChild>
            <Link href="/dashboard">Launch Dashboard <ArrowRight className="w-4 h-4 ml-1" /></Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-6">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>© 2026 Wealth OS. Built with Next.js, Prisma & MongoDB.</p>
        </div>
      </footer>
    </div>
  )
}
