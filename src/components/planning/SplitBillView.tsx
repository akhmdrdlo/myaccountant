import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, X } from 'lucide-react';
import { useFinanceStore } from '../../store/useFinanceStore';
import { usePlanning } from '../../hooks/usePlanning';
import { splitEqual } from '../../lib/split';
import type { TransactionInput } from '../../types';
import { SubviewHeader } from '../layout/SubviewHeader';
import { Field, MoneyInput, PrimaryButton, fieldClass } from '../common/Sheet';
import { formatRupiah } from '../../lib/utils';

interface SplitBillViewProps {
    onBack: () => void;
    onRecordTransaction: (tx: TransactionInput) => Promise<boolean>;
    onChanged: () => void;
}

/** Patungan: kamu bayar dulu, bagian teman otomatis jadi piutang. */
export const SplitBillView = ({ onBack, onRecordTransaction, onChanged }: SplitBillViewProps) => {
    const { accounts, expenseCategories } = useFinanceStore();
    const { saveDebt } = usePlanning();
    const [total, setTotal] = useState<number | ''>('');
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('Makan Weekend');
    const [account, setAccount] = useState(accounts[0]?.name ?? 'Kantong Utama');
    const [friends, setFriends] = useState<string[]>(['']);
    const [saving, setSaving] = useState(false);

    const names = friends.map(f => f.trim()).filter(Boolean);
    const shares = splitEqual(Number(total) || 0, names.length + 1);
    const valid = Number(total) > 0 && names.length > 0 && new Set(names.map(n => n.toLowerCase())).size === names.length;

    const save = async () => {
        if (!valid) return;
        setSaving(true);
        const note = title.trim() || 'Patungan';
        // Seluruh tagihan keluar dari dompetmu; bagian teman dicatat sebagai piutang
        const ok = await onRecordTransaction({ type: 'expense', amount: Number(total), category, account, description: `${note} (patungan ${names.length + 1} orang)` });
        if (!ok) { setSaving(false); return; }
        const results = await Promise.all(names.map((person, i) => saveDebt({ person, direction: 'owed', amount: shares[i + 1], note })));
        setSaving(false);
        const failed = names.filter((_, i) => !results[i]);
        if (failed.length) toast.error(`Pengeluaran tercatat, tapi piutang ${failed.join(', ')} gagal disimpan. Tambahkan manual di menu Utang.`);
        else toast.success(`${names.length} piutang dicatat. Ingatkan mereka di menu Utang.`);
        onChanged();
        onBack();
    };

    return (
        <div className="space-y-4">
            <SubviewHeader title="Patungan" subtitle="Kamu bayar dulu, bagian teman jadi piutang" onBack={onBack} />
            <div className="rp-card p-4 space-y-3">
                <Field label="Total tagihan"><MoneyInput value={total} onChange={setTotal} autoFocus /></Field>
                <Field label="Untuk apa"><input value={title} onChange={e => setTitle(e.target.value)} maxLength={60} placeholder="mis. Makan malam di Sate Khas" className={fieldClass} /></Field>
                <div className="grid grid-cols-2 gap-3">
                    <Field label="Kategori">
                        <select value={category} onChange={e => setCategory(e.target.value)} className={fieldClass}>
                            {(expenseCategories ?? []).filter(c => !/transfer/i.test(c)).map(c => <option key={c}>{c}</option>)}
                        </select>
                    </Field>
                    <Field label="Dibayar dari">
                        <select value={account} onChange={e => setAccount(e.target.value)} className={fieldClass}>
                            {accounts.map(a => <option key={a.name}>{a.name}</option>)}
                        </select>
                    </Field>
                </div>
            </div>

            <section className="rp-card p-4">
                <h2 className="text-sm font-semibold text-rp-ink">Siapa saja yang ikut?</h2>
                <ul className="mt-2 space-y-2">
                    <li className="flex items-center justify-between text-sm"><span className="text-rp-ink-2">Kamu</span><span className="font-semibold rp-num text-rp-ink">{formatRupiah(shares[0] ?? 0)}</span></li>
                    {friends.map((f, i) => (
                        <li key={i} className="flex items-center gap-2">
                            <input value={f} onChange={e => setFriends(fs => fs.map((x, j) => (j === i ? e.target.value : x)))} maxLength={40}
                                placeholder={`Nama teman ${i + 1}`} aria-label={`Nama teman ${i + 1}`} className={`${fieldClass} !mt-0 flex-1`} />
                            <span className="w-24 text-right text-sm font-semibold rp-num text-rp-ink">{f.trim() ? formatRupiah(shares[names.indexOf(f.trim()) + 1] ?? 0) : '–'}</span>
                            <button onClick={() => setFriends(fs => fs.filter((_, j) => j !== i))} aria-label="Hapus" className="w-11 h-11 shrink-0 rounded-xl text-rp-ink-2 flex items-center justify-center"><X className="w-4 h-4" /></button>
                        </li>
                    ))}
                </ul>
                <button onClick={() => setFriends(fs => [...fs, ''])} className="mt-2 h-11 px-3 rounded-xl text-sm font-semibold text-rp-royal flex items-center gap-1.5"><Plus className="w-4 h-4" /> Tambah teman</button>
                <p className="mt-1 text-xs text-rp-ink-2">Dibagi rata. Sisa pembulatan masuk ke bagianmu.</p>
            </section>

            <PrimaryButton onClick={save} disabled={!valid || saving}>{saving ? 'Menyimpan…' : `Catat & buat ${names.length || ''} piutang`}</PrimaryButton>
        </div>
    );
};
