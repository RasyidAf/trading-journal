-- Run in Supabase SQL Editor if trades table already exists without lot_mode
alter table public.trades
  add column if not exists lot_mode text not null default 'standard'
  check (lot_mode in ('standard', 'cents'));
