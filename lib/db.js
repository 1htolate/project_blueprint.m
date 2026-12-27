import { neon } from '@neondatabase/serverless';

export const dbUrl = process.env.DATABASE_URL || process.env.LOGE_DB_DATABASE_URL;

const schema = [
  `create table if not exists members (id serial primary key, seat int not null unique check (seat between 1 and 70), codename text not null, pw text not null)`,
  `create unique index if not exists members_codename_lower on members (lower(codename))`,
  `create table if not exists invites (hash text primary key, creator int not null references members, used boolean not null default false)`,
  `create table if not exists ideas (id serial primary key, owner int not null references members, title text not null, body text not null)`,
  `create table if not exists contributions (id serial primary key, idea int not null references ideas, member int not null references members, kind text not null, note text not null, points int not null check (points between 1 and 100), confirmed boolean not null default false)`,
  `alter table members add column if not exists last_seen timestamptz`,
  `create table if not exists posts (id serial primary key, member int not null references members, kind text not null, body text not null, created timestamptz not null default now())`,
  `create table if not exists attempts (key text not null, at timestamptz not null default now())`,
  `create table if not exists sessions (token text primary key, member int not null references members on delete cascade, expires timestamptz not null)`,
  `create index if not exists attempts_key_at on attempts (key, at)`,
  `create table if not exists limits (key text primary key, n int not null, reset timestamptz not null)`,
  `alter table members add column if not exists invites_used int not null default 0`,
  `update members m set invites_used = c.n from (select creator, count(*)::int as n from invites group by creator) c where c.creator = m.id and m.invites_used < c.n`,
  `create table if not exists opportunities (
    id serial primary key,
    member int not null references members on delete cascade,
    title text not null,
    body text not null,
    category text not null,
    kind text not null,
    status text not null default 'Offen',
    value_note text not null default '',
    support_note text not null default '',
    created timestamptz not null default now(),
    updated timestamptz not null default now()
  )`,
  `create table if not exists opportunity_interest (
    id serial primary key,
    opportunity int not null references opportunities on delete cascade,
    member int not null references members on delete cascade,
    note text not null default '',
    created timestamptz not null default now(),
    unique (opportunity, member)
  )`,
  `create table if not exists projects (
    id serial primary key,
    idea int unique references ideas on delete set null,
    owner int not null references members,
    title text not null,
    goal text not null,
    status text not null default 'geplant',
    updated timestamptz not null default now()
  )`,
  `create table if not exists project_members (
    project int not null references projects on delete cascade,
    member int not null references members on delete cascade,
    primary key (project, member)
  )`,
  `create table if not exists tasks (
    id serial primary key,
    project int not null references projects on delete cascade,
    title text not null,
    detail text not null default '',
    status text not null default 'offen',
    assignee int,
    due date,
    foreign key (project, assignee) references project_members (project, member) on delete set null
  )`,
  `delete from invites where not used and creator not in (select id from members where lower(codename) = 'obsidian')`,
  `alter table members drop constraint if exists members_seat_check`,
  `alter table members add constraint members_seat_check check (seat between 1 and 70)`,
  `create table if not exists translations (key text primary key, text text not null, created timestamptz not null default now())`,
];

let ready;

export async function sql(strings, ...values) {
  const query = neon(dbUrl);
  ready ??= (async () => {
    for (const statement of schema) {
      await query.query(statement).catch((e) => {
        if (!['23505', '42P07', '42710'].includes(e.code)) throw e;
      });
    }
  })().catch((error) => {
    ready = undefined;
    throw error;
  });
  await ready;
  return query(strings, ...values);
}
