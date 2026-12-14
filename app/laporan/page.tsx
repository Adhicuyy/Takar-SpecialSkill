import { redirect } from "next/navigation";
import { Header } from "@/components/ui/Header";
import { createClient } from "@/lib/supabase/server";
import {
  LaporanClient,
  type ItemTransaksiLaporan,
  type TransaksiLaporan,
} from "./LaporanClient";
import { awalRentangWibMs, waktuSekarangServerMs } from "./waktu-wib";

export const dynamic = "force-dynamic";

export default async function LaporanPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/masuk");
  }

  const sekarangMs = waktuSekarangServerMs();
  const batas30HariIso = new Date(awalRentangWibMs(30, sekarangMs)).toISOString();

  const { data: dataTransaksi } = await supabase
    .from("transactions")
    .select("id, nomor, jenis, nama_pembeli, total, total_hpp, dibuat_pada")
    .eq("user_id", user.id)
    .gte("dibuat_pada", batas30HariIso)
    .order("dibuat_pada", { ascending: false });

  const daftarTransaksi = (dataTransaksi ?? []) as TransaksiLaporan[];
  const daftarIdTransaksi = daftarTransaksi.map((tx) => tx.id);

  let daftarItem: ItemTransaksiLaporan[] = [];
  if (daftarIdTransaksi.length > 0) {
    const { data: dataItem } = await supabase
      .from("transaction_items")
      .select("transaction_id, nama, harga, hpp, jumlah")
      .eq("user_id", user.id)
      .in("transaction_id", daftarIdTransaksi);

    daftarItem = (dataItem ?? []) as ItemTransaksiLaporan[];
  }

  return (
    <>
      <Header email={user.email ?? ""} />
      <LaporanClient
        transaksi={daftarTransaksi}
        items={daftarItem}
        referensiSekarangMs={sekarangMs}
      />
    </>
  );
}
