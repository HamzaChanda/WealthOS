'use client'

import { Plus, Wallet, BookOpen, Briefcase, Bell } from 'lucide-react'

interface HeaderProps {
    userName: string
    onQuickAction?: (action: 'expense' | 'skill' | 'work') => void
}

export function Header({ userName, onQuickAction }: HeaderProps) {
    const today = new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })

    return (
        <header className="flex items-center justify-between mb-8">
            <div>
                <h1 className="text-2xl font-bold">
                    Welcome back, <span className="gradient-text">{userName}</span>
                </h1>
                <p className="text-[var(--text-muted)]">{today}</p>
            </div>

            <div className="flex items-center gap-3">
                {/* Quick Actions */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => onQuickAction?.('expense')}
                        className="quick-action"
                    >
                        <Wallet className="w-4 h-4" />
                        <span>Expense</span>
                    </button>
                    <button
                        onClick={() => onQuickAction?.('skill')}
                        className="quick-action"
                    >
                        <BookOpen className="w-4 h-4" />
                        <span>Skill</span>
                    </button>
                    <button
                        onClick={() => onQuickAction?.('work')}
                        className="quick-action"
                    >
                        <Briefcase className="w-4 h-4" />
                        <span>Work</span>
                    </button>
                </div>

                {/* Notifications */}
                <button className="w-10 h-10 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center relative hover:bg-[var(--bg-card)] transition-all">
                    <Bell className="w-5 h-5 text-[var(--text-secondary)]" />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-[var(--accent-danger)] rounded-full" />
                </button>

                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white font-semibold">
                    {userName.charAt(0).toUpperCase()}
                </div>
            </div>
        </header>
    )
}
