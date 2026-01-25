export type SkillCategory = string // Generalizing from tech-only enums

export interface SkillNodeData {
    id: string
    name: string
    category: SkillCategory
    prerequisites: string[]
    salaryUplift: number // Estimated annual income increase in INR
    level: number // Depth in the tree
    description: string
    studyHoursRequired: number
}

// Multi-profession Taxonomy
export const CAREER_TAXONOMIES: Record<string, SkillNodeData[]> = {
    'Software Engineer': [
        { id: 'html-css', name: 'HTML/CSS Mastery', category: 'Frontend', prerequisites: [], salaryUplift: 0, level: 0, description: 'Visual foundations.', studyHoursRequired: 40 },
        { id: 'javascript-adv', name: 'Advanced JavaScript', category: 'Frontend', prerequisites: ['html-css'], salaryUplift: 150000, level: 1, description: 'Logic foundations.', studyHoursRequired: 80 },
        { id: 'react-core', name: 'React Ecosystem', category: 'Frontend', prerequisites: ['javascript-adv'], salaryUplift: 300000, level: 2, description: 'Component architecture.', studyHoursRequired: 120 },
        { id: 'nodejs-core', name: 'Node.js Runtime', category: 'Backend', prerequisites: ['javascript-adv'], salaryUplift: 200000, level: 2, description: 'Server-side JS.', studyHoursRequired: 100 },
        { id: 'distributed-sys', name: 'Distributed Systems', category: 'Backend', prerequisites: ['nodejs-core'], salaryUplift: 800000, level: 4, description: 'Global scale.', studyHoursRequired: 200 },
    ],
    'Doctor': [
        { id: 'medical-license', name: 'Medical Licensing', category: 'Core', prerequisites: [], salaryUplift: 0, level: 0, description: 'Foundational certification.', studyHoursRequired: 2000 },
        { id: 'specialization', name: 'Specialization (MD/MS)', category: 'Advanced', prerequisites: ['medical-license'], salaryUplift: 1200000, level: 1, description: 'Specialized medical expertise.', studyHoursRequired: 5000 },
        { id: 'clinical-research', name: 'Clinical Research', category: 'Expert', prerequisites: ['specialization'], salaryUplift: 500000, level: 2, description: 'Leading trials and studies.', studyHoursRequired: 400 },
        { id: 'hospital-mgmt', name: 'Hospital Management', category: 'Admin', prerequisites: ['specialization'], salaryUplift: 800000, level: 2, description: 'Operating healthcare facilities.', studyHoursRequired: 300 },
    ],
    'Business Owner': [
        { id: 'market-analysis', name: 'Market Analysis', category: 'Foundation', prerequisites: [], salaryUplift: 0, level: 0, description: 'Understanding demand.', studyHoursRequired: 60 },
        { id: 'ops-optimization', name: 'Operations Optimization', category: 'Growth', prerequisites: ['market-analysis'], salaryUplift: 500000, level: 1, description: 'Streamlining business flow.', studyHoursRequired: 100 },
        { id: 'fundraising', name: 'Fundraising & Capital', category: 'Expansion', prerequisites: ['ops-optimization'], salaryUplift: 2000000, level: 2, description: 'Securing venture or bank capital.', studyHoursRequired: 150 },
        { id: 'exit-strategy', name: 'Acquisition & Exit', category: 'Endgame', prerequisites: ['fundraising'], salaryUplift: 5000000, level: 3, description: 'Planning a high-value exit.', studyHoursRequired: 80 },
    ]
}

// Default fallback for any other role
export const DEFAULT_TAXONOMY: SkillNodeData[] = [
    { id: 'time-mgmt', name: 'Time Management', category: 'Productivity', prerequisites: [], salaryUplift: 50000, level: 0, description: 'Optimizing output.', studyHoursRequired: 20 },
    { id: 'neg-skills', name: 'Negotiation', category: 'Soft Skills', prerequisites: ['time-mgmt'], salaryUplift: 200000, level: 1, description: 'Salary/Contract negotiation.', studyHoursRequired: 40 },
    { id: 'leadership', name: 'Leadership', category: 'Management', prerequisites: ['neg-skills'], salaryUplift: 500000, level: 2, description: 'Leading teams and projects.', studyHoursRequired: 80 },
]

export const getTaxonomyForRole = (role: string): SkillNodeData[] => {
    // Exact match or contains check
    const matchedRole = Object.keys(CAREER_TAXONOMIES).find(key =>
        role.toLowerCase().includes(key.toLowerCase()) ||
        key.toLowerCase().includes(role.toLowerCase())
    )
    return matchedRole ? CAREER_TAXONOMIES[matchedRole] : DEFAULT_TAXONOMY
}
