-- Auth → profile wiring, missing RLS policies, read-only advances, and the ledger balance guard.

-- 1. Profile fields captured at signup (contact + payroll identifiers used for employer matching).
alter table public.profiles
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists phone text,
  add column if not exists payroll_employee_id text;

-- 2. Create the profile row when an auth user is created.
--    Role is fixed to 'employee': user_metadata is user-editable and must never decide authorization.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  first text := nullif(trim(meta->>'first_name'), '');
  last text := nullif(trim(meta->>'last_name'), '');
begin
  insert into public.profiles (id, role, first_name, last_name, full_name, phone, payroll_employee_id)
  values (
    new.id,
    'employee',
    first,
    last,
    nullif(trim(concat_ws(' ', first, last)), ''),
    nullif(meta->>'phone', ''),
    nullif(trim(meta->>'payroll_employee_id'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- 3. RLS policies for tables that had RLS on but no policies.
create policy "users read own profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));
create policy "users update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
-- Users may edit their contact details but never their role or timestamps.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (first_name, last_name, full_name, phone, payroll_employee_id) on public.profiles to authenticated;

create policy "employers read own employer" on public.employers
  for select to authenticated
  using (profile_id = (select auth.uid()));

create policy "employers read own kyc" on public.employer_kyc
  for select to authenticated
  using (employer_id in (select e.id from public.employers e where e.profile_id = (select auth.uid())));

create policy "employees read own advance transitions" on public.advance_request_transitions
  for select to authenticated
  using (advance_request_id in (
    select ar.id from public.advance_requests ar
    join public.employees em on em.id = ar.employee_id
    where em.profile_id = (select auth.uid())
  ));

-- 4. Advances move through the state machine server-side only: employees can read, not write.
drop policy if exists "employees see own advances" on public.advance_requests;
create policy "employees read own advances" on public.advance_requests
  for select to authenticated
  using (employee_id in (select em.id from public.employees em where em.profile_id = (select auth.uid())));

-- 5. Tidy-ups: duplicate shifts policy; deprecated auth.role() on accounts.
drop policy if exists "employers see own shifts" on public.shifts;
drop policy if exists "authenticated users read accounts" on public.accounts;
create policy "authenticated users read accounts" on public.accounts
  for select to authenticated
  using (true);

-- 6. Ledger: every journal entry must balance, checked once at commit (lines are inserted one by one).
create or replace function public.check_journal_entry_balance()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  entry_id uuid := coalesce(new.journal_entry_id, old.journal_entry_id);
begin
  if coalesce((select sum(l.amount_cents) from public.ledger_lines l where l.journal_entry_id = entry_id), 0) <> 0 then
    raise exception 'Journal entry % does not balance', entry_id;
  end if;
  return null;
end;
$$;

drop trigger if exists ledger_lines_balance on public.ledger_lines;
create constraint trigger ledger_lines_balance
  after insert or update or delete on public.ledger_lines
  deferrable initially deferred
  for each row execute function public.check_journal_entry_balance();
