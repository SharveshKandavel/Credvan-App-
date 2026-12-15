-- Employee-facing Shifts screens. Applied to the project on 2026-10-11.
-- 1. Employees can read their own employer (company name on shift cards).
-- 2. Shifts get a location and address (shown on cards, details and the "View location" link).
-- 3. Booking is atomic and server-side: book_shift() claims an open Premium Shift unless the
--    employee already has an overlapping booking. The app only sends intent.

create policy "employees read their employer"
  on public.employers for select to authenticated
  using (
    id in (
      select e.employer_id
      from public.employees e
      where e.profile_id = (select auth.uid())
        and e.archived_at is null
    )
  );

alter table public.shifts
  add column if not exists location_name text,
  add column if not exists address text;

-- Returns 'booked', 'unavailable' (taken, archived, not Premium, or another employer's) or 'overlap'.
create or replace function public.book_shift(p_shift_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_employee public.employees;
  v_shift public.shifts;
begin
  select * into v_employee
  from public.employees
  where profile_id = (select auth.uid()) and archived_at is null;
  if not found then
    raise exception 'not_an_employee' using errcode = '42501';
  end if;

  select * into v_shift
  from public.shifts
  where id = p_shift_id
    and employer_id = v_employee.employer_id
    and archived_at is null
  for update;

  if not found or v_shift.status <> 'open' or coalesce(v_shift.is_premium, false) = false then
    return 'unavailable';
  end if;

  if exists (
    select 1
    from public.shifts s
    where s.claimed_by = v_employee.id
      and s.status = 'claimed'
      and s.archived_at is null
      and tstzrange(s.clock_in, s.clock_out) && tstzrange(v_shift.clock_in, v_shift.clock_out)
  ) then
    return 'overlap';
  end if;

  update public.shifts
  set claimed_by = v_employee.id, status = 'claimed', updated_at = now()
  where id = p_shift_id;

  return 'booked';
end;
$$;

revoke execute on function public.book_shift(uuid) from public, anon;
grant execute on function public.book_shift(uuid) to authenticated;
