export const EXPENSE_CATEGORIES = [
    'Makan Weekday',
    'Makan Weekend',
    'Transport',
    'Jajan/Hobi',
    'Utilitas',
    'Kos (Tabungan)',
    'Cicilan',
    'Investasi', // netral: uang pindah ke aset, tidak dihitung pengeluaran
    'Transfer / Tarik Tunai',
    'Lainnya',
];

export const INCOME_CATEGORIES = [
    'Gaji',
    'Bonus',
    'Freelance',
    'Transfer / Tarik Tunai',
    'Lainnya',
];

/** Uang pindah tangan karena pinjam-meminjam: bukan pemasukan/pengeluaran sungguhan */
export const DEBT_CATEGORY = 'Utang-piutang';
