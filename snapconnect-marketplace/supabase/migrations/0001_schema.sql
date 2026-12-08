-- SnapConnect schema, RLS and storage. Run in Supabase SQL editor or via `supabase db push`.
create extension if not exists "pgcrypto";

create type user_role as enum ('customer','photographer','admin');
create type verification_status as enum ('unverified','pending','verified');
create type profile_status as enum ('pending','approved','rejected','suspended');
create type inquiry_status as enum ('pending_response','withdrawn','closed');
create type photographer_status as enum ('new','contacted','accepted','declined','archived');
create type media_type as enum ('image','video');

-- users (mirrors auth.users)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  role user_role not null default 'customer',
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);

create table public.photographer_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  profile_type text not null default 'photographer' check (profile_type in ('photographer','studio')),
  studio_name text,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  profile_image text,
  cover_image text,
  bio text check (char_length(bio) <= 3000),
  city text,
  address text,
  whatsapp text,
  experience text,
  languages text[] not null default '{}',
  specialties text[] not null default '{}',
  event_types text[] not null default '{}',
  styles text[] not null default '{}',
  service_areas text[] not null default '{}',
  availability_note text,
  starting_price integer check (starting_price >= 0),
  price_unit text,
  instagram text, facebook text, website text,
  public_phone boolean not null default false,
  public_whatsapp boolean not null default true,
  public_address boolean not null default false,
  verification_status verification_status not null default 'unverified',
  profile_status profile_status not null default 'pending',
  featured boolean not null default false,
  view_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.photographer_profiles (city);
create index on public.photographer_profiles (profile_status, featured);
create index on public.photographer_profiles using gin (specialties);
create index on public.photographer_profiles using gin (event_types);

create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  photographer_id uuid not null references public.photographer_profiles(id) on delete cascade,
  title text, description text,
  media_url text not null,
  media_type media_type not null default 'image',
  category text, album_name text,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index on public.portfolio_items (photographer_id, display_order);

create table public.booking_inquiries (
  id uuid primary key default gen_random_uuid(),
  inquiry_code text not null unique default ('SC-' || upper(substr(encode(gen_random_bytes(5),'hex'),1,8))),
  tracking_token text not null unique default encode(gen_random_bytes(24),'hex'),
  customer_user_id uuid references public.users(id) on delete set null,
  photographer_id uuid not null references public.photographer_profiles(id) on delete cascade,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  customer_whatsapp text,
  event_type text not null,
  event_date date not null,
  event_location text not null,
  event_address text,
  event_duration text,
  budget text,
  requirements text check (char_length(requirements) <= 3000),
  preferred_contact_method text not null default 'whatsapp' check (preferred_contact_method in ('email','phone','whatsapp')),
  accepted_disclaimer boolean not null check (accepted_disclaimer),
  inquiry_status inquiry_status not null default 'pending_response',
  photographer_status photographer_status not null default 'new',
  reported boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.booking_inquiries (photographer_id, created_at desc);
create index on public.booking_inquiries (customer_user_id);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.users(id) on delete set null,
  photographer_id uuid references public.photographer_profiles(id) on delete cascade,
  inquiry_id uuid references public.booking_inquiries(id) on delete cascade,
  reason text not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.reviews (  -- optional, not exposed in v1 UI
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.users(id) on delete cascade,
  photographer_id uuid not null references public.photographer_profiles(id) on delete cascade,
  inquiry_id uuid references public.booking_inquiries(id),
  rating smallint not null check (rating between 1 and 5),
  review text,
  created_at timestamptz not null default now()
);

-- helpers
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.users where id = auth.uid() and role = 'admin' and not suspended) $$;

create or replace function public.my_photographer_id() returns uuid
language sql stable security definer set search_path = public as
$$ select id from public.photographer_profiles where user_id = auth.uid() $$;

create or replace function public.touch_updated_at() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;
create trigger trg_pp_updated before update on public.photographer_profiles
  for each row execute function public.touch_updated_at();

-- create public.users row on signup. Role comes from signup metadata but 'admin' is never accepted.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare r user_role := 'customer';
begin
  if new.raw_user_meta_data->>'role' = 'photographer' then r := 'photographer'; end if;
  insert into public.users (id, full_name, email, phone, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email, new.raw_user_meta_data->>'phone', r);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- public directory view: only approved profiles, private contact fields hidden unless the photographer opted in
create view public.photographer_directory as
select p.id, p.slug, p.studio_name, u.full_name, p.profile_type, p.profile_image, p.cover_image, p.bio,
  p.city, p.experience, p.languages, p.specialties, p.event_types, p.styles, p.service_areas,
  p.availability_note, p.starting_price, p.price_unit, p.instagram, p.facebook, p.website,
  case when p.public_phone then u.phone end as phone,
  case when p.public_whatsapp then p.whatsapp end as whatsapp,
  case when p.public_address then p.address end as address,
  p.verification_status, p.featured, p.created_at
from public.photographer_profiles p join public.users u on u.id = p.user_id
where p.profile_status = 'approved' and not u.suspended;
grant select on public.photographer_directory to anon, authenticated;

-- RLS
alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.cities enable row level security;
alter table public.photographer_profiles enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.booking_inquiries enable row level security;
alter table public.reports enable row level security;
alter table public.site_settings enable row level security;
alter table public.reviews enable row level security;

create policy users_self_read on public.users for select using (id = auth.uid() or public.is_admin());
create policy users_self_update on public.users for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.users from authenticated;
grant update (full_name, phone) on public.users to authenticated;
create policy users_admin_update on public.users for update using (public.is_admin());

create policy cat_read on public.categories for select using (true);
create policy cat_admin on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy city_read on public.cities for select using (true);
create policy city_admin on public.cities for all using (public.is_admin()) with check (public.is_admin());
create policy settings_read on public.site_settings for select using (true);
create policy settings_admin on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

-- base table is private; the public reads the directory view
create policy pp_owner_read on public.photographer_profiles for select using (user_id = auth.uid() or public.is_admin());
create policy pp_owner_insert on public.photographer_profiles for insert with check (user_id = auth.uid());
create policy pp_owner_update on public.photographer_profiles for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy pp_owner_delete on public.photographer_profiles for delete using (user_id = auth.uid() or public.is_admin());
create policy pp_admin_update on public.photographer_profiles for update using (public.is_admin());
-- owners may not change moderation fields
revoke update on public.photographer_profiles from authenticated;
grant update (profile_type, studio_name, slug, profile_image, cover_image, bio, city, address, whatsapp, experience,
  languages, specialties, event_types, styles, service_areas, availability_note, starting_price, price_unit,
  instagram, facebook, website, public_phone, public_whatsapp, public_address) on public.photographer_profiles to authenticated;
-- admins moderate through a server route using the service role (verification_status, profile_status, featured)

create policy pi_public_read on public.portfolio_items for select using (
  exists (select 1 from public.photographer_profiles p where p.id = photographer_id and p.profile_status = 'approved')
  or photographer_id = public.my_photographer_id() or public.is_admin());
create policy pi_owner_write on public.portfolio_items for all
  using (photographer_id = public.my_photographer_id()) with check (photographer_id = public.my_photographer_id());

-- inquiries: created only by server code (service role) after validation, rate limiting and spam checks
create policy bi_photographer_read on public.booking_inquiries for select using (
  photographer_id = public.my_photographer_id() or customer_user_id = auth.uid() or public.is_admin());
create policy bi_photographer_update on public.booking_inquiries for update
  using (photographer_id = public.my_photographer_id()) with check (photographer_id = public.my_photographer_id());
revoke update on public.booking_inquiries from authenticated;
grant update (photographer_status) on public.booking_inquiries to authenticated;
-- customer withdrawal and guest token lookups also go through server code

create policy rep_insert on public.reports for insert with check (reporter_id = auth.uid());
create policy rep_admin on public.reports for select using (public.is_admin());
create policy rev_read on public.reviews for select using (true);

-- storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
 ('avatars','avatars',true, 2097152, array['image/jpeg','image/png','image/webp']),
 ('portfolio','portfolio',true, 52428800, array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict (id) do nothing;
-- note: the portfolio bucket cap of 50 MB suits videos; the app also enforces 8 MB for images before upload

create policy storage_public_read on storage.objects for select using (bucket_id in ('avatars','portfolio'));
create policy storage_owner_write on storage.objects for insert to authenticated
  with check (bucket_id in ('avatars','portfolio') and (storage.foldername(name))[1] = auth.uid()::text);
create policy storage_owner_update on storage.objects for update to authenticated
  using (bucket_id in ('avatars','portfolio') and (storage.foldername(name))[1] = auth.uid()::text);
create policy storage_owner_delete on storage.objects for delete to authenticated
  using (bucket_id in ('avatars','portfolio') and (storage.foldername(name))[1] = auth.uid()::text);
