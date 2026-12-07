import { useState } from 'react';
import { LOGO_FILES, type Institution } from '../../lib/institutions';
import { cn } from '../../lib/utils';

interface InstitutionLogoProps {
    institution: Institution;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const SIZES = {
    sm: 'w-8 h-8 rounded-lg text-[10px]',
    md: 'w-10 h-10 rounded-xl text-[11px]',
    lg: 'w-12 h-12 rounded-2xl text-xs',
};

/** Logo bank/e-wallet: file resmi jika tersedia, selain itu lencana warna brand + singkatan. */
export const InstitutionLogo = ({ institution, size = 'md', className }: InstitutionLogoProps) => {
    const [failed, setFailed] = useState(false);
    const file = LOGO_FILES.get(institution.id);
    const hasFile = Boolean(file) && !failed;

    return (
        <span
            role="img"
            aria-label={institution.name}
            className={cn('shrink-0 inline-flex items-center justify-center font-extrabold tracking-tight overflow-hidden', SIZES[size], hasFile && 'dark:bg-white/90', className)}
            // Logo resmi tanpa latar; di mode gelap diberi alas terang tipis supaya logo gelap tetap terbaca
            style={hasFile ? undefined : { background: institution.bg, color: institution.fg }}
        >
            {hasFile ? (
                <img src={`/logos/${file}`} alt="" className="w-full h-full object-contain p-0.5" loading="lazy" onError={() => setFailed(true)} />
            ) : (
                institution.short
            )}
        </span>
    );
};
