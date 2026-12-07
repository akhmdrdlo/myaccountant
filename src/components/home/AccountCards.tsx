import { useState } from 'react';
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Check, ChevronDown, Coffee, LayoutGrid, ShoppingBag, Zap, type LucideIcon } from 'lucide-react';
import { useFinanceStore } from '../../store/useFinanceStore';
import { BalanceCard, useBalanceVisible } from './BalanceCard';
import { InstitutionLogo } from '../common/InstitutionLogo';
import { institutionForAccount } from '../../lib/institutions';
import { cn, formatRupiah } from '../../lib/utils';
import type { TransactionInput } from '../../types';

interface AccountCardsProps {
    onOpenTransactionForm: (initial?: Partial<TransactionInput>) => void;
    onQuickPay?: (category: string, type: 'expense' | 'transfer') => void;
    onSetBudget?: () => void;
}

const TOTAL = 'Total Saldo';

/** Kartu saldo + pemilih dompet (dropdown, muat berapa pun jumlah dompet) + aksi bulat. */
export const AccountCards = ({ onOpenTransactionForm, onQuickPay, onSetBudget }: AccountCardsProps) => {
    const { balance, loading, getAccountBalances } = useFinanceStore();
    const accounts = getAccountBalances();
    const [selected, setSelected] = useState(TOTAL);
    const [open, setOpen] = useState(false);
    const [visible, toggleVisible] = useBalanceVisible();

    const acc = accounts.find(a => a.name === selected);
    const cash = accounts.filter(a => institutionForAccount(a).kind === 'cash').reduce((s, a) => s + a.balance, 0);
    const pick = (name: string) => { setSelected(name); setOpen(false); };

    const walletPicker = (
        <div className="relative">
            <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-haspopup="listbox"
                className="h-9 pl-2 pr-3 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors">
                {acc ? <InstitutionLogo institution={institutionForAccount(acc)} size="sm" className="!w-6 !h-6 !rounded-full" /> : <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-[11px]">Σ</span>}
                <span className="max-w-[9rem] truncate">{selected}</span>
                <ChevronDown className={cn('w-3.5 h-3.5 transition-transform duration-200', open && 'rotate-180')} />
            </button>
            {open && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden />
                    <ul role="listbox" aria-label="Pilih dompet"
                        className="rp-pop absolute left-0 mt-2 w-64 max-h-80 overflow-y-auto rounded-2xl bg-rp-surface border border-rp-line shadow-rp-2 z-50 py-1.5 text-sm text-rp-ink">
                        <WalletOption name={TOTAL} balance={balance} visible={visible} active={selected === TOTAL} onPick={pick} />
                        {accounts.map(a => (
                            <WalletOption key={a.name} name={a.name} balance={a.balance} visible={visible} active={selected === a.name} onPick={pick}
                                logo={<InstitutionLogo institution={institutionForAccount(a)} size="sm" />} />
                        ))}
                    </ul>
                </>
            )}
        </div>
    );

    return (
        <section className="mb-6" aria-label="Saldo dompet">
            <BalanceCard
                name={selected}
                balance={selected === TOTAL ? balance : acc?.balance ?? 0}
                loading={loading}
                visible={visible}
                onToggleVisible={toggleVisible}
                picker={walletPicker}
                onSetBudget={onSetBudget}
                breakdown={selected === TOTAL ? { cash, bank: balance - cash } : undefined}
            />

            <div className="mt-4 grid grid-cols-4 gap-2 rp-stagger">
                <RoundAction icon={ArrowUpRight} label="Keluar" onClick={() => onOpenTransactionForm({ type: 'expense', account: acc?.name })} />
                <RoundAction icon={ArrowDownLeft} label="Masuk" onClick={() => onOpenTransactionForm({ type: 'income', account: acc?.name })} />
                <RoundAction icon={ArrowLeftRight} label="Transfer" onClick={() => onOpenTransactionForm({ type: 'transfer', account: acc?.name })} />
                <RoundAction icon={LayoutGrid} label="Fitur" highlight onClick={() => document.getElementById('fitur-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />
            </div>
            {onQuickPay && (
                <div className="mt-8 flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4">
                    <Chip icon={Coffee} label="Makan" onClick={() => onQuickPay('Makan Weekday', 'expense')} />
                    <Chip icon={ShoppingBag} label="Jajan" onClick={() => onQuickPay('Jajan/Hobi', 'expense')} />
                    <Chip icon={Zap} label="Utilitas" onClick={() => onQuickPay('Utilitas', 'expense')} />
                </div>
            )}
        </section>
    );
};

const WalletOption = ({ name, balance, visible, active, onPick, logo }: {
    name: string; balance: number; visible: boolean; active: boolean; onPick: (n: string) => void; logo?: React.ReactNode;
}) => (
    <li role="option" aria-selected={active}>
        <button onClick={() => onPick(name)} className="w-full min-h-[48px] flex items-center gap-2.5 px-3 hover:bg-rp-surface-2 transition-colors text-left">
            {logo ?? <span className="w-8 h-8 rounded-lg bg-rp-surface-2 text-rp-royal flex items-center justify-center font-bold">Σ</span>}
            <span className="flex-1 min-w-0">
                <span className="block font-medium truncate">{name}</span>
                <span className="block text-xs text-rp-ink-2 rp-num">{visible ? formatRupiah(balance) : 'Rp••••'}</span>
            </span>
            {active && <Check className="w-4 h-4 text-rp-royal" />}
        </button>
    </li>
);

const RoundAction = ({ icon: Icon, label, highlight, onClick }: { icon: LucideIcon; label: string; highlight?: boolean; onClick: () => void }) => (
    <button onClick={onClick} className="rp-press flex flex-col items-center gap-1.5">
        {/* Di atas latar gradien beranda: lingkaran terang, label putih */}
        <span className={cn('w-14 h-14 rounded-full flex items-center justify-center shadow-[0_6px_16px_-6px_rgba(0,0,0,.35)]',
            highlight ? 'bg-[#CFE8F7] text-[#0B3C7A]' : 'bg-white text-[#1F5FDB]')}>
            <Icon className="w-[22px] h-[22px]" strokeWidth={2.2} />
        </span>
        <span className="text-xs font-semibold text-white">{label}</span>
    </button>
);

const Chip = ({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick: () => void }) => (
    <button onClick={onClick} className="rp-press shrink-0 h-9 px-3 rounded-full border border-rp-line bg-rp-surface text-xs font-semibold text-rp-ink flex items-center gap-1.5">
        <Icon className="w-3.5 h-3.5 text-rp-royal" /> {label}
    </button>
);
