-- Account closure (Settings → My profile → Close my account). Applied 2026-10-11.
-- Nothing is deleted: records the law requires us to keep (identity checks, advances, ledger,
-- payment methods) stay, archived. The app only sends intent; this function decides.
--
-- Closing is refused while money or work is still in flight:
--   open_transfer      a cash-out is pending/approved and hasn't been disbursed
--   unsettled_earnings cash-outs the employer's payroll hasn't settled yet (repayment is owed at payday)
--   upcoming_shift     a booked shift hasn't happened yet

create table public.account_closures (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id),
  reason text not null check (
    reason in (
      'employer_unsupported',
      'bank_unsupported',
      'amount_insufficient',
      'no_longer_use',
      'app_issue',
      'support_issue',
      'other',
      'prefer_not_to_say'
    )
  ),
  closed_at timestamptz not null default now()
);

-- Server-side only: no policies, so the app can neither read nor write this table.
alter table public.account_closures enable row level security;

create or replace function public.close_account(p_reason text default 'prefer_not_to_say')
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_employee_id uuid;
  v_reasons text[] := '{}';
  v_reason text := coalesce(p_reason, 'prefer_not_to_say');
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;

  if v_reason not in (
    'employer_unsupported', 'bank_unsupported', 'amount_insufficient', 'no_longer_use',
    'app_issue', 'support_issue', 'other', 'prefer_not_to_say'
  ) then
    v_reason := 'prefer_not_to_say';
  end if;

  select id into v_employee_id
  from public.employees
  where profile_id = v_uid and archived_at is null;

  if v_employee_id is not null then
    if exists (
      select 1 from public.advance_requests a
      where a.employee_id = v_employee_id and a.status in ('pending', 'approved')
    ) then
      v_reasons := array_append(v_reasons, 'open_transfer');
    end if;

    if exists (
      select 1
      from public.employee_earnings e
      join public.payroll_periods p on p.id = e.payroll_period_id
      where e.employee_id = v_employee_id
        and p.status in ('active', 'processing')
        and p.archived_at is null
        and e.total_drawn_cents > 0
    ) then
      v_reasons := array_append(v_reasons, 'unsettled_earnings');
    end if;

    if exists (
      select 1 from public.shifts s
      where s.claimed_by = v_employee_id
        and s.status = 'claimed'
        and s.archived_at is null
        and s.clock_out > now()
    ) then
      v_reasons := array_append(v_reasons, 'upcoming_shift');
    end if;
  end if;

  if cardinality(v_reasons) > 0 then
    return jsonb_build_object('status', 'blocked', 'reasons', to_jsonb(v_reasons));
  end if;

  insert into public.account_closures (profile_id, reason) values (v_uid, v_reason);

  if v_employee_id is not null then
    update public.payment_methods
    set archived_at = now(), status = 'inactive', updated_at = now()
    where employee_id = v_employee_id and archived_at is null;

    update public.employees
    set archived_at = now(), updated_at = now()
    where id = v_employee_id;
  end if;

  update public.profiles set archived_at = now(), updated_at = now() where id = v_uid;

  -- Lock the login and end every session. A far-future date (not 'infinity') keeps GoTrue happy.
  update auth.users set banned_until = now() + interval '100 years' where id = v_uid;
  delete from auth.sessions where user_id = v_uid;

  return jsonb_build_object('status', 'closed');
end;
$$;

revoke execute on function public.close_account(text) from public, anon;
grant execute on function public.close_account(text) to authenticated;
