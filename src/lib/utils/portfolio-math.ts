/**
 * Calculates Total Net Worth and Liquidity Ratio.
 */
export function calculateNetWorth(assets: any[], currentBalance: number) {
    const totalAssetValue = assets.reduce((sum, asset) => sum + asset.value, 0);
    const netWorth = totalAssetValue + currentBalance;

    // Liquidity Ratio: How much of your wealth is accessible NOW
    const liquidAssets = assets
        .filter(a => a.type === 'CASH_EQUIVALENT')
        .reduce((sum, a) => sum + a.value, 0) + currentBalance;

    const liquidityRatio = netWorth > 0 ? (liquidAssets / netWorth) * 100 : 100;

    // Wealth Breakdown by Type
    const equityValue = assets.filter(a => a.type === 'EQUITY').reduce((sum, a) => sum + a.value, 0);
    const cryptoValue = assets.filter(a => a.type === 'CRYPTO').reduce((sum, a) => sum + a.value, 0);
    const stockValue = assets.filter(a => a.type === 'STOCK').reduce((sum, a) => sum + a.value, 0);
    const cashValue = assets.filter(a => a.type === 'CASH_EQUIVALENT').reduce((sum, a) => sum + a.value, 0) + currentBalance;

    return {
        netWorth,
        totalAssetValue,
        liquidityRatio: liquidityRatio.toFixed(1),
        isIlliquid: liquidityRatio < 20, // Warning if too much is locked in equity
        breakdown: {
            cash: cashValue,
            equity: equityValue,
            stocks: stockValue,
            crypto: cryptoValue
        }
    };
}

/**
 * Formats net worth for display with appropriate suffix (K, L, Cr)
 */
export function formatNetWorth(amount: number): string {
    if (amount >= 10000000) {
        return `₹${(amount / 10000000).toFixed(2)} Cr`;
    }
    if (amount >= 100000) {
        return `₹${(amount / 100000).toFixed(2)} L`;
    }
    if (amount >= 1000) {
        return `₹${(amount / 1000).toFixed(1)}K`;
    }
    return `₹${amount.toFixed(0)}`;
}
