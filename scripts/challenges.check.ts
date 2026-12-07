// Self-check: npx tsx scripts/challenges.check.ts
import assert from 'node:assert/strict';
import { challengeProgress } from '../src/lib/challenges';
import type { Transaction } from '../src/types';

const t = (category: string, amount: number, d: number): Transaction =>
    ({ id: `${category}${d}`, timestamp: new Date(2026, 11, d, 12).toISOString(), type: 'expense', category, amount, description: '', account: 'A', status: 'completed' }) as Transaction;
const now = new Date(2026, 11, 4, 18);
const p = challengeProgress({ id: '1', title: 'x', kind: 'no_category', category: 'Jajan/Hobi', days: 7, startDate: '2026-12-01' },
    [t('Jajan/Hobi', 10_000, 2), t('Makan', 20_000, 3), t('Investasi', 1, 3)], now);
assert.deepEqual(p.states, ['ok', 'fail', 'ok', 'today', 'future', 'future', 'future']);
assert.equal(p.passed, 2); assert.equal(p.failed, 1); assert.equal(p.done, false);
const q = challengeProgress({ id: '2', title: 'y', kind: 'max_daily', limitAmount: 50_000, days: 2, startDate: '2026-12-01' },
    [t('Makan', 30_000, 1), t('Jajan/Hobi', 30_000, 1), t('Makan', 40_000, 2)], now);
assert.deepEqual(q.states, ['fail', 'ok']); assert.equal(q.done, true);
console.log('challenges OK');
