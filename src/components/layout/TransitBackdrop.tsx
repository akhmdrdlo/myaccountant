/**
 * Latar aplikasi: gradien lembut + potongan peta jalur (rel berwarna dengan stasiun),
 * sesuai dunia "Papan Petunjuk Stasiun". Murni dekorasi: tetap di belakang dan tidak bisa disentuh.
 */
export const TransitBackdrop = () => (
    <div aria-hidden className="print:hidden fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        {/* Gradien: biru jalur pudar di atas, kanvas di tengah, sentuhan kuning sinyal di pojok bawah */}
        <div className="absolute inset-0 bg-[radial-gradient(120%_60%_at_100%_0%,rgb(var(--rp-royal)/0.22),transparent_60%),radial-gradient(90%_50%_at_0%_100%,rgb(var(--rp-action)/0.16),transparent_60%),linear-gradient(180deg,rgb(var(--rp-mist)),rgb(var(--rp-canvas))_45%)]" />

        {/* Peta jalur: rel tebal bersudut 45°, stasiun bulat; lebar penuh kolom aplikasi */}
        <svg className="absolute left-1/2 top-0 -translate-x-1/2 w-full max-w-md h-full opacity-[0.28] dark:opacity-[0.3]"
            viewBox="0 0 400 900" preserveAspectRatio="xMidYMin slice" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M-20 120 H180 L260 200 V420 L340 500 H430" stroke="#0062AA" strokeWidth="14" />
            <path d="M430 60 H330 L250 140 H120 L60 200 V620 L120 680 H430" stroke="#E07A00" strokeWidth="14" />
            <path d="M-20 760 H140 L220 680 V560 L300 480 H430" stroke="#00969F" strokeWidth="14" />
            <path d="M200 -20 V40 L120 120" stroke="#7B4FA8" strokeWidth="14" />
            <path d="M-20 860 H260 L330 790 V700" stroke="#C2185B" strokeWidth="14" />
            {/* Stasiun */}
            {[[180, 120], [260, 300], [340, 500], [250, 140], [60, 400], [120, 680], [220, 600], [300, 480], [140, 760], [260, 860], [120, 120]].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="11" fill="rgb(var(--rp-surface))" stroke="rgb(var(--rp-ink))" strokeWidth="5" />
            ))}
            {/* Stasiun transit (persilangan) */}
            <rect x="244" y="404" width="32" height="32" rx="9" fill="rgb(var(--rp-surface))" stroke="rgb(var(--rp-ink))" strokeWidth="5" />
        </svg>
    </div>
);
