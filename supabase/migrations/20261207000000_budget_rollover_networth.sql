-- Rplanner: budget rollover, snapshot kekayaan bersih bulanan, rekap malam menyala. Aman dijalankan ulang.

-- 1. Sisa budget periode lalu boleh dibawa ke periode ini (per kategori)
alter table public.budgets add column if not exists rollover boolean not null default false;

-- 2. Nilai kekayaan bersih akhir bulan. Disimpan, bukan dihitung ulang, karena harga investasi
--    dan utang bulan lalu tidak bisa direkonstruksi dari transaksi.
create table if not exists public.net_worth_snapshots (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  net_worth bigint not null,
  cash bigint not null,
  invest bigint not null,
  liabilities bigint not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, month)
);

alter table public.net_worth_snapshots enable row level security;
alter table public.net_worth_snapshots force row level security;
revoke all on public.net_worth_snapshots from anon;

drop policy if exists "networth: pemilik kelola" on public.net_worth_snapshots;
create policy "networth: pemilik kelola" on public.net_worth_snapshots
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 3. Rekap malam menyala secara bawaan (bisa dimatikan di Notifikasi)
alter table public.notification_prefs alter column daily_reminder set default true;
update public.notification_prefs set daily_reminder = true where daily_reminder = false;
