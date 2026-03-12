-- Run this in Supabase SQL Editor

create table rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  game_type text not null default 'destiny_quiz',
  status text not null default 'waiting',
  current_question text,
  created_at timestamp with time zone default now()
);

create table players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms(id) on delete cascade,
  name text not null,
  answer text,
  joined_at timestamp with time zone default now()
);

-- Enable realtime
alter publication supabase_realtime add table rooms;
alter publication supabase_realtime add table players;

-- RLS policies (allow all for now)
alter table rooms enable row level security;
alter table players enable row level security;

create policy "Allow all on rooms" on rooms for all using (true) with check (true);
create policy "Allow all on players" on players for all using (true) with check (true);
