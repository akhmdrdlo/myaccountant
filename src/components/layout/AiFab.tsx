import { Sparkles } from 'lucide-react';

/** Tombol Tanya AI yang selalu mengambang di atas bar bawah, kanan, di area ibu jari. */
export const AiFab = ({ onClick }: { onClick: () => void }) => (
    <div className="print:hidden fixed inset-x-0 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md px-4 flex justify-end pointer-events-none">
        <button
            onClick={onClick}
            aria-label="Tanya AI soal keuanganmu"
            className="pointer-events-auto flex items-center gap-2 h-12 pl-3.5 pr-4 rounded-full bg-blue-800 text-white text-sm font-semibold shadow-[0_8px_24px_-8px_rgba(11,60,122,.45)] ring-1 ring-white/10 active:scale-95 transition-transform duration-150 motion-reduce:transition-none"
        >
            <Sparkles className="w-5 h-5" aria-hidden />
            Tanya AI
        </button>
    </div>
);
