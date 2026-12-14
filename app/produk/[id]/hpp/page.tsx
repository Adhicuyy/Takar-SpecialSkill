import { notFound, redirect } from "next/navigation";
import { FormProdukHpp } from "@/components/ui/FormProdukHpp";
import { Header } from "@/components/ui/Header";
import type { Resep } from "@/lib/hitung";
import { jenisMenuAman, type Produk } from "@/lib/produk";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HitungHppPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/masuk");
  }

  const [{ data, error }, { data: daftarKategoriRow }] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, nama, kategori, harga, hpp, stok, ilustrasi, dibuat_pada, resep"
      )
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("products")
      .select("kategori")
      .eq("user_id", user.id)
      .order("dibuat_pada", { ascending: true }),
  ]);

  if (error || !data) {
    notFound();
  }

  const kategoriTersedia = Array.from(
    new Set((daftarKategoriRow ?? []).map((item) => item.kategori))
  );

  const menu: Produk = {
    id: data.id,
    nama: data.nama,
    kategori: data.kategori,
    harga: data.harga,
    hpp: data.hpp,
    stok: data.stok,
    ilustrasi: jenisMenuAman(data.ilustrasi),
    dibuat_pada: data.dibuat_pada,
    resep: (data.resep as Resep | null) ?? null,
  };

  return (
    <>
      <Header email={user.email ?? ""} />
      <FormProdukHpp
        mode="ubah"
        menu={menu}
        kategoriTersedia={kategoriTersedia}
      />
    </>
  );
}
