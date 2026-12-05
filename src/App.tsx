import { useEffect, useState } from 'react';
import type { Produk, Transaksi } from '@/types';
import {
  muatProduk,
  muatTransaksi,
  tambahProduk,
  editProduk,
  hapusProduk,
  tambahTransaksi,
  subscribeProduk,
  subscribeTransaksi,
} from '@/lib/data';
import Sidebar, { type Halaman } from '@/components/Sidebar';
import HalamanKasir from '@/pages/HalamanKasir';
import HalamanProduk from '@/pages/HalamanProduk';
import HalamanRiwayat from '@/pages/HalamanRiwayat';

export default function App() {
  const [halaman, setHalaman] = useState<Halaman>('kasir');
  const [produk, setProduk] = useState<Produk[]>([]);
  const [transaksi, setTransaksi] = useState<Transaksi[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [produkData, transaksiData] = await Promise.all([muatProduk(), muatTransaksi()]);
      setProduk(produkData);
      setTransaksi(transaksiData);
      setLoading(false);
    }
    loadData();

    const unsubProduk = subscribeProduk(setProduk);
    const unsubTransaksi = subscribeTransaksi(setTransaksi);

    return () => {
      unsubProduk();
      unsubTransaksi();
    };
  }, []);

  const jumlahHariIni = transaksi.filter((t) => {
    const awal = new Date();
    awal.setHours(0, 0, 0, 0);
    return new Date(t.waktu) >= awal;
  }).length;

  async function handleSelesai(t: Transaksi) {
    const result = await tambahTransaksi(t);
    if (result) {
      setTransaksi((prev) => [result, ...prev]);
    }
  }

  async function handleTambahProduk(data: Omit<Produk, 'id'>) {
    const result = await tambahProduk(data);
    if (result) {
      setProduk((prev) => [...prev, result]);
    }
  }

  async function handleEditProduk(id: string, data: Omit<Produk, 'id'>) {
    const result = await editProduk(id, data);
    if (result) {
      setProduk((prev) => prev.map((p) => (p.id === id ? result : p)));
    }
  }

  async function handleHapusProduk(id: string) {
    const success = await hapusProduk(id);
    if (success) {
      setProduk((prev) => prev.filter((p) => p.id !== id));
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4 text-slate-600">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
          <p className="text-lg font-medium">Memuat data dari Supabase...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar halaman={halaman} onPilih={setHalaman} jumlahTransaksiHariIni={jumlahHariIni} />
      <main className="min-w-0 flex-1 overflow-y-auto p-6 lg:p-8">
        {halaman === 'kasir' && (
          <HalamanKasir produk={produk} transaksi={transaksi} onSelesai={handleSelesai} />
        )}
        {halaman === 'produk' && (
          <HalamanProduk
            produk={produk}
            onTambah={handleTambahProduk}
            onEdit={handleEditProduk}
            onHapus={handleHapusProduk}
          />
        )}
        {halaman === 'riwayat' && <HalamanRiwayat transaksi={transaksi} />}
      </main>
    </div>
  );
}