-- FAIZAH Digital Library: administrator-only book management setup
-- Run this in Supabase SQL Editor AFTER replacing the email placeholder below.
-- This uses the existing public.resources table and public.profiles.role column.
-- Never put a service_role key in the website.

-- 1) Confirm the signed-in user's profile role is protected from self-promotion.
create or replace function public.fdl_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role::text = 'admin'
  );
$$;

revoke all on function public.fdl_is_admin() from public;
grant execute on function public.fdl_is_admin() to authenticated;

create or replace function public.fdl_prevent_self_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() = old.id
     and not public.fdl_is_admin() then
    raise exception 'Profile roles can only be changed by an authorised administrator.';
  end if;
  return new;
end;
$$;

drop trigger if exists fdl_protect_profile_role on public.profiles;
create trigger fdl_protect_profile_role
before update on public.profiles
for each row execute function public.fdl_prevent_self_role_change();

-- 2) Grant admin role to the owner's existing account.
-- Replace the email below with the email used to SIGN IN to FAIZAH.
-- Run this from the Supabase SQL Editor (not from the public website).
update public.profiles p
set role = 'admin'
from auth.users u
where p.id = u.id
  and lower(u.email) = lower('REPLACE_WITH_YOUR_LOGIN_EMAIL');

-- 3) Public visitors can read published book resources; admins manage all book rows.
alter table public.resources enable row level security;
drop policy if exists "FDL public published books" on public.resources;
create policy "FDL public published books"
on public.resources for select
to anon, authenticated
using (resource_type = 'book' and status = 'published');

drop policy if exists "FDL admins manage books" on public.resources;
create policy "FDL admins manage books"
on public.resources for all
to authenticated
using (public.fdl_is_admin())
with check (public.fdl_is_admin());

-- 4) Public read access for the public book bucket; uploads and changes are admin-only.
-- The bucket fdl-books should already exist and be marked Public.
drop policy if exists "FDL public read book files" on storage.objects;
create policy "FDL public read book files"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'fdl-books');

drop policy if exists "FDL admins upload book files" on storage.objects;
create policy "FDL admins upload book files"
on storage.objects for insert
to authenticated
with check (bucket_id = 'fdl-books' and public.fdl_is_admin());

drop policy if exists "FDL admins update book files" on storage.objects;
create policy "FDL admins update book files"
on storage.objects for update
to authenticated
using (bucket_id = 'fdl-books' and public.fdl_is_admin())
with check (bucket_id = 'fdl-books' and public.fdl_is_admin());

drop policy if exists "FDL admins delete book files" on storage.objects;
create policy "FDL admins delete book files"
on storage.objects for delete
to authenticated
using (bucket_id = 'fdl-books' and public.fdl_is_admin());

-- After running, check that the UPDATE above affected exactly one row.
-- If it affected zero rows, create/repair your profile before using the admin panel.
