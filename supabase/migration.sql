-- ============================================================
-- Trading Journey — Supabase Migration
-- Copy-paste seluruh isi file ini ke Supabase SQL Editor
-- lalu klik "Run" untuk membuat semua tabel, RLS, dan trigger.
-- ============================================================

-- 1. PROFILES TABLE
-- Menyimpan data profil user (terhubung ke auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- 2. TRIGGER: Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. TRADES TABLE
-- Menyimpan semua data transaksi trading
create table if not exists public.trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pair text not null,
  type text not null check (type in ('Buy', 'Sell')),
  lot numeric not null,
  entry_price numeric not null,
  exit_price numeric not null,
  pnl numeric not null,
  lot_mode text not null default 'standard' check (lot_mode in ('standard', 'cents')),
  notes text default '',
  trade_date timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_trades_user_id on public.trades(user_id);
create index if not exists idx_trades_trade_date on public.trades(trade_date);

alter table public.trades enable row level security;

create policy "Users can view own trades"
  on public.trades for select
  using (auth.uid() = user_id);

create policy "Users can insert own trades"
  on public.trades for insert
  with check (auth.uid() = user_id);

create policy "Users can update own trades"
  on public.trades for update
  using (auth.uid() = user_id);

create policy "Users can delete own trades"
  on public.trades for delete
  using (auth.uid() = user_id);

-- 4. EQUITY ADJUSTMENTS TABLE
-- Menyimpan riwayat deposit dan withdrawal
create table if not exists public.equity_adjustments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('deposit', 'withdrawal')),
  amount numeric not null,
  currency text not null default 'USD' check (currency in ('USD', 'USC', 'IDR')),
  created_at timestamptz not null default now()
);

create index if not exists idx_equity_user_id on public.equity_adjustments(user_id);

alter table public.equity_adjustments enable row level security;

create policy "Users can view own equity adjustments"
  on public.equity_adjustments for select
  using (auth.uid() = user_id);

create policy "Users can insert own equity adjustments"
  on public.equity_adjustments for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own equity adjustments"
  on public.equity_adjustments for delete
  using (auth.uid() = user_id);
