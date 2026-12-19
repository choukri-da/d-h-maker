create or replace function public.is_store_admin()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

grant select on public.admin_users to anon, authenticated;
grant execute on function public.is_store_admin() to anon, authenticated;
