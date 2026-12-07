import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { BudgetLine } from '../../lib/budgetAllowance';
import type { Goal } from '../../types';
import { cn, formatRupiah } from '../../lib/utils';
import { Field, MoneyInput, Sheet, fieldClass } from '../common/Sheet';

interface WhatIfSheetProps {
    onClose: () => void;
    /** Uang bebas sampai gajian (setelah tagihan & dana darurat) */
    free: number;
    daysLeft: number;
    lines: BudgetLine[];
    goals: Goal[];
}

/** "Kalau beli ini?": efek harga barang ke jatah harian, budget kategorinya, dan wishlist. Tidak menyimpan apa pun. */
export const WhatIfSheet = ({ onClose, free, daysLeft, lines, goals }: WhatIfSheetProps) => {
    const [price, setPrice] = useState<number | ''>('');
    const [category, setCategory] = useState(lines[0]?.category ?? '');
    const p = Number(price) || 0;

    const perDayNow = Math.floor(Math.max(0, free) / daysLeft);
    const perDayAfter = Math.floor(Math.max(0, free - p) / daysLeft);
    const line = lines.find(l => l.category === category);
    const budgetLeft = line ? line.limit - line.spentPeriod : 0;
    const budgetPerDayAfter = line ? Math.max(0, Math.floor((budgetLeft - p) / daysLeft)) : 0;
    // Wishlist: berapa persen target yang setara dengan harga ini
    const goal = goals.find(g => g.targetAmount > 0);

    return (
        <Sheet title="Kalau beli ini?" onClose={onClose}>
            <Field label="Harga barang">
                <MoneyInput value={price} onChange={setPrice} autoFocus />
            </Field>
            {lines.length > 0 && (
                <Field label="Masuk budget">
                    <select value={category} onChange={e => setCategory(e.target.value)} className={fieldClass}>
                        {lines.map(l => <option key={l.category} value={l.category}>{l.category}</option>)}
                        <option value="">Tanpa budget</option>
                    </select>
                </Field>
            )}

            {p > 0 && (
                <dl className="mt-2 space-y-3 rounded-xl bg-rp-surface-2 p-4 text-sm">
                    <Compare label="Jatah harian semua" before={perDayNow} after={perDayAfter} />
                    {line && <Compare label={`Jatah ${line.category}/hari`} before={line.perDay} after={budgetPerDayAfter} warn={budgetLeft - p < 0} />}
                    <div className="flex justify-between gap-3">
                        <dt className="text-rp-ink-2">Uang bebas sampai gajian</dt>
                        <dd className={cn('font-semibold rp-num', free - p < 0 ? 'text-rp-out' : 'text-rp-ink')}>{formatRupiah(free - p)}</dd>
                    </div>
                    {goal && (
                        <p className="text-xs text-rp-ink-2">
                            Setara {Math.round((p / goal.targetAmount) * 100)}% target "{goal.name}".
                        </p>
                    )}
                    <p className={cn('text-sm font-semibold', free - p < 0 || (line && budgetLeft - p < 0) ? 'text-rp-out' : 'text-rp-in')}>
                        {free - p < 0 ? 'Belum terjangkau sampai gajian.'
                            : line && budgetLeft - p < 0 ? `Melebihi budget ${line.category} ${formatRupiah(p - budgetLeft)}.`
                                : 'Masih aman.'}
                    </p>
                </dl>
            )}
        </Sheet>
    );
};

const Compare = ({ label, before, after, warn }: { label: string; before: number; after: number; warn?: boolean }) => (
    <div className="flex justify-between items-center gap-3">
        <dt className="text-rp-ink-2">{label}</dt>
        <dd className="flex items-center gap-1.5 rp-num">
            <span className="text-rp-ink-2">{formatRupiah(before)}</span>
            <ArrowRight className="w-3.5 h-3.5 text-rp-ink-2" aria-label="menjadi" />
            <span className={cn('font-semibold', warn || after < before * 0.5 ? 'text-rp-out' : 'text-rp-ink')}>{formatRupiah(after)}</span>
        </dd>
    </div>
);
