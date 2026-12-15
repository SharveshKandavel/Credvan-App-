-- In-app notifications (Notifications screen). DRAFT — review before applying.
-- Rows are created server-side only (Edge Functions / triggers using the service role);
-- the app can read its own rows and set read_at, nothing else.

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id),
  kind text not null check (
    kind in (
      'transfer_requested',
      'earnings_updated',
      'transfer_completed',
      'upcoming_shift',
      'phone_updated',
      'email_updated'
    )
  ),
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  archived_at timestamptz
);

create index notifications_profile_created_idx
  on public.notifications (profile_id, created_at desc)
  where archived_at is null;

alter table public.notifications enable row level security;

create policy "users read own notifications"
  on public.notifications for select to authenticated
  using (profile_id = (select auth.uid()));

create policy "users mark own notifications read"
  on public.notifications for update to authenticated
  using (profile_id = (select auth.uid()))
  with check (profile_id = (select auth.uid()));

-- Only read_at may be changed from the app.
revoke update on public.notifications from anon, authenticated;
grant update (read_at) on public.notifications to authenticated;
