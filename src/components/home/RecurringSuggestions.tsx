import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Repeat } from 'lucide-react';
import { useFinanceStore } from '../../store/useFinanceStore';
import { useSupabase } from '../../hooks/useSupabase';
import { detectRecurring } from '../../lib/recurring';
import { formatRupiah } from '../../lib/utils';
import { BrandLogo } from '../common/BrandLogo';

// Saran yang ditolak tidak ditawarkan lagi (per akun, di perangkat ini)
const dismissKey = () => `rplanner_recurring_dismissed:${localStorage.getItem('rplanner_user_id') ?? ''}`;
const readDismissed = (): string[] => { try { return JSON.parse(localStorage.getItem(dismissKey()) ?? '[]'); } catch { return []; } };

/** "Sepertinya ini langganan": pengeluaran berulang tiap bulan yang belum didaftarkan. */
export const RecurringSuggestions = () => {
    const { transactions, subscriptions, setSubscriptions } = useFinanceStore();
    const { addSubscription } = useSupabase();
    const [dismissed, setDismissed] = useState(readDismissed);
    const guesses = useMemo(
        () => detectRecurring(transactions, subscriptions).filter(g => !dismissed.includes(g.key)),
        [transactions, subscriptions, dismissed],
    );
    if (!guesses.length) return null;

    const dismiss = (key: string) => {
        const next = [...dismissed, key];
        localStorage.setItem(dismissKey(), JSON.stringify(next));
        setDismissed(next);
    };

    return (
        <section className="rp-card p-4 mb-4" aria-labelledby="recurring-title">
            <h2 id="recurring-title" className="flex items-center gap-2 text-sm font-semibold text-rp-ink">
                <Repeat className="w-4 h-4 text-rp-royal" /> Sepertinya ini langganan
            </h2>
            <p className="text-xs text-rp-ink-2">Muncul tiap bulan dengan nominal mirip. Daftarkan supaya diingatkan sebelum tagihan.</p>
            <ul className="mt-2 divide-y divide-rp-line">
                {guesses.map(g => (
                    <li key={g.key} className="py-2.5 flex items-center gap-3">
                        <BrandLogo name={g.name} className="w-9 h-9" />
                        <span className="flex-1 min-w-0">
                            <span className="block text-sm font-medium text-rp-ink truncate">{g.name}</span>
                            <span className="block text-xs text-rp-ink-2 rp-num">{formatRupiah(g.amount)} · tiap tgl {g.billingDate} · {g.months} bulan</span>
                        </span>
                        <button onClick={() => dismiss(g.key)} className="h-11 px-3 rounded-xl text-xs font-semibold text-rp-ink-2">Bukan</button>
                        <button
                            onClick={async () => {
                                const sub = { id: crypto.randomUUID(), name: g.name, amount: g.amount, billingDate: g.billingDate, category: g.category };
                                if (!(await addSubscription(sub))) return toast.error('Gagal menyimpan langganan. Coba lagi.');
                                setSubscriptions([...subscriptions, sub]);
                                toast.success(`${g.name} didaftarkan sebagai langganan.`);
                            }}
                            className="h-11 px-3 rounded-xl bg-rp-surface-2 text-rp-royal text-xs font-semibold"
                        >
                            Daftarkan
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
};
