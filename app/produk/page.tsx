import { redirect } from "next/navigation";
import type { Produk } from "@/components/ui/FormMenu";
import { Header } from "@/components/ui/Header";
import { createClient } from "@/lib/supabase/server";
import { ProdukClient } from "./ProdukClient";

export const dynamic = "force-dynamic";

export default async function ProdukPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/masuk");
  }

  const { data } = await supabase
    .from("products")
    .select("id, nama, kategori, harga, hpp, stok, ilustrasi, dibuat_pada")
    .eq("user_id", user.id)
    .order("dibuat_pada", { ascending: true });

  const menuAwal = (data ?? []) as Produk[];

  return (
    <>
      <Header email={user.email ?? ""} />
      <ProdukClient menuAwal={menuAwal} />
    </>
  );
}
