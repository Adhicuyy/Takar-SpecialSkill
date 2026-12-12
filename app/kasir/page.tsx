import { redirect } from "next/navigation";
import type { Produk } from "@/components/ui/FormMenu";
import { Header } from "@/components/ui/Header";
import { createClient } from "@/lib/supabase/server";
import { KasirClient } from "./KasirClient";

export const dynamic = "force-dynamic";

export default async function KasirPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/masuk");
  }

  const [{ data: daftarProduk }, { data: transaksiTerakhir }] =
    await Promise.all([
      supabase
        .from("products")
        .select("id, nama, kategori, harga, hpp, stok, ilustrasi, dibuat_pada")
        .eq("user_id", user.id)
        .order("dibuat_pada", { ascending: true }),
      supabase
        .from("transactions")
        .select("nomor")
        .eq("user_id", user.id)
        .order("nomor", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  const menuAwal = (daftarProduk ?? []) as Produk[];
  const nomorAwal = (transaksiTerakhir?.nomor ?? 0) + 1;

  return (
    <>
      <Header email={user.email ?? ""} />
      <KasirClient menuAwal={menuAwal} nomorAwal={nomorAwal} />
    </>
  );
}
