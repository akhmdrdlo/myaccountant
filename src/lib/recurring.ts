// Deteksi pengeluaran yang berulang tiap bulan (Netflix, Spotify, pulsa) yang belum terdaftar sebagai langganan.
import type { Subscription, Transaction } from '../types';
import { merchantKey } from './merchantRules';
import { isNeutralCategory } from './period';

export interface RecurringGuess {
    key: string;
    name: string;
    amount: number;
    billingDate: number;
    category: string;
    months: number;
}

const monthIdx = (d: Date) => d.getFullYear() * 12 + d.getMonth();

export function detectRecurring(transactions: Transaction[], subscriptions: Subscription[], now = new Date()): RecurringGuess[] {
    const known = new Set(subscriptions.map(s => merchantKey(s.name)));
    const since = monthIdx(now) - 4; // 4 bulan terakhir
    const groups = new Map<string, Transaction[]>();
    for (const t of transactions) {
        if (t.type !== 'expense' || t.status === 'failed' || isNeutralCategory(t.category)) continue;
        const key = merchantKey(t.description);
        if (key.length < 3 || known.has(key) || monthIdx(new Date(t.timestamp)) < since) continue;
        groups.set(key, [...(groups.get(key) ?? []), t]);
    }

    const out: RecurringGuess[] = [];
    for (const [key, txs] of groups) {
        const months = new Set(txs.map(t => monthIdx(new Date(t.timestamp))));
        if (months.size < 2 || months.size < txs.length * 0.7) continue; // kira-kira sekali sebulan, bukan jajan harian
        const amounts = txs.map(t => t.amount).sort((a, b) => a - b);
        const median = amounts[Math.floor(amounts.length / 2)];
        if (amounts.some(a => Math.abs(a - median) > median * 0.15)) continue; // nominal harus mirip
        const days = txs.map(t => new Date(t.timestamp).getDate()).sort((a, b) => a - b);
        if (days[days.length - 1] - days[0] > 6) continue; // tanggal tagih berdekatan
        const latest = txs.reduce((a, b) => (a.timestamp > b.timestamp ? a : b));
        out.push({ key, name: latest.description.slice(0, 40), amount: median, billingDate: days[Math.floor(days.length / 2)], category: latest.category, months: months.size });
    }
    return out.sort((a, b) => b.amount - a.amount).slice(0, 5);
}
