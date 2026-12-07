// Warna "jalur" per kategori, seperti warna jalur di peta kereta. Merah & hijau tidak dipakai:
// keduanya khusus untuk uang keluar / masuk.
export interface Line { color: string; code: string }

const PALETTE = ['#0062AA', '#E07A00', '#00969F', '#7B4FA8', '#C2185B', '#5C6B7A', '#2E7D32'];

const KNOWN: Record<string, Line> = {
    'Makan Weekday': { color: '#E07A00', code: 'MK' },
    'Makan Weekend': { color: '#C2185B', code: 'MW' },
    Transport: { color: '#0062AA', code: 'TR' },
    'Jajan/Hobi': { color: '#7B4FA8', code: 'JH' },
    Utilitas: { color: '#00969F', code: 'UT' },
    'Kos (Tabungan)': { color: '#5C6B7A', code: 'KS' },
    Cicilan: { color: '#8A5A00', code: 'CC' },
    Lainnya: { color: '#5C6B7A', code: 'LN' },
};

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Warna & kode dua huruf untuk kategori; kategori buatan pengguna mendapat warna tetap dari namanya. */
export function lineFor(category: string): Line {
    if (KNOWN[category]) return KNOWN[category];
    const words = category.replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/);
    const code = (words.length > 1 ? words[0][0] + words[1][0] : category.slice(0, 2)).toUpperCase();
    return { color: PALETTE[hash(category) % PALETTE.length], code };
}
