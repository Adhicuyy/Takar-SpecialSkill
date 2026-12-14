-- Migrasi Camp 3: validasi constraint check agar angka uang/stok tidak minus
-- dan jumlah item transaksi selalu lebih dari 0.
-- Sumber: PRD.md bagian C3.5 dan skill cek-keamanan poin 5.

alter table public.products
  add constraint products_harga_non_negatif check (harga >= 0),
  add constraint products_stok_non_negatif check (stok >= 0),
  add constraint products_hpp_non_negatif check (hpp is null or hpp >= 0);

alter table public.transactions
  add constraint transactions_total_non_negatif check (total >= 0),
  add constraint transactions_total_hpp_non_negatif check (total_hpp >= 0),
  add constraint transactions_uang_diterima_non_negatif check (uang_diterima >= 0);

alter table public.transaction_items
  add constraint transaction_items_harga_non_negatif check (harga >= 0),
  add constraint transaction_items_hpp_non_negatif check (hpp >= 0),
  add constraint transaction_items_jumlah_positif check (jumlah > 0);
