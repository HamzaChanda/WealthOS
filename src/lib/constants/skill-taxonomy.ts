import { SkillCategory } from '@/types'

export interface SkillNodeData {
    id: string
    name: string
    category: SkillCategory
    prerequisites: string[]
    salaryUplift: number // Estimated annual CTC increase in INR
    level: number // Depth in the tree (0 = Root)
    description: string
    studyHoursRequired: number // Estimated hours to master
}

export const SKILL_TAXONOMY: SkillNodeData[] = [
    // --- FRONTEND PATH ---
    {
        id: 'html-css',
        name: 'HTML/CSS Mastery',
        category: 'FRONTEND',
        prerequisites: [],
        salaryUplift: 0,
        level: 0,
        description: 'The foundation of the web.',
        studyHoursRequired: 40
    },
    {
        id: 'javascript-adv',
        name: 'Advanced JavaScript',
        category: 'FRONTEND',
        prerequisites: ['html-css'],
        salaryUplift: 150000,
        level: 1,
        description: 'Patterns, Closures, and Async logic.',
        studyHoursRequired: 80
    },
    {
        id: 'react-core',
        name: 'React.js Ecosystem',
        category: 'FRONTEND',
        prerequisites: ['javascript-adv'],
        salaryUplift: 300000,
        level: 2,
        description: 'Components, Hooks, and State management.',
        studyHoursRequired: 120
    },
    {
        id: 'nextjs-master',
        name: 'Next.js & SSR',
        category: 'FRONTEND',
        prerequisites: ['react-core'],
        salaryUplift: 400000,
        level: 3,
        description: 'Server-side rendering and performance optimization.',
        studyHoursRequired: 100
    },

    // --- BACKEND PATH ---
    {
        id: 'nodejs-core',
        name: 'Node.js Runtime',
        category: 'BACKEND',
        prerequisites: ['javascript-adv'],
        salaryUplift: 200000,
        level: 2,
        description: 'Event loop, Streams, and File systems.',
        studyHoursRequired: 100
    },
    {
        id: 'sql-mastery',
        name: 'Relational DBs (SQL)',
        category: 'BACKEND',
        prerequisites: ['nodejs-core'],
        salaryUplift: 250000,
        level: 3,
        description: 'Query optimization and schema design.',
        studyHoursRequired: 60
    },
    {
        id: 'distributed-sys',
        name: 'Distributed Systems',
        category: 'BACKEND',
        prerequisites: ['sql-mastery'],
        salaryUplift: 800000,
        level: 4,
        description: 'Scaling, Microservices, and CAP theorem.',
        studyHoursRequired: 200
    },

    // --- DEVOPS PATH ---
    {
        id: 'docker-basics',
        name: 'Containerization',
        category: 'DEVOPS',
        prerequisites: ['nodejs-core'],
        salaryUplift: 200000,
        level: 3,
        description: 'Docker, Images, and Orchestration.',
        studyHoursRequired: 50
    },
    {
        id: 'k8s-cloud',
        name: 'Kubernetes & Cloud',
        category: 'DEVOPS',
        prerequisites: ['docker-basics'],
        salaryUplift: 600000,
        level: 4,
        description: 'K8s, AWS/GCP, and Infrastructure as Code.',
        studyHoursRequired: 150
    },

    // --- SOFT SKILLS / MANAGEMENT ---
    {
        id: 'system-design',
        name: 'System Design',
        category: 'ENGINEERING_PRACTICES',
        prerequisites: ['react-core', 'nodejs-core'],
        salaryUplift: 500000,
        level: 3,
        description: 'Designing scalable, robust architectures.',
        studyHoursRequired: 120
    }
]
