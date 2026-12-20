-- Jalankan sekali di Supabase: SQL Editor -> New query -> tempel -> Run.
-- Tabel dikunci (RLS aktif, tanpa policy): klien hanya bisa lewat dua fungsi di bawah,
-- dan harus mengetahui kode sinkron (panjang >= 24 karakter) untuk membaca/menulis barisnya.

create table if not exists public.progress (
  sync_code  text primary key check (length(sync_code) between 24 and 64),
  data       jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
revoke all on public.progress from anon, authenticated;

create or replace function public.get_progress(p_code text)
returns jsonb
language sql security definer set search_path = public
as $$
  select jsonb_build_object('data', data, 'updated_at', updated_at)
  from progress where sync_code = p_code and length(p_code) >= 24;
$$;

-- Last-write-wins: baris hanya diganti jika p_updated lebih baru. Mengembalikan versi pemenang.
create or replace function public.put_progress(p_code text, p_data jsonb, p_updated timestamptz)
returns jsonb
language plpgsql security definer set search_path = public
as $$
begin
  if length(p_code) < 24 or pg_column_size(p_data) > 200000 then
    raise exception 'kode atau data tidak valid';
  end if;
  insert into progress (sync_code, data, updated_at) values (p_code, p_data, p_updated)
  on conflict (sync_code) do update
    set data = excluded.data, updated_at = excluded.updated_at
    where progress.updated_at < excluded.updated_at;
  return (select jsonb_build_object('data', data, 'updated_at', updated_at) from progress where sync_code = p_code);
end;
$$;

revoke all on function public.get_progress(text), public.put_progress(text, jsonb, timestamptz) from public;
grant execute on function public.get_progress(text), public.put_progress(text, jsonb, timestamptz) to anon, authenticated;
