-- Migrasi awal Camp 2: tabel products, transactions, transaction_items,
-- hak akses Data API, RLS, dan fungsi simpan_transaksi.
-- Sumber: PRD.md bagian C2.2 dan AGENTS.md.

create table public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nama text not null,
  kategori text not null,
  harga integer not null,
  hpp integer,
  stok integer not null default 0,
  ilustrasi text not null,
  dibuat_pada timestamptz not null default now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nomor integer not null,
  jenis text not null,
  nama_pembeli text,
  total integer not null,
  total_hpp integer not null,
  uang_diterima integer not null,
  dibuat_pada timestamptz not null default now(),
  unique (user_id, nomor)
);

create table public.transaction_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  transaction_id uuid not null references public.transactions(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  nama text not null,
  harga integer not null,
  hpp integer not null,
  jumlah integer not null
);

-- Hak akses Data API hanya untuk role authenticated (tidak ada grant ke anon).
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.transactions to authenticated;
grant select, insert, update, delete on public.transaction_items to authenticated;

-- Aktifkan Row Level Security (RLS) di ketiga tabel.
alter table public.products enable row level security;
alter table public.transactions enable row level security;
alter table public.transaction_items enable row level security;

-- Policy RLS untuk products.
create policy products_select_own
  on public.products for select
  to authenticated
  using (user_id = auth.uid());

create policy products_insert_own
  on public.products for insert
  to authenticated
  with check (user_id = auth.uid());

create policy products_update_own
  on public.products for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy products_delete_own
  on public.products for delete
  to authenticated
  using (user_id = auth.uid());

-- Policy RLS untuk transactions.
create policy transactions_select_own
  on public.transactions for select
  to authenticated
  using (user_id = auth.uid());

create policy transactions_insert_own
  on public.transactions for insert
  to authenticated
  with check (user_id = auth.uid());

create policy transactions_update_own
  on public.transactions for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy transactions_delete_own
  on public.transactions for delete
  to authenticated
  using (user_id = auth.uid());

-- Policy RLS untuk transaction_items.
create policy transaction_items_select_own
  on public.transaction_items for select
  to authenticated
  using (user_id = auth.uid());

create policy transaction_items_insert_own
  on public.transaction_items for insert
  to authenticated
  with check (user_id = auth.uid());

create policy transaction_items_update_own
  on public.transaction_items for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy transaction_items_delete_own
  on public.transaction_items for delete
  to authenticated
  using (user_id = auth.uid());

-- Fungsi atomik untuk menyimpan transaksi, menyalin item, dan mengurangi stok.
create or replace function public.simpan_transaksi(
  p_jenis text,
  p_nama_pembeli text,
  p_uang_diterima integer,
  p_items jsonb
)
returns table (id uuid, nomor integer)
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user_id uuid;
  v_elem jsonb;
  v_item record;
  v_product record;
  v_total integer := 0;
  v_total_hpp integer := 0;
  v_nomor integer;
  v_tx_id uuid;
begin
  -- 1. Validasi sesi, jenis pesanan, dan isi item.
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Belum login.';
  end if;

  if p_jenis not in ('Makan di sini', 'Bawa pulang') then
    raise exception 'Jenis pesanan tidak valid.';
  end if;

  if p_items is null
     or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 then
    raise exception 'Daftar pesanan tidak boleh kosong.';
  end if;

  for v_elem in select value from jsonb_array_elements(p_items) loop
    if coalesce(v_elem->>'product_id', '') = '' then
      raise exception 'ID menu tidak valid.';
    end if;

    if v_elem->'jumlah' is null
       or jsonb_typeof(v_elem->'jumlah') <> 'number'
       or (v_elem->>'jumlah')::numeric <> trunc((v_elem->>'jumlah')::numeric)
       or (v_elem->>'jumlah')::integer <= 0 then
      raise exception 'Jumlah pesanan harus lebih dari 0.';
    end if;
  end loop;

  -- 2-4. Kunci baris menu (for update), cek stok, dan hitung total dari database.
  for v_item in
    select
      (elem->>'product_id')::uuid as product_id,
      sum((elem->>'jumlah')::integer)::integer as jumlah
    from jsonb_array_elements(p_items) as elem
    group by (elem->>'product_id')::uuid
    order by (elem->>'product_id')::uuid
  loop
    select p.nama, p.harga, p.hpp, p.stok
    into v_product
    from public.products p
    where p.id = v_item.product_id
      and p.user_id = v_user_id
    for update;

    if not found then
      raise exception 'Menu tidak ditemukan.';
    end if;

    if v_product.stok < v_item.jumlah then
      raise exception 'Stok % tinggal %.', v_product.nama, v_product.stok;
    end if;

    v_total := v_total + (v_product.harga * v_item.jumlah);
    v_total_hpp := v_total_hpp + (coalesce(v_product.hpp, 0) * v_item.jumlah);
  end loop;

  if p_uang_diterima is null or p_uang_diterima < v_total then
    raise exception 'Uang diterima kurang.';
  end if;

  -- 5. Hitung nomor transaksi berikutnya untuk toko ini.
  select coalesce(max(t.nomor), 0) + 1
  into v_nomor
  from public.transactions t
  where t.user_id = v_user_id;

  -- 6. Simpan header transaksi, salin item, dan kurangi stok menu.
  insert into public.transactions (
    user_id,
    nomor,
    jenis,
    nama_pembeli,
    total,
    total_hpp,
    uang_diterima
  )
  values (
    v_user_id,
    v_nomor,
    p_jenis,
    nullif(btrim(coalesce(p_nama_pembeli, '')), ''),
    v_total,
    v_total_hpp,
    p_uang_diterima
  )
  returning public.transactions.id into v_tx_id;

  for v_item in
    select
      (elem->>'product_id')::uuid as product_id,
      sum((elem->>'jumlah')::integer)::integer as jumlah
    from jsonb_array_elements(p_items) as elem
    group by (elem->>'product_id')::uuid
    order by (elem->>'product_id')::uuid
  loop
    select p.nama, p.harga, p.hpp
    into v_product
    from public.products p
    where p.id = v_item.product_id
      and p.user_id = v_user_id;

    insert into public.transaction_items (
      user_id,
      transaction_id,
      product_id,
      nama,
      harga,
      hpp,
      jumlah
    )
    values (
      v_user_id,
      v_tx_id,
      v_item.product_id,
      v_product.nama,
      v_product.harga,
      coalesce(v_product.hpp, 0),
      v_item.jumlah
    );

    update public.products p
    set stok = p.stok - v_item.jumlah
    where p.id = v_item.product_id
      and p.user_id = v_user_id;
  end loop;

  -- 7. Kembalikan id dan nomor transaksi.
  id := v_tx_id;
  nomor := v_nomor;
  return next;
end;
$$;

revoke all on function public.simpan_transaksi(text, text, integer, jsonb) from public;
grant execute on function public.simpan_transaksi(text, text, integer, jsonb) to authenticated;
