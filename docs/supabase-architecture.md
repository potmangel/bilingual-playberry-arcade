# Playberry – planned Supabase architecture

The prototype stores created games on the device and shares them through self-contained links
(`/play/wheel?d=...`, `/play/quiz?d=...`). To move to accounts:

1. Enable Lovable Cloud; teachers sign in (email or Google). Children never need an account and no
   personal data about children is collected.
2. Add a `games` table and implement `GameRepository` (src/lib/game-repository.ts) on top of it.
3. Share links become `/g/<id>` for games with `is_public = true`.

```sql
create table public.games (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('wheel','quiz')),
  title text not null,
  data jsonb not null,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.games to anon;
grant select, insert, update, delete on public.games to authenticated;
grant all on public.games to service_role;
alter table public.games enable row level security;
create policy "public games readable" on public.games for select using (is_public or owner_id = auth.uid());
create policy "owner inserts" on public.games for insert to authenticated with check (owner_id = auth.uid());
create policy "owner updates" on public.games for update to authenticated using (owner_id = auth.uid());
create policy "owner deletes" on public.games for delete to authenticated using (owner_id = auth.uid());
```

Out of scope: paid subscriptions, real-money rewards. Rewards are virtual stickers only.
