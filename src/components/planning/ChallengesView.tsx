import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Flame, Trash2, Trophy } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useFinanceStore } from '../../store/useFinanceStore';
import { TEMPLATES, challengeProgress, type Challenge } from '../../lib/challenges';
import { SubviewHeader } from '../layout/SubviewHeader';
import { cn, formatRupiah } from '../../lib/utils';

const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Tantangan hemat: pilih template, progres harian dihitung dari catatanmu. */
export const ChallengesView = ({ onBack }: { onBack: () => void }) => {
    const transactions = useFinanceStore(s => s.transactions);
    const [items, setItems] = useState<Challenge[] | null>(null);
    const [error, setError] = useState(false);

    const load = useCallback(async () => {
        setError(false);
        const { data, error: err } = await supabase.from('savings_challenges').select('*').order('created_at', { ascending: false });
        if (err) { setError(true); setItems([]); return; }
        setItems((data ?? []).map(r => ({ id: r.id, title: r.title, kind: r.kind, category: r.category, limitAmount: r.limit_amount == null ? null : Number(r.limit_amount), days: r.days, startDate: r.start_date })));
    }, []);
    useEffect(() => { load(); }, [load]);

    const start = async (t: (typeof TEMPLATES)[number]) => {
        const { error: err } = await supabase.from('savings_challenges').insert({ title: t.title, kind: t.kind, category: t.category ?? null, limit_amount: t.limitAmount ?? null, days: t.days, start_date: today() });
        if (err) return toast.error('Gagal memulai tantangan. Sudah jalankan migrasi database?');
        toast.success(`Mulai: ${t.title}. Semangat!`);
        load();
    };
    const remove = async (id: string) => {
        if (!window.confirm('Hapus tantangan ini?')) return;
        await supabase.from('savings_challenges').delete().eq('id', id);
        load();
    };

    const active = (items ?? []).filter(c => !challengeProgress(c, transactions).done);
    const finished = (items ?? []).filter(c => challengeProgress(c, transactions).done);

    return (
        <div className="space-y-5">
            <SubviewHeader title="Tantangan hemat" subtitle="Progres dihitung otomatis dari catatanmu" onBack={onBack} />

            {error && (
                <div role="alert" className="rounded-xl bg-rp-out-soft text-rp-out text-sm p-3 flex items-center justify-between gap-3">
                    Tantangan gagal dimuat.
                    <button onClick={load} className="h-9 px-3 rounded-lg bg-rp-surface font-semibold">Coba lagi</button>
                </div>
            )}

            {items === null ? <div className="rp-card h-28 animate-pulse" /> : active.map(c => <ChallengeCard key={c.id} c={c} onDelete={() => remove(c.id)} />)}

            <section>
                <h2 className="rp-section-title mb-2">{active.length ? 'Mulai tantangan lain' : 'Pilih tantangan'}</h2>
                <ul className="space-y-2">
                    {TEMPLATES.map(t => (
                        <li key={t.title}>
                            <button onClick={() => start(t)} className="w-full rp-card p-4 flex items-center gap-3 text-left active:scale-[.99] transition">
                                <span className="w-10 h-10 shrink-0 rounded-xl bg-rp-surface-2 text-rp-royal flex items-center justify-center"><Flame className="w-5 h-5" /></span>
                                <span className="flex-1">
                                    <span className="block text-sm font-semibold text-rp-ink">{t.title}</span>
                                    <span className="block text-xs text-rp-ink-2">{t.kind === 'no_category' ? `Tidak ada pengeluaran ${t.category}` : 'Total pengeluaran harian di bawah batas'} · {t.days} hari</span>
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            </section>

            {finished.length > 0 && (
                <section>
                    <h2 className="rp-section-title mb-2">Selesai</h2>
                    {finished.map(c => <ChallengeCard key={c.id} c={c} onDelete={() => remove(c.id)} />)}
                </section>
            )}
        </div>
    );
};

const ChallengeCard = ({ c, onDelete }: { c: Challenge; onDelete: () => void }) => {
    const transactions = useFinanceStore(s => s.transactions);
    const p = challengeProgress(c, transactions);
    const won = p.done && p.failed === 0;
    return (
        <article className="rp-card p-4 mb-2">
            <div className="flex items-start gap-3">
                <span className={cn('w-10 h-10 shrink-0 rounded-xl flex items-center justify-center', won ? 'bg-rp-in-soft text-rp-in' : 'bg-rp-surface-2 text-rp-royal')}>
                    {won ? <Trophy className="w-5 h-5" /> : <Flame className="w-5 h-5" />}
                </span>
                <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-rp-ink">{c.title}</h3>
                    <p className="text-xs text-rp-ink-2">
                        {p.done ? (won ? 'Berhasil tanpa bolong!' : `Selesai: ${p.passed} dari ${c.days} hari berhasil`)
                            : `${p.passed} hari berhasil · ${p.failed} bolong`}
                        {!p.done && c.kind === 'max_daily' && ` · hari ini ${formatRupiah(p.todaySpent)} / ${formatRupiah(c.limitAmount ?? 0)}`}
                    </p>
                </div>
                <button onClick={onDelete} aria-label="Hapus tantangan" className="w-11 h-11 -mr-2 -mt-2 rounded-xl text-rp-ink-2 hover:text-rp-out flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
            </div>
            <ol className="mt-3 flex gap-1" aria-label="Progres per hari">
                {p.states.map((s, i) => (
                    <li key={i} title={`Hari ${i + 1}`} aria-label={`Hari ${i + 1}: ${s === 'ok' ? 'berhasil' : s === 'fail' ? 'bolong' : s === 'today' ? 'hari ini' : 'belum'}`}
                        className={cn('h-2 flex-1 rounded-full', s === 'ok' ? 'bg-rp-in' : s === 'fail' ? 'bg-rp-out' : s === 'today' ? 'bg-rp-royal' : 'bg-rp-surface-2')} />
                ))}
            </ol>
        </article>
    );
};
