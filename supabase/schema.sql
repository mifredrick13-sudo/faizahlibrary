-- FAIZAH Digital Library: initial database foundation
-- Review and run in a new Supabase project's SQL Editor.
-- Do not store payment card details in this database.

create extension if not exists pgcrypto;

create type public.app_role as enum ('student', 'teacher', 'librarian', 'admin');
create type public.education_level as enum ('Nursery', 'Primary', 'Secondary', 'College', 'University', 'Teacher Education');
create type public.resource_status as enum ('draft', 'pending_review', 'published', 'archived');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role public.app_role not null default 'student',
  created_at timestamptz not null default now()
);

create table public.education_levels (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  sort_order integer not null default 0
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  education_level_id uuid not null references public.education_levels(id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  unique (education_level_id, name)
);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  unique(name)
);

create table public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text,
  description text,
  education_level_id uuid references public.education_levels(id),
  class_id uuid references public.classes(id),
  subject_id uuid references public.subjects(id),
  publisher text,
  publication_year integer,
  language text not null default 'English',
  cover_path text,
  file_path text,
  external_url text,
  licence_or_permission text,
  downloadable boolean not null default false,
  status public.resource_status not null default 'draft',
  uploaded_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, book_id)
);

create table public.reading_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  progress_percent numeric(5,2) not null default 0 check (progress_percent between 0 and 100),
  last_page integer,
  updated_at timestamptz not null default now(),
  primary key (user_id, book_id)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  body text,
  status public.resource_status not null default 'draft',
  author_id uuid references public.profiles(id),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  full_name text not null,
  email text not null,
  booking_type text not null,
  requested_at timestamptz,
  message text,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table public.payment_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  provider text not null,
  provider_reference text unique,
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null,
  purpose text,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- Public visitors may read only published books and posts.
alter table public.profiles enable row level security;
alter table public.education_levels enable row level security;
alter table public.classes enable row level security;
alter table public.subjects enable row level security;
alter table public.books enable row level security;
alter table public.favorites enable row level security;
alter table public.reading_progress enable row level security;
alter table public.posts enable row level security;
alter table public.bookings enable row level security;
alter table public.payment_records enable row level security;

create policy "Public can view education levels" on public.education_levels for select using (true);
create policy "Public can view classes" on public.classes for select using (true);
create policy "Public can view subjects" on public.subjects for select using (true);
create policy "Public can view published books" on public.books for select using (status = 'published');
create policy "Public can view published posts" on public.posts for select using (status = 'published');

create policy "Users can view own profile" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users can manage own favorites" on public.favorites for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can manage own progress" on public.reading_progress for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can create bookings" on public.bookings for insert to anon, authenticated with check (user_id is null or user_id = auth.uid());
create policy "Users can view own bookings" on public.bookings for select to authenticated using (user_id = auth.uid());
create policy "Users can view own payment records" on public.payment_records for select to authenticated using (user_id = auth.uid());

-- Important security notes:
-- 1. Do not allow users to set their own role. Assign privileged roles only
--    through a trusted server-side/admin process.
-- 2. Do not expose a Supabase service_role key in frontend code.
-- 3. Add stricter staff/admin policies and secure upload buckets before launch.
-- 4. Payment status must be confirmed by a trusted payment-provider webhook,
--    never by a browser form.
