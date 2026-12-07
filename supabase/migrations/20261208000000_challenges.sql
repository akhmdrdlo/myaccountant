-- Rplanner: tantangan hemat. Progres dihitung dari transaksi di aplikasi; tabel ini hanya menyimpan aturannya.
create table if not exists public.savings_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  kind text not null check (kind in ('no_category', 'max_daily')),
  category text,                                   -- untuk no_category
  limit_amount bigint check (limit_amount > 0),    -- untuk max_daily (rupiah)
  days smallint not null check (days between 1 and 90),
  start_date date not null default current_date,
  created_at timestamptz not null default now(),
  check ((kind = 'no_category' and category is not null) or (kind = 'max_daily' and limit_amount is not null))
);

create index if not exists savings_challenges_user_idx on public.savings_challenges (user_id);
alter table public.savings_challenges enable row level security;
alter table public.savings_challenges force row level security;
revoke all on public.savings_challenges from anon;

drop policy if exists "challenges: pemilik kelola" on public.savings_challenges;
create policy "challenges: pemilik kelola" on public.savings_challenges
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
