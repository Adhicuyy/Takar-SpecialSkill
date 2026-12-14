import { redirect } from "next/navigation";
import { FormProdukHpp } from "@/components/ui/FormProdukHpp";
import { Header } from "@/components/ui/Header";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function TambahProdukPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/masuk");
  }

  const { data: daftarKategoriRow } = await supabase
    .from("products")
    .select("kategori")
    .eq("user_id", user.id)
    .order("dibuat_pada", { ascending: true });

  const kategoriTersedia = Array.from(
    new Set((daftarKategoriRow ?? []).map((item) => item.kategori))
  );

  return (
    <>
      <Header email={user.email ?? ""} />
      <FormProdukHpp mode="tambah" kategoriTersedia={kategoriTersedia} />
    </>
  );
}
