// Self-check: npx tsx scripts/split.check.ts
import assert from 'node:assert/strict';
import { splitEqual } from '../src/lib/split';
assert.deepEqual(splitEqual(100_000, 3), [33_334, 33_333, 33_333]);
assert.equal(splitEqual(250_001, 4).reduce((a, b) => a + b, 0), 250_001);
assert.deepEqual(splitEqual(50_000, 1), [50_000]);
assert.deepEqual(splitEqual(0, 3), []);
console.log('split OK');
