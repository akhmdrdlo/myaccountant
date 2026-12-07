import { useState } from 'react';
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Coffee, ShoppingBag, Zap, type LucideIcon } from 'lucide-react';
import { useFinanceStore } from '../../store/useFinanceStore';
import { BalanceCard, useBalanceVisible } from './BalanceCard';
import { InstitutionLogo } from '../common/InstitutionLogo';
import { institutionForAccount } from '../../lib/institutions';
import { cn, formatRupiah } from '../../lib/utils';
import type { TransactionInput } from '../../types';

interface AccountCardsProps {
    onOpenTransactionForm: (initial?: Partial<TransactionInput>) => void;
    onQuickPay?: (category: string, type: 'expense' | 'transfer') => void;
}

const TOTAL = 'Total Saldo';
const STACK = 3; // jumlah lembar dompet yang mengintip di belakang kartu
const STEP = 26; // tinggi bagian lembar yang terlihat (px)

/** Kartu saldo berlapis seperti buku kas: lembar dompet mengintip di belakang, ketuk untuk melihat saldonya. */
export const AccountCards = ({ onOpenTransactionForm, onQuickPay }: AccountCardsProps) => {
    const { balance, loading, getAccountBalances } = useFinanceStore();
    const accounts = getAccountBalances();
    const [selected, setSelected] = useState(TOTAL);
    const [visible, toggleVisible] = useBalanceVisible();

    const acc = accounts.find(a => a.name === selected);
    const cash = accounts.filter(a => institutionForAccount(a).kind === 'cash').reduce((s, a) => s + a.balance, 0);
    // Lembar di belakang: dompet lain (bukan yang sedang dipilih), saldo terbesar dulu
    const stack = [
        ...(selected !== TOTAL ? [{ name: TOTAL, balance }] : []),
        ...accounts.filter(a => a.name !== selected).sort((a, b) => b.balance - a.balance),
    ].slice(0, STACK);

    return (
        <section className="mb-6" aria-label="Saldo dompet">
            <div className="relative pt-1" style={{ paddingTop: stack.length * STEP }}>
                {stack.map((w, i) => {
                    const depth = stack.length - i; // lembar paling belakang paling kecil
                    return (
                        <button
                            key={w.name}
                            onClick={() => setSelected(w.name)}
                            aria-label={`Lihat saldo ${w.name}`}
                            className="absolute left-0 right-0 mx-auto h-14 rounded-2xl border border-rp-line bg-rp-surface-2 flex items-start justify-between px-4 pt-1 leading-5 text-xs text-rp-ink-2 shadow-rp-1 transition-transform duration-200 ease-out active:-translate-y-0.5"
                            style={{ top: i * STEP, width: `${100 - depth * 6}%`, zIndex: i }}
                        >
                            <span className="flex items-center gap-1.5 font-semibold text-rp-ink truncate">
                                {w.name !== TOTAL && <InstitutionLogo institution={institutionForAccount(w)} size="sm" className="!w-4 !h-4 !rounded !text-[6px]" />}
                                {w.name}
                            </span>
                            <span className="rp-num">{visible ? formatRupiah(w.balance) : '••••'}</span>
                        </button>
                    );
                })}
                <div className="relative" style={{ zIndex: STACK + 1 }}>
                    <BalanceCard
                        name={selected}
                        balance={selected === TOTAL ? balance : acc?.balance ?? 0}
                        loading={loading}
                        visible={visible}
                        onToggleVisible={toggleVisible}
                        breakdown={selected === TOTAL ? { cash, bank: balance - cash } : undefined}
                        onBackToTotal={selected !== TOTAL ? () => setSelected(TOTAL) : undefined}
                    />
                </div>
            </div>

            {/* Tiga aksi utama, satu ketukan dari ibu jari */}
            <div className="mt-3 grid grid-cols-3 gap-2.5">
                <Action icon={ArrowUpRight} label="Keluar" tone="out" onClick={() => onOpenTransactionForm({ type: 'expense', account: acc?.name })} />
                <Action icon={ArrowDownLeft} label="Masuk" tone="in" onClick={() => onOpenTransactionForm({ type: 'income', account: acc?.name })} />
                <Action icon={ArrowLeftRight} label="Transfer" onClick={() => onOpenTransactionForm({ type: 'transfer', account: acc?.name })} />
            </div>
            {onQuickPay && (
                <div className="mt-2.5 flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4">
                    <Chip icon={Coffee} label="Makan" onClick={() => onQuickPay('Makan Weekday', 'expense')} />
                    <Chip icon={ShoppingBag} label="Jajan" onClick={() => onQuickPay('Jajan/Hobi', 'expense')} />
                    <Chip icon={Zap} label="Utilitas" onClick={() => onQuickPay('Utilitas', 'expense')} />
                </div>
            )}
        </section>
    );
};

const Action = ({ icon: Icon, label, tone, onClick }: { icon: LucideIcon; label: string; tone?: 'in' | 'out'; onClick: () => void }) => (
    <button onClick={onClick} className="relative pt-4 active:scale-95 transition-transform duration-150">
        {/* Ikon duduk di lekukan, di luar area yang dimask */}
        <span aria-hidden className={cn('absolute top-0 left-1/2 -translate-x-1/2 w-7 h-7 flex items-center justify-center',
            tone === 'in' ? 'text-rp-in' : tone === 'out' ? 'text-rp-out' : 'text-rp-royal')}>
            <Icon className="w-[18px] h-[18px]" strokeWidth={2.2} />
        </span>
        <span className="rp-notch block h-14 rounded-2xl bg-rp-surface border border-rp-line shadow-rp-1 pt-5 text-sm font-semibold text-rp-ink">
            {label}
        </span>
    </button>
);

const Chip = ({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick: () => void }) => (
    <button onClick={onClick} className="shrink-0 h-9 px-3 rounded-full border border-rp-line bg-rp-surface text-xs font-semibold text-rp-ink flex items-center gap-1.5 active:scale-95 transition">
        <Icon className="w-3.5 h-3.5 text-rp-royal" /> {label}
    </button>
);
