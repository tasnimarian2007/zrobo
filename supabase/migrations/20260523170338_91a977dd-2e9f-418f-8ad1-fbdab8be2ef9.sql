
-- User progress: which lessons each user has completed
create table public.user_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

alter table public.user_progress enable row level security;

create policy "Users read own progress" on public.user_progress
  for select using (auth.uid() = user_id);
create policy "Users insert own progress" on public.user_progress
  for insert with check (auth.uid() = user_id);
create policy "Users delete own progress" on public.user_progress
  for delete using (auth.uid() = user_id);

-- User stats: gems, streak, current chapter
create table public.user_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  gems int not null default 0,
  streak int not null default 0,
  current_chapter int not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.user_stats enable row level security;

create policy "Users read own stats" on public.user_stats
  for select using (auth.uid() = user_id);
create policy "Users insert own stats" on public.user_stats
  for insert with check (auth.uid() = user_id);
create policy "Users update own stats" on public.user_stats
  for update using (auth.uid() = user_id);

-- Auto-create stats row on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_stats (user_id, gems, streak, current_chapter)
  values (new.id, 0, 0, 1)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
