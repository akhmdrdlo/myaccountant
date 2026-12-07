import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import { useFinanceStore } from '../../store/useFinanceStore';
import { getPeriod, inPeriod, isNeutralCategory } from '../../lib/period';
import { SubviewHeader } from '../layout/SubviewHeader';
import { cn, formatRupiah } from '../../lib/utils';

/** Laporan per periode gajian, rapi untuk dicetak / disimpan sebagai PDF lewat dialog cetak browser. */
export const MonthlyReportView = ({ onBack }: { onBack: () => void }) => {
    const { transactions, budgets, payday } = useFinanceStore();
    const [offset, setOffset] = useState(-1); // bawaan: periode lalu yang sudah lengkap

    const r = useMemo(() => {
        const p = getPeriod(payday, new Date(), offset);
        const tx = transactions.filter(t => t.status !== 'failed' && inPeriod(t.timestamp, p) && !isNeutralCategory(t.category));
        const income = tx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const byCat = new Map<string, number>();
        const byMerchant = new Map<string, number>();
        for (const t of tx) {
            if (t.type !== 'expense') continue;
            byCat.set(t.category, (byCat.get(t.category) ?? 0) + t.amount);
            const m = t.description.trim() || t.category;
            byMerchant.set(m, (byMerchant.get(m) ?? 0) + t.amount);
        }
        const expense = [...byCat.values()].reduce((s, v) => s + v, 0);
        const cats = [...byCat].sort((a, b) => b[1] - a[1]);
        const top = [...byMerchant].sort((a, b) => b[1] - a[1]).slice(0, 5);
        const days = Math.max(1, offset === 0 ? p.dayIndex : p.totalDays);
        return { p, income, expense, cats, top, avgDay: Math.round(expense / days), count: tx.length };
    }, [transactions, payday, offset]);

    const saved = r.income - r.expense;
    const budgetOf = (c: string) => budgets.find(b => b.category === c)?.limit;

    return (
        <div className="space-y-4">
            <div className="print:hidden">
                <SubviewHeader title="Laporan bulanan" subtitle="Simpan sebagai PDF lewat tombol cetak" onBack={onBack}
                    action={
                        <button onClick={() => window.print()} className="h-11 px-4 rounded-xl bg-rp-action hover:bg-rp-action-press text-rp-on-action text-sm font-semibold flex items-center gap-1.5">
                            <Printer className="w-4 h-4" /> PDF
                        </button>
                    } />
                <div className="flex items-center justify-between rp-card px-2 py-1">
                    <button onClick={() => setOffset(o => o - 1)} aria-label="Periode sebelumnya" className="w-11 h-11 flex items-center justify-center rounded-xl text-rp-ink-2"><ChevronLeft className="w-5 h-5" /></button>
                    <span className="text-sm font-semibold text-rp-ink">{r.p.label}</span>
                    <button onClick={() => setOffset(o => Math.min(0, o + 1))} disabled={offset === 0} aria-label="Periode berikutnya" className="w-11 h-11 flex items-center justify-center rounded-xl text-rp-ink-2 disabled:opacity-40"><ChevronRight className="w-5 h-5" /></button>
                </div>
            </div>

            <article className="rp-card p-5 print:shadow-none print:border-0">
                <header className="flex items-baseline justify-between border-b border-dashed border-rp-line pb-3">
                    <h1 className="text-lg font-bold text-rp-ink">Laporan keuangan</h1>
                    <span className="text-sm text-rp-ink-2">{r.p.label}{offset === 0 ? ' (berjalan)' : ''}</span>
                </header>

                <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
                    <Stat label="Masuk" value={`+${formatRupiah(r.income)}`} tone="text-rp-in" />
                    <Stat label="Keluar" value={`−${formatRupiah(r.expense)}`} tone="text-rp-out" />
                    <Stat label={saved >= 0 ? 'Tersisa' : 'Tekor'} value={formatRupiah(Math.abs(saved))} tone={saved >= 0 ? 'text-rp-ink' : 'text-rp-out'} />
                </dl>
                <p className="mt-2 text-xs text-rp-ink-2 text-center">{r.count} transaksi · rata-rata keluar {formatRupiah(r.avgDay)}/hari · transfer & investasi tidak dihitung</p>

                <h2 className="mt-5 text-sm font-semibold text-rp-ink">Per kategori</h2>
                {r.cats.length === 0 ? <p className="mt-1 text-sm text-rp-ink-2">Belum ada pengeluaran di periode ini.</p> : (
                    <table className="mt-2 w-full text-sm">
                        <thead><tr className="text-xs text-rp-ink-2 text-left"><th className="font-medium py-1">Kategori</th><th className="font-medium text-right">Keluar</th><th className="font-medium text-right">Budget</th></tr></thead>
                        <tbody>
                            {r.cats.map(([c, v]) => {
                                const b = budgetOf(c);
                                return (
                                    <tr key={c} className="border-t border-rp-line">
                                        <td className="py-1.5 text-rp-ink">{c}</td>
                                        <td className="text-right rp-num text-rp-ink">{formatRupiah(v)}</td>
                                        <td className={cn('text-right rp-num', b && v > b ? 'text-rp-out font-semibold' : 'text-rp-ink-2')}>{b ? formatRupiah(b) : '–'}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}

                {r.top.length > 0 && (
                    <>
                        <h2 className="mt-5 text-sm font-semibold text-rp-ink">Pengeluaran terbesar</h2>
                        <ol className="mt-1 space-y-1 text-sm">
                            {r.top.map(([m, v], i) => (
                                <li key={m} className="flex justify-between gap-3"><span className="truncate text-rp-ink">{i + 1}. {m}</span><span className="rp-num text-rp-ink">{formatRupiah(v)}</span></li>
                            ))}
                        </ol>
                    </>
                )}
                <p className="mt-6 text-xs text-rp-ink-2">Dibuat dengan Rplanner · {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </article>
        </div>
    );
};

const Stat = ({ label, value, tone }: { label: string; value: string; tone: string }) => (
    <div>
        <dt className="text-xs text-rp-ink-2">{label}</dt>
        <dd className={cn('text-sm font-bold rp-num', tone)}>{value}</dd>
    </div>
);
