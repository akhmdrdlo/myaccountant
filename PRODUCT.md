# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Keluarga dan masyarakat umum Indonesia dari berbagai usia, termasuk yang tidak terbiasa dengan aplikasi keuangan. Mereka mencatat pemasukan dan pengeluaran harian dari HP (sering Android kelas menengah ke bawah, satu tangan), memegang beberapa rekening bank, e-wallet, dan kadang paylater sekaligus, dan ingin tahu "uangku cukup sampai gajian atau tidak".

## Product Purpose
Pencatat keuangan pribadi berbentuk PWA: pemasukan, pengeluaran, transfer, budget per kategori, langganan, cicilan, utang-piutang, wishlist, investasi, dan kekayaan bersih. Berhasil bila pengguna tetap mencatat setiap hari tanpa merasa repot dan tahu berapa yang aman dibelanjakan hari ini.

## Positioning
Mencatat nyaris tanpa mengetik: transaksi masuk otomatis dari notifikasi bank/e-wallet (draft yang dikonfirmasi), dari kalimat chat ke AI ("makan bakso 25rb pakai gopay"), dari foto struk, dan dari layar kunci tanpa membuka kunci. AI (Claude Haiku) juga menjawab pertanyaan keuangan berdasarkan ringkasan data dan memori milik pengguna.

## Operating Context
- Dibuka berkali-kali sehari untuk mencatat cepat; sesekali untuk mengecek jatah, tagihan, dan laporan bulanan.
- Periode anggaran mengikuti tanggal gajian, bukan bulan kalender.
- Notifikasi push: pengingat tagihan, peringatan budget, rekap malam, ringkasan mingguan.
- Data di Supabase (RLS per pengguna); bisa offline, transaksi tertunda dikirim saat online.

## Capabilities and Constraints
- Uang selalu integer Rupiah; saldo dihitung, tidak disimpan; transfer = dua entri; transfer, utang-piutang, dan investasi netral (bukan pemasukan/pengeluaran).
- Fitur AI hanya tampil bila `VITE_AI_ENABLED=true`. Fitur yang belum berfungsi disembunyikan.
- Mendukung tombol Back Android, mode gelap, kunci sidik jari (WebAuthn), PWA shortcut dan share target.
- Teks informasi minimal 12px, target sentuh minimal 44px, kontras ≥ 4.5:1 terang & gelap.

## Brand Commitments
- Nama: Rplanner. Logo: dua lembar "buku" miring (`public/banklogo.png`).
- Bahasa Indonesia santai-sopan, sapaan "kamu"; format uang `Rp1.250.000`.
- Identitas visual lama (BRANDKIT) **boleh diganti total** atas keputusan pemilik (Desember 2026). Hijau = uang masuk, merah = uang keluar tetap sebagai makna, bukan dekorasi.
- Tidak meniru identitas bank tertentu; logo bank resmi hanya untuk menandai dompet milik pengguna.

## Evidence on Hand
- Logo bank/e-wallet/layanan resmi di `public/logos` (sumber Wikimedia Commons).
- Tidak ada testimoni, angka pengguna, atau klaim keamanan bersertifikat; jangan dikarang.

## Product Principles
1. Mencatat harus lebih cepat daripada lupa: satu ketukan dari mana pun.
2. Angka dulu: saldo dan jatah terbaca dalam dua detik oleh siapa pun, termasuk orang tua.
3. Tenang, jujur, tidak menghakimi; peringatan bertingkat, bukan alarm.
4. Otomatis tapi tetap dikendalikan pengguna: AI dan catat otomatis selalu menawarkan, pengguna yang memutuskan.

## Accessibility & Inclusion
Pengguna lintas usia: ukuran teks lega, label jelas tanpa jargon, ikon selalu disertai teks, warna tidak menjadi satu-satunya penanda (tanda +/− selalu ada), hormati prefers-reduced-motion.
