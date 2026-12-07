import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, RefreshCw } from 'lucide-react';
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

interface BalanceCardProps {
    name: string;
    balance: number;
    loading?: boolean;
    visible: boolean;
    onToggleVisible: () => void;
    breakdown?: { cash: number; bank: number };
    onBackToTotal?: () => void;
}

/** Kartu "Buku": navy solid, potongan diagonal royal (bentuk logo), lekukan di atas tempat lembar dompet terselip. */
export const BalanceCard = ({ name, balance, loading, visible, onToggleVisible, breakdown, onBackToTotal }: BalanceCardProps) => (
    <section aria-label={`Saldo ${name}`} className="rp-notch-lg relative overflow-hidden rounded-2xl bg-[#0B3C7A] text-white shadow-rp-2">
        <div aria-hidden className="absolute -top-px right-0 w-40 h-full bg-[#1F5FDB]/40"
            style={{ clipPath: 'polygon(55% 0, 100% 0, 100% 70%, 20% 100%, 0 100%)' }} />

        <div className="relative px-5 pt-7 pb-5 text-center">
            <div className="absolute left-3 top-3">
                {onBackToTotal && (
                    <button onClick={onBackToTotal} aria-label="Kembali ke total saldo" className="w-11 h-11 flex items-center justify-center rounded-xl hover:bg-white/10">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                )}
            </div>
            <button onClick={onToggleVisible} aria-label={visible ? 'Sembunyikan saldo' : 'Tampilkan saldo'} aria-pressed={visible}
                className="absolute right-3 top-3 w-11 h-11 flex items-center justify-center rounded-xl hover:bg-white/10 transition">
                {visible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>

            <p className="inline-flex items-center h-8 px-3 rounded-full bg-white/10 text-xs font-semibold text-white/90">{name}</p>
            <p className="mt-3 text-xs text-white/70">Saldo tersedia</p>
            <div className="mt-0.5 flex items-center justify-center gap-2">
                <p className="text-[34px] leading-tight font-bold rp-num tracking-tight">
                    {loading
                        ? <span className="inline-block w-44 h-9 rounded-lg bg-white/15 animate-pulse align-middle" />
                        : visible ? formatRupiah(balance) : 'Rp••••••'}
                </p>
                {loading && <RefreshCw className="w-4 h-4 animate-spin text-white/70" aria-label="Memuat" />}
            </div>

            {breakdown && visible && !loading && (
                <dl className="mt-4 pt-3 grid grid-cols-2 border-t border-dashed border-white/25 text-left">
                    <div>
                        <dt className="text-xs text-white/70">Tunai</dt>
                        <dd className="text-sm font-semibold rp-num">{formatRupiah(breakdown.cash)}</dd>
                    </div>
                    <div className="text-right">
                        <dt className="text-xs text-white/70">Bank & e-wallet</dt>
                        <dd className="text-sm font-semibold rp-num">{formatRupiah(breakdown.bank)}</dd>
                    </div>
                </dl>
            )}
        </div>
    </section>
);
