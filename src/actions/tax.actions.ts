'use server'

import { prisma } from '@/lib/prisma'
import { calculateTaxSavings } from '@/lib/utils/tax-math'

export async function getTaxShieldReport(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return null;

    // Financial Year in India starts from April 1st
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    const fyStartYear = currentMonth < 3 ? currentYear - 1 : currentYear;
    const fyStartDate = new Date(fyStartYear, 3, 1);

    const investments = await prisma.transaction.aggregate({
        where: {
            userId,
            category: 'INVESTMENT',
            type: 'EXPENSE',
            date: { gte: fyStartDate }
        },
        _sum: { amount: true }
    });

    const totalInvested = investments._sum.amount || 0;
    return calculateTaxSavings(totalInvested, user.taxRate);
}
