'use server'

import { prisma } from '@/lib/prisma'
import { SKILL_TAXONOMY } from '@/lib/constants/skill-taxonomy'
import { RoadmapData, RoadmapNode, SkillStatus } from '@/types'

export async function getCareerRoadmap(userId: string): Promise<RoadmapData> {
    try {
        // 1. Fetch user's current skills
        const userSkills = await prisma.skillLog.findMany({
            where: { userId }
        })

        // Map skills to a dictionary for O(1) lookup
        const skillMap = new Map<string, any>(userSkills.map((s: any) => [s.skillName.toLowerCase(), s]))

        // 2. Map taxonomy to user progress
        const nodes: RoadmapNode[] = SKILL_TAXONOMY.map(baseSkill => {
            const userSkill = skillMap.get(baseSkill.name.toLowerCase()) ||
                skillMap.get(baseSkill.id.toLowerCase())

            let status: RoadmapNode['status'] = 'LOCKED'
            let progress = 0

            if (userSkill) {
                if (userSkill.status === 'MASTERED' || userSkill.status === 'COMPLETED') {
                    status = 'MASTERED'
                    progress = 100
                } else if (userSkill.status === 'IN_PROGRESS') {
                    status = 'IN_PROGRESS'
                    // Ensure proficiency is treated as a number
                    const proficiency = Number(userSkill.proficiency) || 0
                    progress = proficiency * 10 // Map 1-10 to 0-100
                }
            } else {
                // Check if prerequisites are met
                const allPrereqsMet = baseSkill.prerequisites.every(prereqId => {
                    const prereqNode = SKILL_TAXONOMY.find(n => n.id === prereqId)
                    if (!prereqNode) return true
                    const userPrereq = skillMap.get(prereqNode.name.toLowerCase()) ||
                        skillMap.get(prereqNode.id.toLowerCase())
                    return userPrereq && (userPrereq.status === 'MASTERED' || userPrereq.status === 'COMPLETED')
                })

                if (allPrereqsMet) {
                    status = 'RECOMMENDED'
                }
            }

            return {
                ...baseSkill,
                status,
                progress
            }
        })

        // 3. Calculate total potential uplift from LOCKED/RECOMMENDED skills
        const totalPotentialUplift = nodes
            .filter(n => n.status !== 'MASTERED')
            .reduce((acc, curr) => acc + curr.salaryUplift, 0)

        // 4. Find next high impact skill (highest uplift among RECOMMENDED)
        const recommended = nodes.filter(n => n.status === 'RECOMMENDED')
        const nextHighImpactSkill = recommended.length > 0
            ? recommended.reduce((prev, current) => (prev.salaryUplift > current.salaryUplift) ? prev : current)
            : null

        return {
            nodes,
            totalPotentialUplift,
            nextHighImpactSkill
        }
    } catch (error) {
        console.error('Error fetching career roadmap:', error)
        return {
            nodes: [],
            totalPotentialUplift: 0,
            nextHighImpactSkill: null
        }
    }
}
