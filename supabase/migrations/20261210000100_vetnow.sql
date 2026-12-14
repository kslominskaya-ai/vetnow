begin;

create table public.clinics (
  id integer primary key,
  name text not null unique check (length(btrim(name)) between 1 and 80)
);
insert into public.clinics (id,name) values (1,'Зоовет'),(2,'Айболит 24'),(3,'Вет Плюс'),(4,'Зоосфера');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner','admin')),
  clinic_id integer references public.clinics(id),
  constraint clinic_for_admin check ((role = 'admin') = (clinic_id is not null))
);

create table public.urgent_requests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id),
  clinic_id integer not null references public.clinics(id),
  pet_name text not null check (char_length(pet_name) between 1 and 40 and pet_name ~ '[^[:space:]]'),
  species text not null check (species in ('cat','dog','other')),
  phone text not null check (phone ~ '^[+]7[0-9]{10}$'),
  symptoms text not null default '' check (char_length(symptoms) <= 500),
  urgency text not null default 'urgent' check (urgency = 'urgent'),
  status text not null default 'pending' check (status in ('pending','confirmed','declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index one_pending_per_clinic on public.urgent_requests(owner_id,clinic_id)
  where status='pending';
create index inbox_by_clinic on public.urgent_requests(clinic_id,created_at desc);
create index history_by_owner on public.urgent_requests(owner_id,created_at desc);

alter table public.clinics enable row level security;
alter table public.profiles enable row level security;
alter table public.urgent_requests enable row level security;
revoke all on public.clinics, public.profiles, public.urgent_requests from public, anon, authenticated;
grant select on public.clinics, public.profiles, public.urgent_requests to authenticated;
grant insert (clinic_id,pet_name,species,phone,symptoms),
      update (pet_name,species,phone,symptoms,status), delete
  on public.urgent_requests to authenticated;

create policy clinic_directory on public.clinics for select to authenticated using (true);
create policy my_profile on public.profiles for select to authenticated
  using (id=(select auth.uid()));

create policy request_read on public.urgent_requests for select to authenticated using (
  exists (select 1 from public.profiles p where p.id=(select auth.uid()) and
    ((p.role='owner' and owner_id=p.id) or
     (p.role='admin' and p.clinic_id=urgent_requests.clinic_id)))
);
create policy owner_create on public.urgent_requests for insert to authenticated with check (
  owner_id=(select auth.uid()) and status='pending' and
  exists (select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='owner')
);
create policy owner_edit on public.urgent_requests for update to authenticated
  using (owner_id=(select auth.uid()) and status='pending' and
    exists (select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='owner'))
  with check (owner_id=(select auth.uid()) and status='pending');
create policy owner_delete on public.urgent_requests for delete to authenticated
  using (owner_id=(select auth.uid()) and
    exists (select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='owner'));
create policy clinic_answer on public.urgent_requests for update to authenticated
  using (status='pending' and exists (select 1 from public.profiles p
    where p.id=(select auth.uid()) and p.role='admin' and p.clinic_id=urgent_requests.clinic_id))
  with check (status in ('confirmed','declined') and exists (select 1 from public.profiles p
    where p.id=(select auth.uid()) and p.role='admin' and p.clinic_id=urgent_requests.clinic_id));

-- RLS limits rows. This guard also separates editable fields within each row.
create function public.guard_request_update() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare actor text;
begin
  select role into actor from public.profiles where id=auth.uid();
  if actor='admin' then
    if row(new.pet_name,new.species,new.phone,new.symptoms)
       is distinct from row(old.pet_name,old.species,old.phone,old.symptoms)
       or new.status not in ('confirmed','declined') then
      raise exception using errcode='42501', message='invalid clinic action';
    end if;
  elsif actor='owner' then
    if new.status is distinct from old.status then
      raise exception using errcode='42501', message='invalid owner action';
    end if;
  else
    raise exception using errcode='42501', message='missing profile';
  end if;
  new.updated_at=now();
  return new;
end;
$$;
revoke execute on function public.guard_request_update() from public,anon,authenticated;
create trigger guard_update before update on public.urgent_requests
for each row execute function public.guard_request_update();

-- Role is never copied from user-editable signup metadata.
create function public.create_owner_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id) values (new.id);
  return new;
end;
$$;
revoke execute on function public.create_owner_profile() from public,anon,authenticated;
create trigger vetnow_new_user after insert on auth.users
for each row execute function public.create_owner_profile();
insert into public.profiles(id) select id from auth.users on conflict (id) do nothing;
commit;
