// Riwayat kekayaan bersih yang tersimpan per bulan (tabel net_worth_snapshots, RLS: hanya pemilik).
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export interface NetWorthNow { now: number; cash: number; invest: number; liabilities: number }

const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;

/** Snapshot tersimpan: "YYYY-MM-01" → kekayaan bersih akhir bulan itu. */
export function useNetWorthHistory(): Map<string, number> {
    const [saved, setSaved] = useState<Map<string, number>>(new Map());
    useEffect(() => {
        supabase.from('net_worth_snapshots').select('month, net_worth').order('month').limit(36)
            .then(({ data }) => setSaved(new Map((data ?? []).map(r => [String(r.month), Number(r.net_worth)]))));
    }, []);
    return saved;
}

/** Simpan nilai bulan berjalan; nilai terakhir di bulan itu otomatis jadi nilai akhir bulan. */
export function useSaveNetWorth(current: NetWorthNow) {
    useEffect(() => {
        // Tunda sedikit supaya tidak menulis berkali-kali saat data masih dimuat
        const id = setTimeout(async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;
            await supabase.from('net_worth_snapshots').upsert({
                user_id: session.user.id,
                month: monthKey(),
                net_worth: Math.round(current.now),
                cash: Math.round(current.cash),
                invest: Math.round(current.invest),
                liabilities: Math.round(current.liabilities),
                updated_at: new Date().toISOString(),
            });
        }, 3000);
        return () => clearTimeout(id);
    }, [current.now, current.cash, current.invest, current.liabilities]); // eslint-disable-line react-hooks/exhaustive-deps
}

export { monthKey };
