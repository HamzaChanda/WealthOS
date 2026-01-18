import { cn } from "@/lib/utils"

export const Logo = ({ className, size = 32 }: { className?: string, size?: number }) => {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={cn("overflow-visible", className)}
        >
            <defs>
                <linearGradient id="neon-circuit-gradient" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#10b981" /> {/* emerald-500 */}
                    <stop offset="50%" stopColor="#22d3ee" /> {/* cyan-400 */}
                    <stop offset="100%" stopColor="#3b82f6" /> {/* blue-500 */}
                </linearGradient>

                <filter id="neon-glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="blur" />
                    <feColorMatrix in="blur" type="matrix" values="
                        0 0 0 0 0.1 
                        0 0 0 0 0.9 
                        0 0 0 0 0.8 
                        0 0 0 1 0" result="glow-color" />
                    <feMerge>
                        <feMergeNode in="glow-color" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>

            <g stroke="url(#neon-circuit-gradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" filter="drop-shadow(0 0 4px rgba(6,182,212,0.5))">
                {/* Visual "W" as Growth Chart / Circuit */}
                {/* Line 1: Leftmost rising bar */}
                <path d="M6 18 L10 28" />
                <circle cx="6" cy="18" r="1.5" fill="#10b981" stroke="none" />

                {/* Line 2: Middle rising bar (higher) connecting to center */}
                <path d="M10 28 L16 12" />
                <circle cx="16" cy="12" r="1.5" fill="#22d3ee" stroke="none" />

                {/* Line 3: Down stroke connecting to O */}
                <path d="M16 12 L22 28" />

                {/* The "O" - Circuit Circle */}
                {/* Starting from connections */}
                <path d="M22 28 L28 14" />
                <circle cx="28" cy="14" r="1.5" fill="#3b82f6" stroke="none" />

                {/* The O Circle Shape (Open for connection) */}
                <path d="M34 22 C34 26.4 30.4 30 26 30 C23.5 30 22 28.5 22 28" />
                <path d="M28 14 C31.3 14 34 17.6 34 22" />

                {/* Mouse Cursor Arrow - Bottom Right of O */}
                <path d="M32 30 L35 36 L30 33" stroke="url(#neon-circuit-gradient)" strokeWidth="2" fill="#0f172a" />
            </g>
        </svg>
    )
}
