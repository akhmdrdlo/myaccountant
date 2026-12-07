import { useState } from 'react';
import { Eye, EyeOff, Plus } from 'lucide-react';
import { useFinanceStore } from '../../store/useFinanceStore';
import { SubviewHeader } from '../layout/SubviewHeader';
import { InstitutionLogo } from '../common/InstitutionLogo';
import { KIND_LABEL, institutionForAccount, isDebtKind, type Institution } from '../../lib/institutions';
import { cn, formatRupiah } from '../../lib/utils';
import { useBalanceVisible } from './BalanceCard';
import { WalletSheet, type EditTarget } from './WalletSheet';

interface DompetViewProps {
    onBack: () => void;
    onOpenTransactionForm?: () => void;
    /** Dipanggil setelah akun berubah supaya data dimuat ulang dari Supabase */
    onChanged?: () => Promise<void> | void;
}

type Row = { name: string; balance: number; inst: Institution };

/** Dompet: ringkasan bergradien + porsi tiap dompet, lalu kartu dompet dua kolom. */
export const DompetView = ({ onBack, onChanged }: DompetViewProps) => {
    const { getAccountBalances, accounts: rawAccounts, transactions } = useFinanceStore();
    const [target, setTarget] = useState<EditTarget | null>(null);
    const [visible, toggleVisible] = useBalanceVisible();

    const rows: Row[] = getAccountBalances().map(a => ({ ...a, inst: institutionForAccount(a) }));
    const assets = rows.filter(a => !isDebtKind(a.inst.kind)).sort((a, b) => b.balance - a.balance);
    const debts = rows.filter(a => isDebtKind(a.inst.kind));
    const totalAssets = assets.reduce((s, a) => s + a.balance, 0);
    const totalDebts = debts.reduce((s, a) => s + a.balance, 0);
    const positive = assets.filter(a => a.balance > 0);
    const money = (n: number) => (visible ? formatRupiah(n) : 'Rp••••');

    return (
        <div>
            <SubviewHeader title="Dompet" subtitle={`${rows.length} dompet tercatat`} onBack={onBack}
                action={
                    <button onClick={() => setTarget({ mode: 'add' })}
                        className="rp-press h-11 px-4 rounded-xl bg-rp-action hover:bg-rp-action-press text-white text-sm font-semibold flex items-center gap-1.5">
                        <Plus className="w-4 h-4" /> Tambah
                    </button>
                } />

            {/* Ringkasan */}
            <section className="rp-enter relative overflow-hidden rounded-[22px] p-5 text-white shadow-rp-2 mb-5 bg-[linear-gradient(135deg,#0B3C7A_0%,#14489A_55%,#1F5FDB_100%)]">
                <div aria-hidden className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-[radial-gradient(circle,rgba(90,176,228,.5),transparent_65%)]" />
                <div className="relative flex items-start justify-between">
                    <div>
                        <p className="text-xs text-white/70">Total saldo</p>
                        <p className="text-[28px] leading-tight font-bold rp-num">{money(totalAssets)}</p>
                        {debts.length > 0 && <p className="mt-0.5 text-xs text-white/75 rp-num">Paylater & kartu kredit {money(totalDebts)}</p>}
                    </div>
                    <button onClick={toggleVisible} aria-label={visible ? 'Sembunyikan saldo' : 'Tampilkan saldo'} aria-pressed={visible}
                        className="w-11 h-11 -mr-2 -mt-2 flex items-center justify-center rounded-xl hover:bg-white/10">
                        {visible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                </div>

                {/* Porsi tiap dompet: warna brand masing-masing */}
                {positive.length > 0 && totalAssets > 0 && (
                    <div className="relative mt-4">
                        <div className="flex h-2.5 rounded-full overflow-hidden bg-white/15" aria-hidden>
                            {positive.map(a => <span key={a.name} style={{ width: `${(a.balance / totalAssets) * 100}%`, background: a.inst.bg }} className="h-full border-r border-[#0B3C7A] last:border-0" />)}
                        </div>
                        <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-white/85">
                            {positive.slice(0, 4).map(a => (
                                <li key={a.name} className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full" style={{ background: a.inst.bg }} />
                                    {a.name} <span className="rp-num text-white/65">{Math.round((a.balance / totalAssets) * 100)}%</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </section>

            {[{ title: 'Saldo', list: assets }, { title: 'Paylater & kartu kredit', list: debts }].map(({ title, list }) => list.length > 0 && (
                <section key={title} className="mb-6">
                    <h2 className="rp-section-title mb-2">{title}</h2>
                    <ul className="grid grid-cols-2 gap-3 rp-stagger">
                        {list.map(acc => (
                            <li key={acc.name}>
                                <WalletTile acc={acc} share={totalAssets > 0 && acc.balance > 0 && !isDebtKind(acc.inst.kind) ? acc.balance / totalAssets : 0}
                                    money={money} onClick={() => setTarget({ mode: 'edit', name: acc.name })} />
                            </li>
                        ))}
                        <li>
                            {title === 'Saldo' && (
                                <button onClick={() => setTarget({ mode: 'add' })}
                                    className="rp-press w-full h-full min-h-[132px] rounded-2xl border-2 border-dashed border-rp-line text-rp-ink-2 flex flex-col items-center justify-center gap-1.5 text-sm font-semibold hover:text-rp-royal hover:border-rp-royal transition-colors">
                                    <Plus className="w-5 h-5" /> Tambah dompet
                                </button>
                            )}
                        </li>
                    </ul>
                </section>
            ))}

            {target && (
                <WalletSheet
                    target={target}
                    existing={rawAccounts}
                    usedCount={target.mode === 'edit' ? transactions.filter(t => t.account === target.name || t.toAccount === target.name).length : 0}
                    onClose={() => setTarget(null)}
                    onSaved={async () => {
                        setTarget(null);
                        await onChanged?.();
                    }}
                />
            )}
        </div>
    );
};

/** Kartu dompet: garis warna brand di atas, logo, nama, saldo, porsi dari total. */
const WalletTile = ({ acc, share, money, onClick }: { acc: Row; share: number; money: (n: number) => string; onClick: () => void }) => (
    <button onClick={onClick} className="rp-press relative w-full min-h-[132px] rounded-2xl bg-rp-surface border border-rp-line shadow-rp-1 p-3.5 text-left overflow-hidden">
        <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: acc.inst.bg }} />
        <span className="flex items-center justify-between">
            <InstitutionLogo institution={acc.inst} size="md" />
            {share > 0 && <span className="text-xs font-semibold text-rp-ink-2 rp-num">{Math.round(share * 100)}%</span>}
        </span>
        <span className="mt-2.5 block text-sm font-semibold text-rp-ink truncate">{acc.name}</span>
        <span className="block text-xs text-rp-ink-2">{KIND_LABEL[acc.inst.kind]}</span>
        <span className={cn('mt-1 block text-base font-bold rp-num truncate', acc.balance < 0 ? 'text-rp-out' : 'text-rp-ink')}>{money(acc.balance)}</span>
    </button>
);
