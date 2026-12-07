// "Catat lewat chat": kalimat seperti "makan bakso 25rb pakai gopay" dijadikan transaksi.
import { aiParse } from './ai';
import type { TransactionInput } from '../types';

const QUESTION = /\?|^(kenapa|berapa|apa|apakah|bagaimana|gimana|kapan|mana|siapa|bisa|tolong jelaskan|jelaskan)\b/i;
const AMOUNT = /\d[\d.,]*\s*(rb|ribu|k|jt|juta)\b|\d{1,3}([.,]\d{3})+|\b\d{4,}\b/i;

/** Tebakan murah sebelum memanggil AI: ada nominal dan bukan pertanyaan. */
export const looksLikeRecord = (text: string) => AMOUNT.test(text) && !QUESTION.test(text.trim());

/** Cocokkan petunjuk dompet dari AI ("gopay", "bca") ke nama dompet pengguna. */
export function matchAccount(hint: string, accounts: string[]): string | undefined {
    const h = hint.trim().toLowerCase();
    if (!h) return undefined;
    return accounts.find(a => a.toLowerCase() === h) ?? accounts.find(a => a.toLowerCase().includes(h) || h.includes(a.toLowerCase()));
}

/** Null = bukan transaksi (lanjut sebagai pertanyaan biasa). */
export async function parseChatRecord(text: string, accounts: string[], categories: string[]): Promise<TransactionInput | null> {
    const p = await aiParse(text);
    if (!p || !Number.isFinite(p.amount) || p.amount <= 0) return null;
    const category = categories.find(c => c.toLowerCase() === p.category.toLowerCase()) ?? p.category ?? 'Lainnya';
    return {
        type: p.type,
        amount: Math.round(p.amount),
        category,
        description: p.merchant || text.slice(0, 80),
        account: matchAccount(p.account_hint, accounts) ?? accounts[0] ?? 'Kantong Utama',
    };
}
