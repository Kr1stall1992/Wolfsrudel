grant select on table public.evening_payments to anon, authenticated;

drop policy if exists "Public can view evening payment statuses"
  on public.evening_payments;

create policy "Public can view evening payment statuses"
  on public.evening_payments
  for select
  to anon, authenticated
  using (true);
