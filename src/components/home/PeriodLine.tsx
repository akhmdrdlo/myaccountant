import type { Period } from '../../lib/period';
import type { UpcomingItem } from '../../lib/safeToSpend';
import { formatRupiah } from '../../lib/utils';

const MS_DAY = 86_400_000;
const short = (d: Date) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

/**
 * Jalur gajian: periode anggaran digambar sebagai jalur kereta. Stasiun awal = gajian lalu,
 * terminal = gajian berikutnya, titik besar = hari ini, stasiun kecil = tagihan sebelum gajian.
 */
export const PeriodLine = ({ period, upcoming, onOpen }: { period: Period; upcoming: UpcomingItem[]; onOpen?: () => void }) => {
    const span = period.end.getTime() - period.start.getTime();
    const at = (d: Date) => Math.min(100, Math.max(0, ((d.getTime() - period.start.getTime()) / span) * 100));
    const today = Math.min(100, ((period.dayIndex - 0.5) / period.totalDays) * 100);
    const last = new Date(period.end.getTime() - MS_DAY);
    const next = upcoming[0];

    return (
        <button onClick={onOpen} aria-label={`Jalur gajian: hari ke-${period.dayIndex} dari ${period.totalDays}, ${period.daysLeft} hari lagi ke gajian. ${upcoming.length} tagihan sebelum gajian.`}
            className="w-full text-left rounded-2xl bg-rp-surface border border-rp-line px-4 pt-3.5 pb-3 rp-press">
            <span className="flex items-baseline justify-between">
                <span className="text-sm font-bold text-rp-ink">Jalur gajian</span>
                <span className="text-sm font-bold text-rp-ink rp-num">{period.daysLeft} hari lagi</span>
            </span>

            <span aria-hidden className="relative block h-9 mt-2">
                {/* Rel: yang sudah dilewati tebal tinta, sisanya warna jalur */}
                <span className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-rp-royal/25" />
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-rp-royal" style={{ width: `${today}%` }} />
                {/* Stasiun awal & terminal */}
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-rp-royal ring-[3px] ring-rp-surface" />
                <span className="absolute right-0 top-1/2 -translate-y-1/2 w-5 h-5 rounded-md bg-rp-ink ring-[3px] ring-rp-surface" />
                {/* Stasiun tagihan */}
                {upcoming.map(u => (
                    <span key={u.label + u.date.toISOString()} className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-rp-surface border-[3px] border-rp-warn"
                        style={{ left: `${at(u.date)}%` }} />
                ))}
                {/* Hari ini */}
                <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-rp-action ring-4 ring-rp-surface shadow-rp-1 flex items-center justify-center"
                    style={{ left: `${today}%` }}>
                    <span className="w-2 h-2 rounded-full bg-rp-on-action" />
                </span>
            </span>

            <span className="mt-1 flex justify-between text-xs text-rp-ink-2 rp-num">
                <span>{short(period.start)}</span>
                <span className="font-semibold text-rp-ink">Gajian {short(period.end)}</span>
            </span>
            <span className="mt-2 block text-sm text-rp-ink">
                {next
                    ? <>Stasiun berikutnya: <span className="font-semibold">{next.label}</span>, {short(next.date)}, <span className="rp-num font-semibold">{formatRupiah(next.amount)}</span></>
                    : <>Tidak ada tagihan sampai {short(last)}.</>}
            </span>
        </button>
    );
};
