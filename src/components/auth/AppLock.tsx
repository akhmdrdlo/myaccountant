import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Fingerprint, Plus } from 'lucide-react';
import { Toaster } from 'sonner';
import { markActive, shouldLock, unlock } from '../../lib/appLock';
import { supabase } from '../../lib/supabase';
import { clearLocalUserData } from '../../lib/session';

// Dibuka dari shortcut "Catat" → langsung form, tanpa minta sidik jari dulu
const openedToAdd = () => new URLSearchParams(location.search).get('action') === 'add';

interface AppLockProps {
    children: ReactNode;
    /** Form catat cepat yang boleh dipakai tanpa membuka kunci (hanya menambah, tidak menampilkan saldo) */
    quickAdd?: (close: () => void) => ReactNode;
}

/** Membungkus aplikasi: tampilkan layar kunci saat dibuka atau setelah ditinggal > 1 menit. */
export const AppLock = ({ children, quickAdd }: AppLockProps) => {
    const [locked, setLocked] = useState(shouldLock);
    const [adding, setAdding] = useState(() => Boolean(quickAdd) && openedToAdd());
    const [failed, setFailed] = useState(false);

    const tryUnlock = useCallback(async () => {
        setFailed(false);
        if (await unlock()) setLocked(false);
        else setFailed(true);
    }, []);

    useEffect(() => {
        const onVisibility = () => {
            if (document.visibilityState === 'hidden') markActive();
            else if (shouldLock()) setLocked(true);
        };
        document.addEventListener('visibilitychange', onVisibility);
        const tick = window.setInterval(() => document.visibilityState === 'visible' && !locked && markActive(), 15_000);
        return () => {
            document.removeEventListener('visibilitychange', onVisibility);
            window.clearInterval(tick);
        };
    }, [locked]);

    // Langsung minta sidik jari saat layar kunci muncul
    useEffect(() => {
        if (locked && !openedToAdd()) tryUnlock();
    }, [locked, tryUnlock]);

    if (!locked) return <>{children}</>;

    return (
        <div className="min-h-screen bg-rp-canvas flex flex-col items-center justify-center p-6 text-center">
            {/* Toaster utama ada di dalam aplikasi yang sedang terkunci */}
            <Toaster richColors position="top-center" />
            <img src="/banklogo.png" alt="" className="w-12 h-12 object-contain" />
            <h1 className="mt-4 text-xl font-bold text-rp-ink">Rplanner terkunci</h1>
            <p className="mt-1 text-sm text-rp-ink-2">Buka dengan sidik jari, wajah, atau PIN layar HP-mu.</p>
            <button onClick={tryUnlock} className="mt-8 w-20 h-20 rounded-2xl bg-rp-surface border border-rp-line text-rp-royal flex items-center justify-center shadow-rp-1 active:scale-95 transition" aria-label="Buka kunci">
                <Fingerprint className="w-10 h-10" />
            </button>
            {failed && <p className="mt-4 text-sm text-rp-out">Belum berhasil. Ketuk ikon untuk coba lagi.</p>}
            {quickAdd && (
                <button onClick={() => setAdding(true)}
                    className="mt-8 w-full max-w-xs h-12 rounded-xl bg-rp-action hover:bg-rp-action-press text-rp-on-action font-semibold flex items-center justify-center gap-2 active:scale-95 transition">
                    <Plus className="w-5 h-5" /> Catat cepat tanpa buka kunci
                </button>
            )}
            {adding && quickAdd?.(() => setAdding(false))}
            <button
                onClick={async () => {
                    if (!window.confirm('Keluar dan masuk lagi dengan username & kata sandi?')) return;
                    await clearLocalUserData();
                    await supabase.auth.signOut();
                    localStorage.removeItem('rplanner_lock_credential');
                    window.location.reload();
                }}
                className="mt-10 h-11 px-4 text-sm font-semibold text-rp-ink-2 underline underline-offset-4"
            >
                Masuk pakai kata sandi
            </button>
        </div>
    );
};
