import { differenceInDays, startOfMonth } from 'date-fns';

/**
 * Determines if the user is in "Gap Mode" (the window between the 1st of the month and their payday).
 * 
 * @param paydayDate - The day of the month the user gets paid (defaults to 7)
 * @returns Object containing status, days remaining, severity and a survival message.
 */
export function getGapModeStatus(paydayDate: number = 7) {
    const now = new Date();
    const currentDay = now.getDate();

    // Gap mode is active from the 1st until the day BEFORE payday
    const isGapMode = currentDay >= 1 && currentDay < paydayDate;

    const daysToPayday = isGapMode ? paydayDate - currentDay : 0;

    let severity: 'NORMAL' | 'CAUTION' | 'CRITICAL' = 'NORMAL';
    if (isGapMode) {
        severity = daysToPayday <= 2 ? 'CRITICAL' : 'CAUTION';
    }

    return {
        isGapMode,
        daysToPayday,
        severity,
        message: isGapMode
            ? `Gap Mode Active: ${daysToPayday} day${daysToPayday !== 1 ? 's' : ''} until payday. Strict spending enforced.`
            : "Post-Payday Mode: Liquid assets available."
    };
}
