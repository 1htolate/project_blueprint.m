create table members (
  id serial primary key,
  seat int not null unique check (seat between 1 and 150),
  codename text not null,
  pw text not null
);
create unique index on members (lower(codename));
create table invites (hash text primary key, creator int not null references members, used boolean not null default false);
create table ideas (id serial primary key, owner int not null references members, title text not null, body text not null);
create table contributions (
  id serial primary key,
  idea int not null references ideas,
  member int not null references members,
  kind text not null,
  note text not null,
  points int not null check (points between 1 and 100),
  confirmed boolean not null default false
);
