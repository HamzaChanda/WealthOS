'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { AssetType } from '@prisma/client'
import { calculateWishlistCountdown } from './wishlist.actions'

export async function getAssets(userId: string) {
    const assets = await prisma.asset.findMany({
        where: { userId },
        orderBy: { value: 'desc' }
    })
    return assets
}

export async function upsertAsset(userId: string, data: {
    id?: string
    name: string
    type: AssetType
    value: number
    totalQuantity?: number
    vestedQuantity?: number
    nextVestingDate?: Date
}) {
    const { id, ...rest } = data

    const asset = await prisma.asset.upsert({
        where: { id: id || 'new-id' },
        update: {
            ...rest,
            updatedAt: new Date()
        },
        create: {
            ...rest,
            userId,
        }
    })

    revalidatePath('/')
    revalidatePath('/dashboard')

    // Update wishlist since balance changed
    await calculateWishlistCountdown(userId)
    revalidatePath('/dashboard/wishlist')

    return asset
}

export async function deleteAsset(userId: string, assetId: string) {
    await prisma.asset.delete({
        where: { id: assetId, userId }
    })
    revalidatePath('/')
    revalidatePath('/dashboard')

    // Update wishlist since balance changed
    await calculateWishlistCountdown(userId)
    revalidatePath('/dashboard/wishlist')
}

export async function getTotalAssetValue(userId: string) {
    const assets = await prisma.asset.findMany({
        where: { userId }
    })
    return assets.reduce((acc: number, asset: any) => acc + asset.value, 0)
}
