import { useState } from 'react';
import { cn } from '../../lib/utils';

// File di public/logos/brand/<id>.svg (diunduh dari Wikimedia Commons). Kata kunci nama → id.
const BRANDS: [RegExp, string][] = [
    [/netflix/i, 'netflix'], [/spotify/i, 'spotify'], [/youtube\s*music|yt\s*music/i, 'youtubemusic'], [/youtube|yt\s*premium/i, 'youtube'],
    [/disney|hotstar/i, 'disney'], [/vidio/i, 'vidio'], [/\bviu\b/i, 'viu'], [/prime\s*video|amazon\s*prime/i, 'primevideo'],
    [/apple\s*tv/i, 'appletv'], [/apple\s*music/i, 'applemusic'], [/icloud/i, 'icloud'], [/google\s*one|google\s*drive/i, 'googleone'],
    [/chatgpt|openai/i, 'chatgpt'], [/telkomsel|simpati|kartu\s*as|by\.u/i, 'telkomsel'], [/indihome|wifi/i, 'indihome'], [/\bpln\b|listrik|token/i, 'pln'],
];

export const brandFor = (name: string) => BRANDS.find(([re]) => re.test(name))?.[1];

/** Logo layanan (langganan/tagihan) bila dikenali; null bila tidak, supaya pemanggil memakai ikon bawaannya. */
export const BrandLogo = ({ name, className }: { name: string; className?: string }) => {
    const id = brandFor(name);
    const [failed, setFailed] = useState(false);
    if (!id || failed) return null;
    return (
        <span role="img" aria-label={name} className={cn('w-11 h-11 shrink-0 rounded-xl flex items-center justify-center overflow-hidden dark:bg-white/90', className)}>
            <img src={`/logos/brand/${id}.svg`} alt="" className="w-full h-full object-contain p-1.5" onError={() => setFailed(true)} loading="lazy" />
        </span>
    );
};
