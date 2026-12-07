// Self-check: npx tsx scripts/budgetAllowance.check.ts
import assert from 'node:assert/strict';
import { computeBudgetLines, totalLeftToday } from '../src/lib/budgetAllowance';
import { getPeriod } from '../src/lib/period';
import type { Transaction } from '../src/types';

const now = new Date(2026, 11, 7, 12); // 7 Des, periode 1–31 Des → sisa 25 hari
const period = getPeriod(1, now);
const tx = (category: string, amount: number, day: number, type: Transaction['type'] = 'expense'): Transaction =>
    ({ id: `${category}${day}${amount}`, timestamp: new Date(2026, 11, day, 10).toISOString(), type, category, amount, description: '', account: 'A', status: 'completed' }) as Transaction;

const lines = computeBudgetLines({
    budgets: [{ category: 'Makan', limit: 750_000 }, { category: 'Jajan', limit: 100_000, rollover: true }],
    transactions: [
        tx('Makan', 50_000, 1), tx('Makan', 30_000, 7),
        tx('Jajan', 120_000, 7),               // kelewat hari ini
        tx('Jajan', 40_000, 15 - 30),          // periode lalu (Nov) → sisa 60rb dibawa
        tx('Investasi', 1_000_000, 7),         // netral, tidak dihitung
    ],
    period, payday: 1, now,
});
const makan = lines.find(l => l.category === 'Makan')!;
assert.equal(period.daysLeft, 25);
assert.equal(makan.perDay, Math.floor((750_000 - 80_000 + 30_000) / 25)); // 28.000
assert.equal(makan.leftToday, 28_000 - 30_000);
const jajan = lines.find(l => l.category === 'Jajan')!;
assert.equal(jajan.carried, 60_000);
assert.equal(jajan.perDay, Math.floor((160_000 - 120_000 + 120_000) / 25)); // 6.400
assert.ok(jajan.leftToday < 0);
assert.equal(lines[0].category, 'Jajan', 'kategori paling kelewat di atas');
assert.equal(totalLeftToday(lines), 0, 'kategori minus tidak mengurangi yang lain');
console.log('budgetAllowance OK');
