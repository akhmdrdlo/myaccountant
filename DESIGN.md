---
world: papan-petunjuk-stasiun
replaces: docs/BRANDKIT.md (dunia "buku kas" navy/royal, Desember 2026)
---

# DESIGN — Rplanner: Papan Petunjuk Stasiun

Rplanner dibaca seperti papan informasi KRL / TransJakarta: panel enamel putih, bar kepala tinta, pita warna jalur, angka besar yang terbaca dari jauh. Periode gajian adalah satu jalur kereta; layar selalu menjawab "aku di stasiun mana, berapa lagi ke Gajian". Pemakai: keluarga lintas usia, HP satu tangan (lihat PRODUCT.md).

## Token warna (`src/index.css`, triplet RGB → Tailwind `rp-*`)

| Token | Terang | Gelap | Tugas |
|---|---|---|---|
| `canvas` | `#ECF0F5` | `#090E15` | latar aplikasi |
| `surface` | `#FFFFFF` | `#121A25` | panel |
| `surface-2` | `#E4E9F0` | `#1B2533` | panel sekunder, tombol netral |
| `line` | `#D3DAE3` | `#273446` | garis & batas |
| `rail` | `#0E1B2C` | `#05090F` | bar kepala, panel saldo, FAB AI |
| `royal` | `#0062AA` | `#5CACEC` | jalur biru: tautan, aktif, fokus, rel jalur gajian |
| `sky` | `#0096A0` | `#40C4CC` | data sekunder |
| `mist` | `#DCEBF7` | `#14283E` | sorot lembut, tombol terpilih |
| `action` / `on-action` | `#FFC20E` / `#0E1B2C` | `#FFC72C` / `#0E1B2C` | **kuning sinyal, hanya aksi utama** (tombol Catat, Simpan, titik Hari ini) |
| `in` / `out` / `warn` | `#007D50` / `#C8201C` / `#A86200` | `#3DD68C` / `#FF766A` / `#F2B24C` | uang masuk / keluar / peringatan, selalu disertai tanda +/− |
| `ink` / `ink-2` | `#0E1B2C` / `#48566A` | `#E8EEF6` / `#9DAABB` | teks utama / sekunder |

Teks di atas `action` selalu `text-rp-on-action` (tinta), tidak pernah putih. Panel dan tombol berwarna solid; gradien hanya di latar aplikasi (lihat Latar). Warna dipakai sebagai bidang penuh (panel tinta, pita jalur), bukan aksen yang ditabur.

## Latar (`TransitBackdrop`)

Di belakang semua layar: gradien lembut (sorot `royal` di kanan atas, sentuhan `action` di kiri bawah, `mist` ke `canvas` dari atas) ditambah potongan peta jalur SVG: rel 14px berwarna jalur dengan belokan 45°, stasiun bulat, satu stasiun transit kotak. Opasitas 28–30%, fixed, tidak bisa disentuh, tidak dicetak. Panel di atasnya tetap solid supaya angka tetap terbaca.

## Warna jalur kategori (`src/lib/lines.ts`)

Setiap kategori punya warna jalur tetap + kode dua huruf, ditampilkan sebagai **lencana jalur** (`LineBadge`): kotak sudut 8px, kode putih tebal. Makan Weekday `#E07A00` MK, Makan Weekend `#C2185B` MW, Transport `#0062AA` TR, Jajan/Hobi `#7B4FA8` JH, Utilitas `#00969F` UT, Kos `#5C6B7A` KS, Cicilan `#8A5A00` CC. Kategori buatan pengguna mendapat warna tetap dari namanya. Merah dan hijau tidak pernah jadi warna jalur.

## Tipografi

Overpass (`@fontsource-variable/overpass`), keluarga huruf rambu jalan raya. Satu keluarga untuk semua; angka uang `.rp-num` (tabular). Skala: saldo 32px/700, judul layar 20px/800, judul panel 14–15px/700, isi 14px/500, keterangan 12px. Label tidak pernah huruf kapital berspasi; tidak ada eyebrow.

## Bentuk & ruang

Panel 16px radius, tombol/input 12px, chip pill. Satu tingkat elevasi per elemen: border **atau** `shadow-rp-1`; `shadow-rp-2` untuk panel tinta, sheet, FAB. Spasi kelipatan 4px, padding layar 16px.

## Elemen khas

- **Jalur gajian** (`PeriodLine`): rel horizontal dari gajian lalu ke gajian berikutnya. Bagian yang sudah dilewati `royal` penuh, sisanya `royal/25`; stasiun awal bulat, terminal Gajian kotak tinta, tagihan = stasiun cincin `warn`, Hari ini = titik kuning sinyal. Di bawahnya "Stasiun berikutnya: <tagihan>, <tanggal>, <nominal>". Ketuk untuk membuka Tagihan.
- **Panel saldo**: panel `rail` solid, pemilih dompet (dropdown, muat banyak dompet), saldo putih besar, pita Budget `royal`.
- **Perubahan tetap menyala**: kategori yang kelewat dan tagihan yang dekat menahan warna `out`/`warn` sampai dilihat.
- **Kolom angka tetap**: semua nominal tabular; baris tidak bergeser saat nilai berubah.

## Gerak

150–260ms ease-out: `.rp-enter`, `.rp-stagger`, `.rp-press`, `.rp-pop` (`src/index.css`). Saldo count-up saat berubah. Semua mati di `prefers-reduced-motion`.

## Aturan

- Warna & font hanya lewat token; tanpa hex mentah di komponen baru kecuali warna jalur (`lines.ts`) dan logo institusi.
- Kuning sinyal hanya untuk satu aksi utama per layar.
- Logo bank/e-wallet/layanan resmi hanya untuk menandai milik pengguna (`public/logos`, sumber Wikimedia Commons).
- Teks informasi ≥12px, target sentuh ≥44px, kontras ≥4.5:1 terang & gelap.
