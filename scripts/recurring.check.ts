// Self-check: npx tsx scripts/recurring.check.ts
import assert from 'node:assert/strict';
import { detectRecurring } from '../src/lib/recurring';
import type { Transaction } from '../src/types';

const t = (description: string, amount: number, m: number, d: number): Transaction =>
    ({ id: `${description}${m}${d}`, timestamp: new Date(2026, m, d, 9).toISOString(), type: 'expense', category: 'Hiburan', amount, description, account: 'A', status: 'completed' }) as Transaction;
const now = new Date(2026, 11, 7);
const r = detectRecurring([
    t('Netflix', 54_000, 9, 5), t('Netflix', 54_000, 10, 5), t('Netflix', 54_000, 11, 6),
    t('Warteg', 15_000, 11, 1), t('Warteg', 18_000, 11, 2), t('Warteg', 12_000, 10, 3), // harian, bukan langganan
    t('Spotify', 55_000, 10, 2),                                                          // baru sekali
], [], now);
assert.deepEqual(r.map(x => x.name), ['Netflix']);
assert.equal(r[0].billingDate, 5);
assert.equal(detectRecurring([t('Netflix', 54_000, 10, 5), t('Netflix', 54_000, 11, 5)], [{ id: '1', name: 'Netflix', amount: 54_000, billingDate: 5, category: 'Hiburan' }], now).length, 0, 'sudah terdaftar');
console.log('recurring OK');
