import { useEffect, useMemo, useState } from 'react';
import type { Produk, Transaksi } from '@/types';
import { muatProduk, muatTransaksi, simpanProduk, simpanTransaksi } from '@/lib/data';
import Sidebar, { type Halaman } from '@/components/Sidebar';
import HalamanKasir from '@/pages/HalamanKasir';
import HalamanProduk from '@/pages/HalamanProduk';
import HalamanRiwayat from '@/pages/HalamanRiwayat';

export default function App() {
  const [halaman, setHalaman] = useState<Halaman>('kasir');
  const [produk, setProduk] = useState<Produk[]>(() => muatProduk());
  const [transaksi, setTransaksi] = useState<Transaksi[]>(() => muatTransaksi());

  useEffect(() => {
    simpanProduk(produk);
  }, [produk]);

  useEffect(() => {
    simpanTransaksi(transaksi);
  }, [transaksi]);

  const jumlahHariIni = useMemo(() => {
    const awal = new Date();
    awal.setHours(0, 0, 0, 0);
    return transaksi.filter((t) => new Date(t.waktu) >= awal).length;
  }, [transaksi]);

  function handleSelesai(t: Transaksi) {
    setTransaksi((prev) => [t, ...prev]);
  }

  function handleTambahProduk(data: Omit<Produk, 'id'>) {
    setProduk((prev) => [...prev, { ...data, id: `p-${Date.now()}` }]);
  }

  function handleEditProduk(id: string, data: Omit<Produk, 'id'>) {
    setProduk((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
  }

  function handleHapusProduk(id: string) {
    setProduk((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar halaman={halaman} onPilih={setHalaman} jumlahTransaksiHariIni={jumlahHariIni} />
      <main className="min-w-0 flex-1 overflow-y-auto p-6 lg:p-8">
        {halaman === 'kasir' && (
          <HalamanKasir produk={produk} transaksi={transaksi} onSelesai={handleSelesai} />
        )}
        {halaman === 'produk' && (
          <HalamanProduk produk={produk} onTambah={handleTambahProduk} onEdit={handleEditProduk} onHapus={handleHapusProduk} />
        )}
        {halaman === 'riwayat' && <HalamanRiwayat transaksi={transaksi} />}
      </main>
    </div>
  );
}
