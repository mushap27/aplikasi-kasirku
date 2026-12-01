import { useMemo, useState } from 'react';
import { Package, Search, Plus, Pencil, Trash2 } from 'lucide-react';
import type { Kategori, Produk } from '@/types';
import { formatRupiah } from '@/lib/format';
import Modal from '@/components/Modal';
import IkonProduk from '@/components/IkonProduk';
import { JudulHalaman } from '@/components/Sidebar';

const KATEGORI: Kategori[] = ['Makanan', 'Minuman', 'Camilan'];

const PILIHAN_IKON = [
  { id: 'coffee', label: 'Kopi' },
  { id: 'leaf', label: 'Teh' },
  { id: 'citrus', label: 'Jeruk' },
  { id: 'croissant', label: 'Croissant' },
  { id: 'sandwich', label: 'Roti' },
  { id: 'utensils', label: 'Makanan' },
  { id: 'popcorn', label: 'Gorengan' },
  { id: 'donut', label: 'Donat' },
];

const PILIHAN_WARNA = [
  'bg-amber-100', 'bg-orange-100', 'bg-green-100', 'bg-lime-100',
  'bg-yellow-100', 'bg-red-100', 'bg-rose-100', 'bg-pink-100',
];

interface FormProduk {
  nama: string;
  kategori: Kategori;
  harga: string;
  stok: string;
  ikon: string;
  warna: string;
}

const FORM_KOSONG: FormProduk = {
  nama: '',
  kategori: 'Minuman',
  harga: '',
  stok: '',
  ikon: 'coffee',
  warna: 'bg-amber-100',
};

interface HalamanProdukProps {
  produk: Produk[];
  onTambah: (p: Omit<Produk, 'id'>) => void;
  onEdit: (id: string, p: Omit<Produk, 'id'>) => void;
  onHapus: (id: string) => void;
}

export default function HalamanProduk({ produk, onTambah, onEdit, onHapus }: HalamanProdukProps) {
  const [cari, setCari] = useState('');
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormProduk>(FORM_KOSONG);

  const hasilCari = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return produk.filter((p) => q === '' || p.nama.toLowerCase().includes(q));
  }, [produk, cari]);

  function bukaTambah() {
    setEditId(null);
    setForm(FORM_KOSONG);
    setModal(true);
  }

  function bukaEdit(p: Produk) {
    setEditId(p.id);
    setForm({ nama: p.nama, kategori: p.kategori, harga: String(p.harga), stok: String(p.stok), ikon: p.ikon, warna: p.warna });
    setModal(true);
  }

  function simpan() {
    const harga = Number(form.harga) || 0;
    const stok = Number(form.stok) || 0;
    if (!form.nama.trim() || harga <= 0) return;
    const data = {
      nama: form.nama.trim(),
      kategori: form.kategori,
      harga,
      stok,
      ikon: form.ikon,
      warna: form.warna,
    };
    if (editId) onEdit(editId, data);
    else onTambah(data);
    setModal(false);
  }

  const formValid = form.nama.trim() !== '' && Number(form.harga) > 0;

  return (
    <div className="flex h-full flex-col">
      <JudulHalaman
        ikon={<Package size={24} className="text-brand-500" />}
        judul="Produk"
        sub={`${produk.length} produk terdaftar`}
        aksi={
          <button onClick={bukaTambah} className="btn-primary">
            <Plus size={18} /> Tambah Produk
          </button>
        }
      />

      <div className="mb-4 w-full max-w-md">
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari nama produk..."
            className="input-field pl-10"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-white shadow-soft">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-6 py-4 font-semibold">Produk</th>
              <th className="px-6 py-4 font-semibold">Kategori</th>
              <th className="px-6 py-4 font-semibold">Harga</th>
              <th className="px-6 py-4 font-semibold">Stok</th>
              <th className="px-6 py-4 text-right font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {hasilCari.map((p) => (
              <tr key={p.id} className="transition hover:bg-brand-50/40">
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <IkonProduk ikon={p.ikon} warna={p.warna} size="sm" />
                    <span className="font-semibold text-slate-900">{p.nama}</span>
                  </div>
                </td>
                <td className="px-6 py-3.5">
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-slate-600">{p.kategori}</span>
                </td>
                <td className="px-6 py-3.5 font-semibold text-slate-900">{formatRupiah(p.harga)}</td>
                <td className="px-6 py-3.5">
                  <span className={`font-semibold ${p.stok === 0 ? 'text-red-500' : p.stok < 10 ? 'text-amber-600' : 'text-slate-700'}`}>
                    {p.stok === 0 ? 'Habis' : p.stok}
                  </span>
                </td>
                <td className="px-6 py-3.5">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => bukaEdit(p)}
                      className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-brand-400 hover:text-brand-600"
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      onClick={() => onHapus(p.id)}
                      className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 size={14} /> Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {hasilCari.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-400">Tidak ada produk yang cocok</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Edit Produk' : 'Tambah Produk'} maxWidth="max-w-lg">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Nama Produk</label>
            <input
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              placeholder="cth. Es Kopi Susu Gula Aren"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Kategori</label>
            <select
              value={form.kategori}
              onChange={(e) => setForm({ ...form, kategori: e.target.value as Kategori })}
              className="input-field"
            >
              {KATEGORI.map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Stok</label>
            <input
              type="number"
              value={form.stok}
              onChange={(e) => setForm({ ...form, stok: e.target.value })}
              placeholder="0"
              className="input-field"
            />
          </div>
          <div className="col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Harga (Rupiah)</label>
            <input
              type="number"
              value={form.harga}
              onChange={(e) => setForm({ ...form, harga: e.target.value })}
              placeholder="cth. 18000"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Ikon</label>
            <div className="flex flex-wrap gap-2">
              {PILIHAN_IKON.map((i) => (
                <button
                  key={i.id}
                  onClick={() => setForm({ ...form, ikon: i.id })}
                  title={i.label}
                  className={`rounded-lg border-2 px-2.5 py-1.5 text-xs font-semibold transition ${
                    form.ikon === i.id ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-gray-200 text-slate-500 hover:border-gray-300'
                  }`}
                >
                  {i.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Warna Ikon</label>
            <div className="flex flex-wrap gap-2">
              {PILIHAN_WARNA.map((w) => (
                <button
                  key={w}
                  onClick={() => setForm({ ...form, warna: w })}
                  aria-label="Pilih warna"
                  className={`h-8 w-8 rounded-lg ${w} ${form.warna === w ? 'ring-2 ring-brand-500 ring-offset-2' : 'ring-1 ring-black/10'}`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <IkonProduk ikon={form.ikon} warna={form.warna} size="sm" />
            Pratinjau tampilan produk
          </div>
          <div className="flex gap-3">
            <button onClick={() => setModal(false)} className="btn-secondary">Batal</button>
            <button onClick={simpan} disabled={!formValid} className="btn-primary">Simpan</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
