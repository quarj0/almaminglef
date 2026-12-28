create table if not exists profiles (
  id text primary key,
  user_id text unique,
  username text not null unique,
  name text not null,
  email text not null default '',
  university text not null default '',
  course text not null default '',
  year text not null default '',
  dob text not null default '',
  age integer not null default 0,
  gender text not null default 'Prefer not to say',
  about text not null default '',
  passions jsonb not null default '[]',
  looking_for text not null default 'Both',
  prompt text not null default '',
  answer text not null default '',
  photo text,
  tone text not null default 'clay',
  verified boolean not null default false,
  onboarded boolean not null default false,
  plus_until timestamptz,
  premium_until timestamptz,
  hosted_month text not null default '',
  hosted_week text not null default '',
  circle_month text not null default '',
  sound boolean not null default false,
  catalog boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists swipes (
  user_id text not null,
  person_id text not null,
  decision text not null check (decision in ('like', 'pass', 'super')),
  at timestamptz not null default now(),
  primary key (user_id, person_id)
);

create table if not exists saves (
  user_id text not null,
  person_id text not null,
  at timestamptz not null default now(),
  primary key (user_id, person_id)
);

create table if not exists blocks (
  user_id text not null,
  person_id text not null,
  at timestamptz not null default now(),
  primary key (user_id, person_id)
);

create table if not exists reports (
  id text primary key,
  user_id text not null,
  person_id text not null,
  reason text not null,
  note text not null default '',
  at timestamptz not null default now()
);

create table if not exists messages (
  id text primary key,
  pair_key text not null,
  from_id text not null,
  to_id text not null,
  body text not null,
  at timestamptz not null default now()
);
create index if not exists messages_pair_idx on messages (pair_key, at);

create table if not exists plans (
  id text primary key,
  host_id text,
  title text not null,
  campus text not null,
  when_label text not null,
  place text not null,
  lit text not null,
  leave_by text not null default '',
  kind text not null,
  spots integer not null,
  detail text not null default '',
  plus_only boolean not null default false,
  catalog boolean not null default false
);

create table if not exists rsvps (
  user_id text not null,
  plan_id text not null,
  primary key (user_id, plan_id)
);

create table if not exists seat_holds (
  plan_id text not null,
  person_id text not null,
  until timestamptz not null,
  primary key (plan_id, person_id)
);

create table if not exists event_marks (
  plan_id text not null,
  from_id text not null,
  to_id text not null,
  primary key (plan_id, from_id, to_id)
);

create table if not exists circles (
  id text primary key,
  title text not null,
  detail text not null,
  host_id text,
  campus text not null default '',
  subject text not null default '',
  catalog boolean not null default false
);

create table if not exists circle_members (
  circle_id text not null,
  person_id text not null,
  primary key (circle_id, person_id)
);

create table if not exists profile_views (
  id text primary key,
  viewer_id text not null,
  person_id text not null,
  at timestamptz not null default now(),
  quiet boolean not null default false
);

create table if not exists day_counters (
  user_id text not null,
  day text not null,
  swipes integer not null default 0,
  rewinds integer not null default 0,
  super_used boolean not null default false,
  boosted boolean not null default false,
  primary key (user_id, day)
);
