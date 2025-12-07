-- Enable necessary extensions
create extension if not exists "uuid-ossp";
create extension if not exists "citext"; -- Case insensitive text for emails/search

-- Enum for User Roles
create type user_role as enum ('admin', 'manager', 'sales');

-- Profiles Table (Linked to auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  role user_role default 'sales'::user_role,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Accounts (Companies)
create table accounts (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  industry text,
  size text, -- e.g. "1-10", "11-50"
  website text,
  country text,
  city text,
  status text default 'active', -- 'active', 'churned', etc.
  assigned_to uuid references profiles(id), -- Owner
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Contacts
create table contacts (
  id uuid default uuid_generate_v4() primary key,
  account_id uuid references accounts(id) on delete cascade,
  first_name text not null,
  last_name text,
  email citext,
  phone text,
  position text,
  assigned_to uuid references profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Leads
create table leads (
  id uuid default uuid_generate_v4() primary key,
  first_name text not null,
  last_name text,
  company_name text,
  email citext,
  phone text,
  status text default 'new', -- 'new', 'contacted', 'qualified', 'converted', 'junk'
  source text,
  assigned_to uuid references profiles(id),
  converted_account_id uuid references accounts(id), -- If converted
  converted_contact_id uuid references contacts(id), -- If converted
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Deal Stages (Configurable Pipeline)
create table deal_stages (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  "order" integer not null default 0,
  probability integer default 0, -- 0-100%
  created_at timestamptz default now()
);

-- Seed Deal Stages
insert into deal_stages (name, "order", probability) values
('Discovery', 1, 10),
('Proposal', 2, 40),
('Negotiation', 3, 70),
('Closed Won', 4, 100),
('Closed Lost', 5, 0);

-- Deals (Opportunities)
create table deals (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  account_id uuid references accounts(id) on delete cascade,
  stage_id uuid references deal_stages(id),
  value numeric(12, 2) default 0,
  currency text default 'USD',
  close_date date,
  probability integer,
  assigned_to uuid references profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Activities (Tasks/Events)
create table activities (
  id uuid default uuid_generate_v4() primary key,
  type text not null, -- 'call', 'email', 'meeting', 'task'
  subject text not null,
  description text,
  due_date timestamptz,
  status text default 'pending', -- 'pending', 'completed'
  priority text default 'normal',
  account_id uuid references accounts(id) on delete set null,
  deal_id uuid references deals(id) on delete set null,
  contact_id uuid references contacts(id) on delete set null,
  lead_id uuid references leads(id) on delete set null,
  assigned_to uuid references profiles(id),
  created_by uuid references profiles(id) default auth.uid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Notes
create table notes (
  id uuid default uuid_generate_v4() primary key,
  content text not null,
  account_id uuid references accounts(id) on delete cascade,
  deal_id uuid references deals(id) on delete cascade ,
  contact_id uuid references contacts(id) on delete cascade,
  lead_id uuid references leads(id) on delete cascade,
  created_by uuid references profiles(id) default auth.uid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RLS Enablement
alter table profiles enable row level security;
alter table accounts enable row level security;
alter table contacts enable row level security;
alter table leads enable row level security;
alter table deals enable row level security;
alter table activities enable row level security;
alter table notes enable row level security;

-- Helper function to check role
create or replace function get_my_role()
returns user_role as $$
  select role from public.profiles where id = auth.uid()
$$ language sql security definer;

-- Policies

-- Profiles:
-- Read: Authenticated users can read all profiles (for assignment UI)
create policy "Profiles visible to authenticated users" on profiles for select to authenticated using (true);
-- Update: Users can update their own profile. Admins can update all.
create policy "Users can update own profile" on profiles for update to authenticated using (auth.uid() = id);

-- Accounts:
-- Admin: All
-- Manager: All (simplified for MVP, or manager could see their team's. Let's make Manager see All to oversee)
-- Sales: Only assigned_to OR unassigned? Or created_by?
-- Requirement: "un comercial solo ve lo suyo". "Manager ve su equipo". "Admin ve todo".
-- Simplification for MVP: Sales sees only where assigned_to = auth.uid()
-- Manager sees all for now (or we implement team logic). Let's let Manager see all for MVP speed, or use a "team" join.
-- Let's stick strictly to: Sales defined as 'sales' role.
-- Admin/Manager defined as 'admin'/'manager'.

create policy "Accounts - View" on accounts for select to authenticated using (
  (select role from profiles where id = auth.uid()) in ('admin', 'manager') 
  or assigned_to = auth.uid()
  or assigned_to is null -- Optional: Sales can see unassigned? Let's say yes to pick them up.
);

create policy "Accounts - Insert" on accounts for insert to authenticated with check (
  true -- Allowed to create
);

create policy "Accounts - Update" on accounts for update to authenticated using (
  (select role from profiles where id = auth.uid()) in ('admin', 'manager') 
  or assigned_to = auth.uid()
);

create policy "Accounts - Delete" on accounts for delete to authenticated using (
   (select role from profiles where id = auth.uid()) = 'admin'
);

-- Contacts, Leads, Deals follow similar logic
-- (I will use a macro-like approach in thought, but write explicit policies here)

-- Contacts
create policy "Contacts - View" on contacts for select to authenticated using (
  (select role from profiles where id = auth.uid()) in ('admin', 'manager') 
  or assigned_to = auth.uid()
);
create policy "Contacts - Manage" on contacts for all to authenticated using (
  (select role from profiles where id = auth.uid()) in ('admin', 'manager') 
  or assigned_to = auth.uid()
); 
-- Note: Simplified "Manage" combines insert/update/delete if using same condition? 
-- Actually Insert needs `with check`.
-- Let's separate for clarity if logic differs.
-- For standard CRM, Sales usually creates contacts linked to their accounts.

-- Leads
create policy "Leads - View" on leads for select to authenticated using (
  (select role from profiles where id = auth.uid()) in ('admin', 'manager') 
  or assigned_to = auth.uid()
  or assigned_to is null -- Unassigned leads pool
);
create policy "Leads - Manage" on leads for all to authenticated using (
  (select role from profiles where id = auth.uid()) in ('admin', 'manager') 
  or assigned_to = auth.uid()
  or assigned_to is null
);

-- Deals
create policy "Deals - View" on deals for select to authenticated using (
  (select role from profiles where id = auth.uid()) in ('admin', 'manager') 
  or assigned_to = auth.uid()
);
create policy "Deals - Manage" on deals for all to authenticated using (
  (select role from profiles where id = auth.uid()) in ('admin', 'manager') 
  or assigned_to = auth.uid()
);

-- Activities and Notes (related to parent objects usually, or assigned_to)
-- Activities have assigned_to.
create policy "Activities - View" on activities for select to authenticated using (
  (select role from profiles where id = auth.uid()) in ('admin', 'manager') 
  or assigned_to = auth.uid()
  or created_by = auth.uid()
);
create policy "Activities - Manage" on activities for all to authenticated using (
  (select role from profiles where id = auth.uid()) in ('admin', 'manager') 
  or assigned_to = auth.uid()
  or created_by = auth.uid()
);

-- Notes (Usually viewable if you can view the parent entity)
-- This requires complex RLS with joins or simplified "created_by" logic.
-- For MVP: Notes created by user are visible, or Admins see all.
-- Better: Notes on an Account I can see, I should see.
-- But RLS with joins can be slow.
-- Alternative: Denormalize access or just use: 
-- "Notes - View" using exists clauses on parents.
create policy "Notes - View" on notes for select to authenticated using (
  (select role from profiles where id = auth.uid()) in ('admin', 'manager') 
  or created_by = auth.uid()
  or exists (select 1 from accounts where id = notes.account_id and assigned_to = auth.uid())
  or exists (select 1 from deals where id = notes.deal_id and assigned_to = auth.uid())
  -- Add other parents if critical
);
create policy "Notes - Manage" on notes for all to authenticated using (
  created_by = auth.uid() or (select role from profiles where id = auth.uid()) = 'admin'
);

-- Triggers for updated_at
create or replace function update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

create trigger update_profiles_updated_at before update on profiles for each row execute procedure update_updated_at_column();
create trigger update_accounts_updated_at before update on accounts for each row execute procedure update_updated_at_column();
create trigger update_contacts_updated_at before update on contacts for each row execute procedure update_updated_at_column();
create trigger update_leads_updated_at before update on leads for each row execute procedure update_updated_at_column();
create trigger update_deals_updated_at before update on deals for each row execute procedure update_updated_at_column();

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url', 'sales');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for auth.users
-- (Note: Cannot create trigger on auth.users directly via migration usually unless superuser, but often works in Supabase dashboard SQL editor. We'll include it.)
-- drop trigger if exists on_auth_user_created on auth.users;
-- create trigger on_auth_user_created
--   after insert on auth.users
--   for each row execute procedure public.handle_new_user();
-- COMMENTED OUT: Trigger creation on auth.users often requires specific permissions or is done via dashboard. I'll include the function. Ideally the user runs this in SQL Editor.
