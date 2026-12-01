import { useMemo, useState } from 'react';
import { History, TrendingUp, Receipt, Coins, CalendarDays, Search, Banknote, QrCode } from 'lucide-react';
import type { Transaksi } from '@/types';
import { formatRupiah, formatTanggalWaktu, formatJam } from '@/lib/format';
import Modal from '@/components/Modal';
import { JudulHalaman } from '@/components/Sidebar';

interface HalamanRiwayatProps {
  transaksi: Transaksi[];
}

function awalHari(offsetHari: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - offsetHari);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function HalamanRiwayat({ transaksi }: HalamanRiwayatProps) {
  const [filter, setFilter] = useState<'hari-ini' | '7-hari' | '30-hari' | 'semua'>('hari-ini');
  const [cari, setCari] = useState('');
  const [detail, setDetail] = useState<Transaksi | null>(null);

  const terfilter = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return transaksi
      .filter((t) => {
        if (filter === 'semua') return true;
        const hari = filter === 'hari-ini' ? 0 : filter === '7-hari' ? 6 : 29;
        const waktu = new Date(t.waktu);
        return waktu >= awalHari(hari);
      })
      .filter((t) => q === '' || t.nomor.toLowerCase().includes(q));
  }, [transaksi, filter, cari]);

  const hariIni = useMemo(() => {
    const awal = awalHari(0);
    return transaksi.filter((t) => new Date(t.waktu) >= awal);
  }, [transaksi]);

  const totalHariIni = hariIni.reduce((s, t) => s + t.total, 0);
  const rataHariIni = hariIni.length > 0 ? Math.round(totalHariIni / hariIni.length) : 0;

  const ringkasan = [
    { label: 'Penjualan Hari Ini', nilai: formatRupiah(totalHariIni), ikon: TrendingUp, warna: 'bg-green-100 text-green-600' },
    { label: 'Jumlah Transaksi', nilai: String(hariIni.length), ikon: Receipt, warna: 'bg-brand-100 text-brand-600' },
    { label: 'Rata-rata Transaksi', nilai: formatRupiah(rataHariIni), ikon: Coins, warna: 'bg-sky-100 text-sky-600' },
  ];

  const FILTER_OPSI: { id: typeof filter; label: string }[] = [
    { id: 'hari-ini', label: 'Hari Ini' },
    { id: '7-hari', label: '7 Hari' },
    { id: '30-hari', label: '30 Hari' },
    { id: 'semua', label: 'Semua' },
  ];

  return (
    <div className="flex h-full flex-col">
      <JudulHalaman
        ikon={<History size={24} className="text-brand-500" />}
        judul="Riwayat Transaksi"
        sub="Pantau performa penjualan kedai"
      />

      <div className="mb-6 grid grid-cols-3 gap-4">
        {ringkasan.map(({ label, nilai, ikon: Ikon, warna }) => (
          <div key={label} className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-soft">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${warna}`}>
              <Ikon size={22} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500">{label}</p>
              <p className="mt-0.5 text-xl font-extrabold text-slate-900">{nilai}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex gap-2">
          {FILTER_OPSI.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                filter === f.id
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/25'
                  : 'bg-white text-slate-600 shadow-soft hover:bg-brand-50'
              }`}
            >
              <CalendarDays size={15} />
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative w-72">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari nomor transaksi..."
            className="input-field pl-10"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-white shadow-soft">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-6 py-4 font-semibold">No. Transaksi</th>
              <th className="px-6 py-4 font-semibold">Waktu</th>
              <th className="px-6 py-4 font-semibold">Jumlah Item</th>
              <th className="px-6 py-4 font-semibold">Total</th>
              <th className="px-6 py-4 font-semibold">Metode</th>
              <th className="px-6 py-4 text-right font-semibold">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {terfilter.map((t) => (
              <tr key={t.id} className="transition hover:bg-brand-50/40">
                <td className="px-6 py-3.5 font-bold text-slate-900">{t.nomor}</td>
                <td className="px-6 py-3.5 text-slate-600">{formatTanggalWaktu(t.waktu)}</td>
                <td className="px-6 py-3.5 text-slate-600">{t.items.reduce((s, i) => s + i.jumlah, 0)} item</td>
                <td className="px-6 py-3.5 font-bold text-brand-600">{formatRupiah(t.total)}</td>
                <td className="px-6 py-3.5">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    t.metode === 'Tunai' ? 'bg-green-100 text-green-700' : 'bg-sky-100 text-sky-700'
                  }`}>
                    {t.metode === 'Tunai' ? <Banknote size={13} /> : <QrCode size={13} />}
                    {t.metode}
                  </span>
                </td>
                <td className="px-6 py-3.5 text-right">
                  <button
                    onClick={() => setDetail(t)}
                    className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-brand-400 hover:text-brand-600"
                  >
                    Lihat
                  </button>
                </td>
              </tr>
            ))}
            {terfilter.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-400">Belum ada transaksi pada periode ini</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={detail !== null} onClose={() => setDetail(null)} title={`Detail ${detail?.nomor ?? ''}`}>
        {detail && (
          <div>
            <div className="mb-4 flex items-center justify-between rounded-xl bg-gray-50 p-4">
              <div>
                <p className="text-xs font-medium text-gray-500">Waktu Transaksi</p>
                <p className="text-sm font-semibold text-slate-900">{formatTanggalWaktu(detail.waktu)} · {formatJam(detail.waktu)} WIB</p>
              </div>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                detail.metode === 'Tunai' ? 'bg-green-100 text-green-700' : 'bg-sky-100 text-sky-700'
              }`}>
                {detail.metode === 'Tunai' ? <Banknote size={13} /> : <QrCode size={13} />}
                {detail.metode}
              </span>
            </div>

            <p className="mb-2 text-sm font-semibold text-slate-700">Item Dibeli</p>
            <ul className="flex flex-col gap-2">
              {detail.items.map((i, idx) => (
                <li key={idx} className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/60 px-4 py-2.5 text-sm">
                  <span className="font-medium text-slate-800">{i.jumlah}x {i.nama}</span>
                  <span className="font-semibold text-slate-900">{formatRupiah(i.harga * i.jumlah)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-1.5 rounded-xl bg-brand-50 p-4 text-sm">
              <p className="flex justify-between text-brand-800"><span>Subtotal</span><span>{formatRupiah(detail.subtotal)}</span></p>
              {detail.diskon > 0 && (
                <p className="flex justify-between text-red-500"><span>Diskon</span><span>-{formatRupiah(detail.diskon)}</span></p>
              )}
              <p className="flex justify-between border-t border-brand-200 pt-2 text-base font-extrabold text-brand-700">
                <span>Total</span><span>{formatRupiah(detail.total)}</span>
              </p>
              <p className="flex justify-between text-brand-800"><span>Dibayar ({detail.metode})</span><span>{formatRupiah(detail.bayar)}</span></p>
              {detail.metode === 'Tunai' && (
                <p className="flex justify-between text-brand-800"><span>Kembalian</span><span>{formatRupiah(detail.kembali)}</span></p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
