import type { ReactNode } from 'react';
import { Coffee, Package, History, Store, ChevronRight } from 'lucide-react';
import { tanggalIndo } from '@/lib/format';

export type Halaman = 'kasir' | 'produk' | 'riwayat';

interface SidebarProps {
  halaman: Halaman;
  onPilih: (h: Halaman) => void;
  jumlahTransaksiHariIni: number;
}

const MENU: { id: Halaman; label: string; ikon: typeof Coffee }[] = [
  { id: 'kasir', label: 'Kasir', ikon: Coffee },
  { id: 'produk', label: 'Produk', ikon: Package },
  { id: 'riwayat', label: 'Riwayat Transaksi', ikon: History },
];

export default function Sidebar({ halaman, onPilih, jumlahTransaksiHariIni }: SidebarProps) {
  return (
    <aside className="flex w-64 shrink-0 flex-col bg-slate-900 text-slate-300">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 shadow-lg shadow-brand-500/30">
          <Store size={20} className="text-white" />
        </div>
        <div>
          <p className="text-lg font-bold text-white leading-tight">KasirKu</p>
          <p className="text-xs text-slate-400">Kedai Kopi Nusantara</p>
        </div>
      </div>

      <nav className="mt-4 flex flex-col gap-1 px-3">
        {MENU.map(({ id, label, ikon: Ikon }) => {
          const aktif = halaman === id;
          return (
            <button
              key={id}
              onClick={() => onPilih(id)}
              className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                aktif
                  ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Ikon size={18} />
              <span className="flex-1 text-left">{label}</span>
              {id === 'riwayat' && jumlahTransaksiHariIni > 0 && (
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${aktif ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-300'}`}>
                  {jumlahTransaksiHariIni}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto px-3 pb-6">
        <div className="mx-2 rounded-xl bg-slate-800/70 p-4">
          <p className="text-xs font-medium text-slate-400">Kasir aktif</p>
          <p className="mt-1 text-sm font-semibold text-white">Rina — Shift Pagi</p>
          <p className="mt-2 flex items-center gap-1 text-xs text-brand-300">
            <ChevronRight size={14} /> Demo MVP
          </p>
        </div>
        <p className="mt-4 px-4 text-[11px] text-slate-500">{tanggalIndo(new Date().toISOString())}</p>
      </div>
    </aside>
  );
}

export function JudulHalaman({ ikon, judul, sub, aksi }: { ikon: ReactNode; judul: string; sub: string; aksi?: ReactNode }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-soft">{ikon}</div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{judul}</h1>
          <p className="text-sm text-gray-500">{sub}</p>
        </div>
      </div>
      {aksi}
    </div>
  );
}
