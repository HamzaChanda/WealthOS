'use server'

import { prisma } from '@/lib/prisma'
import { calculateNetWorth } from '@/lib/utils/portfolio-math'
import { calculateSafeToSpend } from './financial.actions'

export async function getPortfolioSummary(userId: string) {
    const assets = await prisma.asset.findMany({ where: { userId } });
    const financialData = await calculateSafeToSpend(userId);

    const summary = calculateNetWorth(assets, financialData.remainingBudget);

    // Sort assets by value descending for top asset
    const sortedAssets = [...assets].sort((a, b) => b.value - a.value);

    return {
        ...summary,
        assetCount: assets.length,
        topAsset: sortedAssets[0] || null,
        assets: sortedAssets
    };
}

export async function addAsset(userId: string, data: {
    name: string;
    type: 'EQUITY' | 'CRYPTO' | 'STOCK' | 'CASH_EQUIVALENT' | 'OTHER';
    value: number;
    totalQuantity?: number;
    vestedQuantity?: number;
    nextVestingDate?: Date;
}) {
    const asset = await prisma.asset.create({
        data: {
            userId,
            name: data.name,
            type: data.type,
            value: data.value,
            totalQuantity: data.totalQuantity,
            vestedQuantity: data.vestedQuantity,
            nextVestingDate: data.nextVestingDate
        }
    });

    return asset;
}

export async function updateAssetValue(assetId: string, newValue: number) {
    const asset = await prisma.asset.update({
        where: { id: assetId },
        data: { value: newValue }
    });

    return asset;
}

export async function deleteAsset(assetId: string) {
    await prisma.asset.delete({ where: { id: assetId } });
    return { success: true };
}
