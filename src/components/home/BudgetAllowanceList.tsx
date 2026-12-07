import { useState } from 'react';
import { ChevronDown, Repeat } from 'lucide-react';
import type { BudgetLine } from '../../lib/budgetAllowance';
import { lineFor } from '../../lib/lines';
import { LineBadge } from '../common/LineBadge';
import { cn, formatRupiah } from '../../lib/utils';

const SHOWN = 4;

/** Rincian jatah hari ini per kategori budget. Kategori yang kelewat diurutkan paling atas. */
export const BudgetAllowanceList = ({ lines }: { lines: BudgetLine[] }) => {
    const [all, setAll] = useState(false);
    const visible = all ? lines : lines.slice(0, SHOWN);

    return (
        <div className="mt-4">
            <ul className="space-y-2.5">
                {visible.map(l => {
                    const over = l.leftToday < 0;
                    const pct = l.perDay > 0 ? Math.min(100, (l.spentToday / l.perDay) * 100) : l.spentToday > 0 ? 100 : 0;
                    return (
                        <li key={l.category} className="flex items-center gap-3">
                            <LineBadge category={l.category} />
                            <span className="flex-1 min-w-0">
                                <span className="flex items-baseline justify-between gap-2">
                                    <span className="flex items-center gap-1 text-sm font-medium text-rp-ink truncate">
                                        {l.category}
                                        {l.carried > 0 && <Repeat className="w-3 h-3 text-rp-ink-2 shrink-0" aria-label={`termasuk sisa periode lalu ${formatRupiah(l.carried)}`} />}
                                    </span>
                                    <span className={cn('text-sm font-semibold rp-num shrink-0', over ? 'text-rp-out' : 'text-rp-ink')}>
                                        {over ? '−' : ''}{formatRupiah(Math.abs(l.leftToday))}
                                    </span>
                                </span>
                                <span className="mt-1 block h-1.5 rounded-full bg-rp-surface-2 overflow-hidden" aria-hidden>
                                    <span className={cn('block h-full rounded-full', over && 'bg-rp-out')} style={{ width: `${pct}%`, background: over ? undefined : lineFor(l.category).color }} />
                                </span>
                                <span className="mt-0.5 block text-xs text-rp-ink-2 rp-num">
                                    {over ? 'Kelewat hari ini.' : 'Sisa hari ini.'} Jatah {formatRupiah(l.perDay)} per hari
                                </span>
                            </span>
                        </li>
                    );
                })}
            </ul>
            {lines.length > SHOWN && (
                <button onClick={() => setAll(v => !v)} aria-expanded={all}
                    className="mt-1 w-full flex items-center justify-center gap-1 min-h-[44px] text-sm text-rp-royal font-semibold">
                    {all ? 'Lebih sedikit' : `Lihat ${lines.length - SHOWN} kategori lain`}
                    <ChevronDown className={cn('w-4 h-4 transition-transform', all && 'rotate-180')} />
                </button>
            )}
        </div>
    );
};
