// Jatah harian per kategori budget: sisa budget periode ini dibagi sisa hari.
// Kalau satu kategori kelewat, hanya kategori itu yang minus; kategori lain tetap punya jatah.
import type { Budget, Transaction } from '../types';
import { getPeriod, inPeriod, isNeutralCategory, type Period } from './period';

export const BUFFER_CATEGORY = 'Dana Darurat (Safety Buffer)';

export interface BudgetLine {
    category: string;
    /** limit periode ini (+ sisa periode lalu bila rollover) */
    limit: number;
    carried: number;
    spentPeriod: number;
    spentToday: number;
    perDay: number;
    /** perDay − spentToday; negatif = kelewat hari ini */
    leftToday: number;
}

const isSpend = (t: Transaction) => t.type === 'expense' && t.status !== 'failed' && !isNeutralCategory(t.category);

export function computeBudgetLines(input: {
    budgets: Budget[];
    transactions: Transaction[];
    period: Period;
    payday: number;
    now?: Date;
}): BudgetLine[] {
    const now = input.now ?? new Date();
    const todayKey = now.toDateString();
    const prev = getPeriod(input.payday, new Date(input.period.start.getTime() - 86_400_000));
    const sumBy = (cat: string, p: Period, onlyToday = false) => input.transactions
        .filter(t => isSpend(t) && t.category === cat && inPeriod(t.timestamp, p) && (!onlyToday || new Date(t.timestamp).toDateString() === todayKey))
        .reduce((s, t) => s + t.amount, 0);

    return input.budgets
        .filter(b => b.category !== BUFFER_CATEGORY && b.limit > 0)
        .map(b => {
            // Rollover hanya membawa sisa positif periode lalu, tidak membawa kelebihan belanja
            const carried = b.rollover ? Math.max(0, b.limit - sumBy(b.category, prev)) : 0;
            const limit = b.limit + carried;
            const spentPeriod = sumBy(b.category, input.period);
            const spentToday = sumBy(b.category, input.period, true);
            // Ditambah belanja hari ini supaya jatah per hari tidak turun setiap kali belanja
            const perDay = Math.max(0, Math.floor((limit - spentPeriod + spentToday) / input.period.daysLeft));
            return { category: b.category, limit, carried, spentPeriod, spentToday, perDay, leftToday: perDay - spentToday };
        })
        .sort((a, b) => a.leftToday - b.leftToday);
}

/** Total jatah hari ini: kategori yang kelewat tidak mengurangi kategori lain. */
export const totalLeftToday = (lines: BudgetLine[]) => lines.reduce((s, l) => s + Math.max(0, l.leftToday), 0);
