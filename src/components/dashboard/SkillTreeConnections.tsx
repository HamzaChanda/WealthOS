'use client'

import React, { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { RoadmapNode } from '@/types'

interface SkillTreeConnectionsProps {
    nodes: RoadmapNode[]
    containerRef: React.RefObject<HTMLDivElement | null>
}

interface Connection {
    id: string
    path: string
    status: 'MASTERED' | 'IN_PROGRESS' | 'LOCKED' | 'RECOMMENDED'
}

export function SkillTreeConnections({ nodes, containerRef }: SkillTreeConnectionsProps) {
    const [connections, setConnections] = useState<Connection[]>([])
    const requestRef = useRef<number>(null)

    const updateConnections = () => {
        if (!containerRef.current) return

        const containerRect = containerRef.current.getBoundingClientRect()
        const scrollLeft = containerRef.current.scrollLeft
        const scrollTop = containerRef.current.scrollTop

        const newConnections: Connection[] = []

        nodes.forEach(targetNode => {
            if (targetNode.prerequisites && targetNode.prerequisites.length > 0) {
                targetNode.prerequisites.forEach(prereqName => {
                    // Find the source node by name
                    const sourceNode = nodes.find(n => n.name === prereqName)
                    if (!sourceNode) return

                    const sourceEl = document.getElementById(`skill-node-${sourceNode.id}`)
                    const targetEl = document.getElementById(`skill-node-${targetNode.id}`)

                    if (sourceEl && targetEl) {
                        const sourceRect = sourceEl.getBoundingClientRect()
                        const targetRect = targetEl.getBoundingClientRect()

                        // Calculate points relative to the container
                        const x1 = sourceRect.right - containerRect.left + scrollLeft
                        const y1 = sourceRect.top + (sourceRect.height / 2) - containerRect.top + scrollTop

                        const x2 = targetRect.left - containerRect.left + scrollLeft
                        const y2 = targetRect.top + (targetRect.height / 2) - containerRect.top + scrollTop

                        // Bezier path for a smooth biological/neural connection
                        const cp1x = x1 + (x2 - x1) * 0.5
                        const cp1y = y1
                        const cp2x = x1 + (x2 - x1) * 0.5
                        const cp2y = y2

                        const path = `M ${x1} ${y1} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x2} ${y2}`

                        // Determine connection status based on the weakest link
                        let status: any = 'LOCKED'
                        if (sourceNode.status === 'MASTERED' && (targetNode.status === 'MASTERED' || targetNode.status === 'IN_PROGRESS')) {
                            status = 'MASTERED'
                        } else if (sourceNode.status === 'MASTERED' && targetNode.status === 'RECOMMENDED') {
                            status = 'RECOMMENDED'
                        }

                        newConnections.push({
                            id: `${sourceNode.id}-${targetNode.id}`,
                            path,
                            status
                        })
                    }
                })
            }
        })

        setConnections(newConnections)
    }

    useEffect(() => {
        // Initial update
        setTimeout(updateConnections, 100) // Small delay for layout

        // Listen for layout changes
        window.addEventListener('resize', updateConnections)

        return () => {
            window.removeEventListener('resize', updateConnections)
        }
    }, [nodes])

    return (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minWidth: 'max-content' }}>
            <defs>
                <filter id="glow-mastered" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
            </defs>
            {connections.map(conn => (
                <g key={conn.id}>
                    <path
                        d={conn.path}
                        fill="none"
                        stroke={
                            conn.status === 'MASTERED' ? 'rgba(99, 102, 241, 0.4)' :
                                conn.status === 'RECOMMENDED' ? 'rgba(245, 158, 11, 0.2)' :
                                    'rgba(255, 255, 255, 0.03)'
                        }
                        strokeWidth={conn.status === 'MASTERED' ? 2 : 1}
                        strokeDasharray={conn.status === 'LOCKED' ? '4 4' : 'none'}
                        style={{
                            filter: conn.status === 'MASTERED' ? 'url(#glow-mastered)' : 'none',
                            transition: 'all 0.5s ease-in-out'
                        }}
                    />
                    {/* Neural Flow (Energy Pulse) */}
                    {conn.status === 'MASTERED' && (
                        <motion.path
                            d={conn.path}
                            fill="none"
                            stroke="rgba(99, 102, 241, 0.8)"
                            strokeWidth="2"
                            strokeDasharray="40, 160"
                            animate={{
                                strokeDashoffset: [200, 0],
                            }}
                            transition={{
                                duration: 4,
                                repeat: Infinity,
                                ease: "linear",
                            }}
                            style={{ filter: 'blur(1px)' } as any}
                        />
                    )}
                </g>
            ))}
        </svg>
    )
}
