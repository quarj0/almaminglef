alter table messages add column if not exists kind text not null default 'text';
alter table messages add column if not exists media text;
alter table messages add column if not exists duration_ms integer;

create table if not exists thread_flags (
  user_id text not null,
  person_id text not null,
  muted boolean not null default false,
  archived boolean not null default false,
  primary key (user_id, person_id)
);
