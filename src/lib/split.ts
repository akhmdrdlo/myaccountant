/** Bagi rata dalam rupiah bulat. Sisa pembulatan ditanggung pembayar (index 0), jadi jumlahnya selalu = total. */
export function splitEqual(total: number, people: number): number[] {
    if (people < 1 || total <= 0) return [];
    const each = Math.floor(total / people);
    return [total - each * (people - 1), ...Array(people - 1).fill(each)];
}
