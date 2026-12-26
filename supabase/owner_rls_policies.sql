-- ============================================================================
-- Shehzad Auto Tuning Workshop — Owner-Only Supabase RLS Hardening
-- Authorized Owner Gmail: h8426479@gmail.com
-- Run this SQL in Supabase SQL Editor to enforce owner-only access at DB level.
-- ============================================================================

-- Helper function: true ONLY when authenticated JWT email matches owner & is verified
create or replace function public.satw_is_owner()
returns boolean
language sql
stable
security definer
as $$
  select
    auth.uid() is not null
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'h8426479@gmail.com'
    and (
      coalesce((auth.jwt() -> 'user_metadata' ->> 'email_verified')::boolean, false)
      or coalesce(auth.jwt() ->> 'email_confirmed_at', '') <> ''
      or exists (
        select 1
        from public.site_admin_roles r
        where r.user_id = auth.uid() and r.role = 'admin'
      )
    );
$$;

-- Enable RLS across all workshop tables
alter table if exists public.site_content enable row level security;
alter table if exists public.site_bookings enable row level security;
alter table if exists public.site_messages enable row level security;
alter table if exists public.site_admin_roles enable row level security;

-- Drop overly permissive legacy policies if they exist
drop policy if exists "public_read_site_content" on public.site_content;
drop policy if exists "owner_write_site_content" on public.site_content;
drop policy if exists "public_insert_bookings" on public.site_bookings;
drop policy if exists "owner_manage_bookings" on public.site_bookings;
drop policy if exists "public_insert_messages" on public.site_messages;
drop policy if exists "owner_manage_messages" on public.site_messages;
drop policy if exists "owner_read_roles" on public.site_admin_roles;

-- site_content: public can read published website config; ONLY owner can write
create policy "public_read_site_content"
  on public.site_content for select
  to anon, authenticated
  using (true);

create policy "owner_write_site_content"
  on public.site_content for all
  to authenticated
  using (public.satw_is_owner())
  with check (public.satw_is_owner());

-- site_bookings: visitors can submit new booking requests; ONLY owner can read/update/delete
create policy "public_insert_bookings"
  on public.site_bookings for insert
  to anon, authenticated
  with check (
    status = 'new'
    and char_length(coalesce(customer_name, '')) between 2 and 120
    and char_length(coalesce(phone, '')) between 7 and 32
  );

create policy "owner_manage_bookings"
  on public.site_bookings for select
  to authenticated
  using (public.satw_is_owner());

create policy "owner_update_bookings"
  on public.site_bookings for update
  to authenticated
  using (public.satw_is_owner())
  with check (public.satw_is_owner());

create policy "owner_delete_bookings"
  on public.site_bookings for delete
  to authenticated
  using (public.satw_is_owner());

-- site_messages: visitors can submit new inquiries; ONLY owner can read/update/delete
create policy "public_insert_messages"
  on public.site_messages for insert
  to anon, authenticated
  with check (
    status = 'new'
    and char_length(coalesce(customer_name, '')) between 2 and 120
    and char_length(coalesce(message, '')) between 1 and 5000
  );

create policy "owner_manage_messages"
  on public.site_messages for select
  to authenticated
  using (public.satw_is_owner());

create policy "owner_update_messages"
  on public.site_messages for update
  to authenticated
  using (public.satw_is_owner())
  with check (public.satw_is_owner());

create policy "owner_delete_messages"
  on public.site_messages for delete
  to authenticated
  using (public.satw_is_owner());

-- site_admin_roles: ONLY owner can view/manage roles (no public admin registration)
create policy "owner_read_roles"
  on public.site_admin_roles for select
  to authenticated
  using (public.satw_is_owner() or auth.uid() = user_id);

create policy "owner_write_roles"
  on public.site_admin_roles for all
  to authenticated
  using (public.satw_is_owner())
  with check (public.satw_is_owner());

-- Storage bucket workshop-media: public read; ONLY owner can upload/delete
drop policy if exists "public_read_workshop_media" on storage.objects;
drop policy if exists "owner_write_workshop_media" on storage.objects;
drop policy if exists "owner_delete_workshop_media" on storage.objects;

create policy "public_read_workshop_media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'workshop-media');

create policy "owner_write_workshop_media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'workshop-media' and public.satw_is_owner());

create policy "owner_delete_workshop_media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'workshop-media' and public.satw_is_owner());

-- Optional: Grant owner row once h8426479@gmail.com has signed in at least once:
-- insert into public.site_admin_roles (user_id, role)
-- select id, 'admin' from auth.users where lower(email) = 'h8426479@gmail.com'
-- on conflict (user_id) do update set role = 'admin';
