import { lineFor } from '../../lib/lines';
import { cn } from '../../lib/utils';

/** Lencana jalur: kotak bersudut berwarna jalur dengan kode dua huruf, seperti penanda jalur di stasiun. */
export const LineBadge = ({ category, size = 'md', className }: { category: string; size?: 'sm' | 'md'; className?: string }) => {
    const l = lineFor(category);
    return (
        <span aria-hidden className={cn('shrink-0 inline-flex items-center justify-center rounded-lg font-extrabold text-white rp-num leading-none',
            size === 'sm' ? 'w-7 h-7 text-[11px]' : 'w-9 h-9 text-xs', className)} style={{ background: l.color }}>
            {l.code}
        </span>
    );
};
