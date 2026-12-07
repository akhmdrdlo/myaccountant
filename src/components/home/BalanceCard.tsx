import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Eye, EyeOff, PieChart, RefreshCw } from 'lucide-react';
import { formatRupiah } from '../../lib/utils';

const VISIBILITY_KEY = 'rplanner_balance_visible';

/** Saldo disembunyikan secara bawaan; pilihan disimpan di perangkat. */
export function useBalanceVisible(): [boolean, () => void] {
    const [visible, setVisible] = useState(() => localStorage.getItem(VISIBILITY_KEY) === '1');
    const toggle = () => setVisible(v => {
        localStorage.setItem(VISIBILITY_KEY, v ? '0' : '1');
        return !v;
    });
    return [visible, toggle];
}

/** Angka naik halus ke nilai baru (sekali per perubahan); langsung tampil bila pengguna memilih gerak dikurangi. */
function useCountUp(target: number, ms = 600) {
    const [value, setValue] = useState(target);
    const from = useRef(target);
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setValue(target); from.current = target; return; }
        const start = performance.now();
        const a = from.current;
        let raf = 0;
        const step = (now: number) => {
            const t = Math.min(1, (now - start) / ms);
            const eased = 1 - Math.pow(1 - t, 3);
            setValue(Math.round(a + (target - a) * eased));
            if (t < 1) raf = requestAnimationFrame(step);
            else from.current = target;
        };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [target, ms]);
    return value;
}

interface BalanceCardProps {
    name: string;
    balance: number;
    loading?: boolean;
    visible: boolean;
    onToggleVisible: () => void;
    /** Dropdown pemilih dompet */
    picker: ReactNode;
    onSetBudget?: () => void;
    breakdown?: { cash: number; bank: number };
}

/** Kartu saldo: gradien navy→royal dengan sorot langit, potongan diagonal (bentuk logo), pita samping. */
export const BalanceCard = ({ name, balance, loading, visible, onToggleVisible, picker, onSetBudget, breakdown }: BalanceCardProps) => {
    const shown = useCountUp(balance);
    return (
        <section aria-label={`Saldo ${name}`} className="rp-enter relative z-20 rounded-[22px] text-white shadow-rp-2 bg-[linear-gradient(135deg,#0B3C7A_0%,#14489A_55%,#1F5FDB_100%)]">
            {/* Sorot lembut + potongan diagonal, dipotong oleh kartu */}
            <div aria-hidden className="absolute inset-0 overflow-hidden rounded-[22px] pointer-events-none">
                <div className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-[radial-gradient(circle,rgba(90,176,228,.55),transparent_65%)]" />
                <div className="absolute top-0 right-0 w-36 h-full bg-white/[.06]" style={{ clipPath: 'polygon(55% 0, 100% 0, 100% 70%, 20% 100%, 0 100%)' }} />
            </div>

            <div className="relative flex">
                <div className="flex-1 min-w-0 p-5 pr-3">
                    <div className="flex items-center justify-between gap-2">
                        {picker}
                        <button onClick={onToggleVisible} aria-label={visible ? 'Sembunyikan saldo' : 'Tampilkan saldo'} aria-pressed={visible}
                            className="w-11 h-11 -mr-2 flex items-center justify-center rounded-xl hover:bg-white/10 transition-colors">
                            {visible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                    </div>

                    <p className="mt-4 text-xs text-white/70">Saldo tersedia</p>
                    <div className="flex items-center gap-2">
                        <p className="text-[32px] leading-tight font-bold rp-num tracking-tight truncate">
                            {loading
                                ? <span className="inline-block w-44 h-9 rounded-lg bg-white/15 animate-pulse align-middle" />
                                : visible ? formatRupiah(shown) : 'Rp••••••'}
                        </p>
                        {loading && <RefreshCw className="w-4 h-4 animate-spin text-white/70" aria-label="Memuat" />}
                    </div>

                    {breakdown && visible && !loading ? (
                        <dl className="mt-3 flex gap-6 text-left">
                            <div><dt className="text-xs text-white/65">Tunai</dt><dd className="text-sm font-semibold rp-num">{formatRupiah(breakdown.cash)}</dd></div>
                            <div><dt className="text-xs text-white/65">Bank & e-wallet</dt><dd className="text-sm font-semibold rp-num">{formatRupiah(breakdown.bank)}</dd></div>
                        </dl>
                    ) : <p className="mt-3 text-xs text-white/65">{name === 'Total Saldo' ? 'Semua dompet' : 'Dompet terpilih'}</p>}
                </div>

                {/* Pita samping seperti kantong kartu: pintasan atur budget */}
                {onSetBudget && (
                    <button onClick={onSetBudget} aria-label="Atur budget"
                        className="rp-press m-3 ml-0 w-14 shrink-0 rounded-2xl bg-[#CFE8F7] text-[#0B3C7A] flex flex-col items-center justify-center gap-1.5 text-xs font-bold leading-tight">
                        <PieChart className="w-5 h-5" />
                        Budget
                    </button>
                )}
            </div>
        </section>
    );
};
