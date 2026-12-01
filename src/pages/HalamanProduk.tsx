import { useMemo, useState, type ChangeEvent } from 'react';
import { Package, Search, Plus, Pencil, Trash2, ImagePlus, X } from 'lucide-react';
import type { Kategori, Produk } from '@/types';
import { formatRupiah } from '@/lib/format';
import Modal from '@/components/Modal';
import IkonProduk from '@/components/IkonProduk';
import { JudulHalaman } from '@/components/Sidebar';

const KATEGORI: Kategori[] = ['Makanan', 'Minuman', 'Camilan'];
const FILTER_KATEGORI: ('Semua' | Kategori)[] = ['Semua', ...KATEGORI];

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
  gambar: string;
}

const FORM_KOSONG: FormProduk = {
  nama: '',
  kategori: 'Minuman',
  harga: '',
  stok: '',
  ikon: 'coffee',
  warna: 'bg-amber-100',
  gambar: '',
};

/** Perkecil foto unggahan agar ringan disimpan di localStorage. */
function kompresGambar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File gambar tidak valid'));
      img.onload = () => {
        const maksLebar = 640;
        const skala = img.width > maksLebar ? maksLebar / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * skala);
        canvas.height = Math.round(img.height * skala);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

interface HalamanProdukProps {
  produk: Produk[];
  onTambah: (p: Omit<Produk, 'id'>) => void;
  onEdit: (id: string, p: Omit<Produk, 'id'>) => void;
  onHapus: (id: string) => void;
}

export default function HalamanProduk({ produk, onTambah, onEdit, onHapus }: HalamanProdukProps) {
  const [cari, setCari] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState<'Semua' | Kategori>('Semua');
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormProduk>(FORM_KOSONG);

  const hasilCari = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return produk.filter(
      (p) =>
        (kategoriFilter === 'Semua' || p.kategori === kategoriFilter) &&
        (q === '' || p.nama.toLowerCase().includes(q)),
    );
  }, [produk, cari, kategoriFilter]);

  function bukaTambah() {
    setEditId(null);
    setForm(FORM_KOSONG);
    setModal(true);
  }

  function bukaEdit(p: Produk) {
    setEditId(p.id);
    setForm({
      nama: p.nama,
      kategori: p.kategori,
      harga: String(p.harga),
      stok: String(p.stok),
      ikon: p.ikon,
      warna: p.warna,
      gambar: p.gambar ?? '',
    });
    setModal(true);
  }

  async function handleUploadGambar(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await kompresGambar(file);
      setForm((prev) => ({ ...prev, gambar: dataUrl }));
    } catch {
      // abaikan jika file gagal dibaca
    } finally {
      e.target.value = '';
    }
  }

  function simpan() {
    const harga = Math.max(0, Math.round(Number(form.harga) || 0));
    const stok = Math.max(0, Math.floor(Number(form.stok) || 0));
    if (!form.nama.trim() || harga <= 0) return;
    const data: Omit<Produk, 'id'> = {
      nama: form.nama.trim(),
      kategori: form.kategori,
      harga,
      stok,
      ikon: form.ikon,
      warna: form.warna,
      gambar: form.gambar.trim() || undefined,
    };
    if (editId) onEdit(editId, data);
    else onTambah(data);
    setModal(false);
  }

  const hargaAngka = Number(form.harga);
  const stokAngka = form.stok === '' ? 0 : Number(form.stok);
  const formValid = form.nama.trim() !== '' && hargaAngka > 0 && !Number.isNaN(stokAngka) && stokAngka >= 0;

  return (
    <div className="flex h-full flex-col">
      <JudulHalaman
        ikon={<Package size={24} className="text-brand-500" />}
        judul="Produk"
        sub={`${produk.length} produk terdaftar`}
        aksi={
          <button type="button" onClick={bukaTambah} className="btn-primary">
            <Plus size={18} /> Tambah Produk
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-md flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari nama produk..."
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-2">
          {FILTER_KATEGORI.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKategoriFilter(k)}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                kategoriFilter === k
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/25'
                  : 'bg-white text-slate-600 shadow-soft hover:bg-brand-50'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-white shadow-soft">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 z-10 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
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
              <tr key={p.id} className="group transition hover:bg-brand-50/40">
                <td className="px-6 py-3">
                  <div className="flex items-center gap-3.5">
                    <IkonProduk gambar={p.gambar} nama={p.nama} ikon={p.ikon} warna={p.warna} size="sm" />
                    <span className="font-semibold text-slate-900">{p.nama}</span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-slate-600">{p.kategori}</span>
                </td>
                <td className="px-6 py-3 font-semibold text-slate-900">{formatRupiah(p.harga)}</td>
                <td className="px-6 py-3">
                  <span className={`font-semibold ${p.stok === 0 ? 'text-red-500' : p.stok < 10 ? 'text-amber-600' : 'text-slate-700'}`}>
                    {p.stok === 0 ? 'Habis' : p.stok}
                  </span>
                </td>
                <td className="px-6 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => bukaEdit(p)}
                      className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-brand-400 hover:text-brand-600"
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      type="button"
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
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Foto Produk</label>
            <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-gray-50/70 p-3">
              <IkonProduk gambar={form.gambar} nama={form.nama} ikon={form.ikon} warna={form.warna} size="md" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    value={form.gambar}
                    onChange={(e) => setForm({ ...form, gambar: e.target.value })}
                    placeholder="URL gambar atau upload foto..."
                    className="input-field py-2 text-xs"
                  />
                  {form.gambar && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, gambar: '' })}
                      title="Hapus foto"
                      className="shrink-0 rounded-lg border border-gray-200 bg-white p-2 text-gray-400 transition hover:border-red-200 hover:text-red-500"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100">
                    <ImagePlus size={14} /> Upload Foto
                    <input type="file" accept="image/*" onChange={handleUploadGambar} className="hidden" />
                  </label>
                  <span className="text-[11px] text-gray-400">Jika kosong, ikon cadangan akan tampil</span>
                </div>
              </div>
            </div>
          </div>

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
              min={0}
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
              min={1}
              value={form.harga}
              onChange={(e) => setForm({ ...form, harga: e.target.value })}
              placeholder="cth. 18000"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Ikon Cadangan</label>
            <div className="flex flex-wrap gap-2">
              {PILIHAN_IKON.map((i) => (
                <button
                  key={i.id}
                  type="button"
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
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Warna Latar</label>
            <div className="flex flex-wrap gap-2">
              {PILIHAN_WARNA.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setForm({ ...form, warna: w })}
                  aria-label="Pilih warna"
                  className={`h-8 w-8 rounded-lg ${w} ${form.warna === w ? 'ring-2 ring-brand-500 ring-offset-2' : 'ring-1 ring-black/10'}`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-end gap-3">
          <button type="button" onClick={() => setModal(false)} className="btn-secondary">Batal</button>
          <button type="button" onClick={simpan} disabled={!formValid} className="btn-primary">Simpan</button>
        </div>
      </Modal>
    </div>
  );
}
