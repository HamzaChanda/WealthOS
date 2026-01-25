import {
    LayoutDashboard,
    Wallet,
    ShoppingBag,
    Zap,
    Briefcase,
    BarChart3,
    Settings,
    Target,
    Map
} from 'lucide-react'

export const navItems = [
    { href: '/dashboard', label: 'Command', icon: LayoutDashboard, gradient: 'from-indigo-500 to-violet-600' },
    { href: '/dashboard/transactions', label: 'Flow', icon: Wallet, gradient: 'from-emerald-500 to-teal-600' },
    { href: '/dashboard/budget', label: 'Budget', icon: Target, gradient: 'from-amber-500 to-orange-600' },
    { href: '/dashboard/wishlist', label: 'Goals', icon: ShoppingBag, gradient: 'from-pink-500 to-rose-600' },
    { href: '/dashboard/skills', label: 'Skills', icon: Zap, gradient: 'from-cyan-500 to-blue-600' },
    { href: '/dashboard/work-log', label: 'Work', icon: Briefcase, gradient: 'from-orange-500 to-red-600' },
    { href: '/dashboard/roadmap', label: 'Roadmap', icon: Map, gradient: 'from-purple-500 to-indigo-600' },
    { href: '/dashboard/analytics', label: 'Intel', icon: BarChart3, gradient: 'from-violet-500 to-purple-600' },
] 
