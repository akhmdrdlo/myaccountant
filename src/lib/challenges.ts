// Tantangan hemat: progres dihitung dari transaksi, bukan disimpan (tidak bisa tidak sinkron).
import type { Transaction } from '../types';
import { isNeutralCategory } from './period';

export interface Challenge {
    id: string;
    title: string;
    kind: 'no_category' | 'max_daily';
    category?: string | null;
    limitAmount?: number | null;
    days: number;
    /** YYYY-MM-DD */
    startDate: string;
}

export type DayState = 'ok' | 'fail' | 'today' | 'future';

export interface ChallengeProgress {
    states: DayState[];
    passed: number;
    failed: number;
    done: boolean;
    /** spent hari ini terhadap aturan (untuk ditampilkan) */
    todaySpent: number;
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export function challengeProgress(c: Challenge, transactions: Transaction[], now = new Date()): ChallengeProgress {
    const [y, m, d] = c.startDate.split('-').map(Number);
    const start = new Date(y, m - 1, d);
    const spent = new Map<string, number>();
    for (const t of transactions) {
        if (t.type !== 'expense' || t.status === 'failed' || isNeutralCategory(t.category)) continue;
        if (c.kind === 'no_category' && t.category !== c.category) continue;
        const k = dayKey(new Date(t.timestamp));
        spent.set(k, (spent.get(k) ?? 0) + t.amount);
    }
    const todayK = dayKey(now);
    const states: DayState[] = [];
    let passed = 0, failed = 0;
    for (let i = 0; i < c.days; i++) {
        const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const k = dayKey(day);
        const s = spent.get(k) ?? 0;
        const broke = c.kind === 'no_category' ? s > 0 : s > (c.limitAmount ?? 0);
        if (day > now && k !== todayK) states.push('future');
        else if (k === todayK) { states.push(broke ? 'fail' : 'today'); if (broke) failed++; }
        else { states.push(broke ? 'fail' : 'ok'); if (broke) failed++; else passed++; }
    }
    return { states, passed, failed, done: !states.some(s => s === 'future' || s === 'today'), todaySpent: spent.get(todayK) ?? 0 };
}

export const TEMPLATES: Omit<Challenge, 'id' | 'startDate'>[] = [
    { title: '7 hari tanpa jajan', kind: 'no_category', category: 'Jajan/Hobi', days: 7 },
    { title: 'Seminggu tanpa ojol', kind: 'no_category', category: 'Transport', days: 7 },
    { title: 'Maks Rp50.000/hari selama 14 hari', kind: 'max_daily', limitAmount: 50_000, days: 14 },
];
