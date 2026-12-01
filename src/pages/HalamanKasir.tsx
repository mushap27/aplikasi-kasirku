import { useMemo, useState } from 'react';
import { Search, Plus, Minus, Trash2, ShoppingBag, Banknote, QrCode, CreditCard, Printer, RotateCcw, Receipt, Wallet, CheckCircle2 } from 'lucide-react';
import type { ItemPesanan, Kategori, MetodeBayar, Produk, Transaksi } from '@/types';
import { formatRupiah, formatTanggalWaktu, formatJam } from '@/lib/format';
import Modal from '@/components/Modal';
import IkonProduk from '@/components/IkonProduk';
import { JudulHalaman } from '@/components/Sidebar';

const KATEGORI: ('Semua' | Kategori)[] = ['Semua', 'Makanan', 'Minuman', 'Camilan'];

const PILIHAN_METODE: { id: MetodeBayar; label: string; sub: string; ikon: typeof Banknote; labelTombol: string }[] = [
  { id: 'Tunai', label: 'Tunai', sub: 'Uang tunai', ikon: Banknote, labelTombol: 'Selesaikan Transaksi' },
  { id: 'QRIS', label: 'QRIS', sub: 'Scan QR', ikon: QrCode, labelTombol: 'Tandai QRIS Sudah Dibayar' },
  { id: 'Kartu Debit', label: 'Kartu Debit', sub: 'Mesin EDC', ikon: CreditCard, labelTombol: 'Konfirmasi Pembayaran Debit' },
  { id: 'Kartu Kredit', label: 'Kartu Kredit', sub: 'Mesin EDC', ikon: CreditCard, labelTombol: 'Konfirmasi Pembayaran Kredit' },
];

interface KasirProps {
  produk: Produk[];
  transaksi: Transaksi[];
  onSelesai: (t: Transaksi) => void;
}

interface KeranjangItem extends ItemPesanan {
  stok: number;
}

export default function Kasir({ produk, transaksi, onSelesai }: KasirProps) {
  const [cari, setCari] = useState('');
  const [kategori, setKategori] = useState<'Semua' | Kategori>('Semua');
  const [keranjang, setKeranjang] = useState<KeranjangItem[]>([]);
  const [diskonPersen, setDiskonPersen] = useState(0);
  const [modalBayar, setModalBayar] = useState(false);
  const [modalStruk, setModalStruk] = useState(false);
  const [metode, setMetode] = useState<MetodeBayar>('Tunai');
  const [nominalTunai, setNominalTunai] = useState('');
  const [empatDigitKartu, setEmpatDigitKartu] = useState('');
  const [strukTerakhir, setStrukTerakhir] = useState<Transaksi | null>(null);

  const hasilCari = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return produk.filter(
      (p) =>
        (kategori === 'Semua' || p.kategori === kategori) &&
        (q === '' || p.nama.toLowerCase().includes(q)),
    );
  }, [produk, cari, kategori]);

  const subtotal = keranjang.reduce((s, i) => s + i.harga * i.jumlah, 0);
  const diskon = Math.round((subtotal * diskonPersen) / 100);
  const total = subtotal - diskon;
  const jumlahItem = keranjang.reduce((s, i) => s + i.jumlah, 0);
  const kembalian = metode === 'Tunai' ? Math.max(0, (Number(nominalTunai) || 0) - total) : 0;
  const uangCukup = metode !== 'Tunai' || (Number(nominalTunai) || 0) >= total;
  const isKartu = metode === 'Kartu Debit' || metode === 'Kartu Kredit';
  const metodeAktif = PILIHAN_METODE.find((m) => m.id === metode) ?? PILIHAN_METODE[0];

  const nominalCepat = [10000, 20000, 50000, 100000];

  function tambahProduk(p: Produk) {
    setKeranjang((prev) => {
      const ada = prev.find((i) => i.id === p.id);
      if (ada) {
        if (ada.jumlah >= p.stok) return prev;
        return prev.map((i) => (i.id === p.id ? { ...i, jumlah: i.jumlah + 1 } : i));
      }
      if (p.stok < 1) return prev;
      return [...prev, { id: p.id, nama: p.nama, harga: p.harga, jumlah: 1, stok: p.stok }];
    });
  }

  function ubahJumlah(id: string, delta: number) {
    setKeranjang((prev) =>
      prev
        .map((i) => {
          if (i.id !== id) return i;
          const jumlah = Math.min(i.jumlah + delta, i.stok);
          return { ...i, jumlah };
        })
        .filter((i) => i.jumlah > 0),
    );
  }

  function hapusItem(id: string) {
    setKeranjang((prev) => prev.filter((i) => i.id !== id));
  }

  function bukaPembayaran() {
    if (keranjang.length === 0) return;
    setMetode('Tunai');
    setNominalTunai('');
    setEmpatDigitKartu('');
    setModalBayar(true);
  }

  function konfirmasiBayar() {
    if (!uangCukup || keranjang.length === 0) return;
    const digitBersih = empatDigitKartu.replace(/\D/g, '').slice(0, 4);
    const t: Transaksi = {
      id: `t-${Date.now()}`,
      nomor: `TRX-${String(transaksi.length + 1).padStart(4, '0')}`,
      waktu: new Date().toISOString(),
      items: keranjang.map((i) => ({ nama: i.nama, harga: i.harga, jumlah: i.jumlah })),
      subtotal,
      diskon,
      total,
      metode,
      infoKartu: isKartu && digitBersih ? `•••• ${digitBersih}` : undefined,
      bayar: metode === 'Tunai' ? Number(nominalTunai) || 0 : total,
      kembali: kembalian,
    };
    onSelesai(t);
    setStrukTerakhir(t);
    setKeranjang([]);
    setDiskonPersen(0);
    setModalBayar(false);
    setModalStruk(true);
  }

  function transaksiBaru() {
    setModalStruk(false);
    setStrukTerakhir(null);
  }

  return (
    <div className="flex h-full flex-col">
      <JudulHalaman
        ikon={<ShoppingBag size={24} className="text-brand-500" />}
        judul="Kasir"
        sub="Pilih produk lalu proses pembayaran"
      />

      <div className="flex min-h-0 flex-1 gap-5">
        {/* Katalog */}
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="mb-4 flex items-center gap-3">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari produk..."
                className="input-field pl-10"
              />
            </div>
            <div className="flex gap-2">
              {KATEGORI.map((k) => (
                <button
                  key={k}
                  onClick={() => setKategori(k)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    kategori === k
                      ? 'bg-brand-500 text-white shadow-md shadow-brand-500/25'
                      : 'bg-white text-slate-600 shadow-soft hover:bg-brand-50'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto pb-2 pr-1">
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
              {hasilCari.map((p) => {
                const diKeranjang = keranjang.find((i) => i.id === p.id);
                const habis = p.stok < 1;
                return (
                  <button
                    key={p.id}
                    onClick={() => tambahProduk(p)}
                    disabled={habis}
                    className={`group relative flex flex-col items-start overflow-hidden rounded-2xl bg-white p-3.5 text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-card ${
                      habis ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                    }`}
                  >
                    <div className="relative w-full">
                      <IkonProduk gambar={p.gambar} nama={p.nama} ikon={p.ikon} warna={p.warna} size="card" />
                      {diKeranjang && (
                        <span className="absolute right-2.5 top-2.5 flex h-7 min-w-7 items-center justify-center rounded-full bg-brand-500 px-2 text-xs font-bold text-white shadow-md ring-2 ring-white">
                          {diKeranjang.jumlah}
                        </span>
                      )}
                      {habis && (
                        <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-slate-900/50 text-xs font-bold uppercase tracking-wider text-white">
                          Stok Habis
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex w-full flex-1 flex-col justify-between gap-2">
                      <div>
                        <span className="inline-block rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                          {p.kategori}
                        </span>
                        <p className="mt-1 text-sm font-bold text-slate-900 leading-snug line-clamp-2">{p.nama}</p>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <div>
                          <p className="text-sm font-extrabold text-brand-600">{formatRupiah(p.harga)}</p>
                          <p className="text-[11px] text-gray-400">Stok {p.stok}</p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white">
                          <Plus size={14} /> Tambah
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
              {hasilCari.length === 0 && (
                <div className="col-span-full flex flex-col items-center gap-2 py-16 text-gray-400">
                  <Search size={36} />
                  <p className="text-sm">Tidak ada produk yang cocok</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Panel pesanan */}
        <div className="flex w-96 shrink-0 flex-col rounded-2xl bg-white shadow-soft">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <Receipt size={20} className="text-brand-500" />
              <h2 className="font-bold text-slate-900">Pesanan Aktif</h2>
            </div>
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
              {jumlahItem} item
            </span>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-3">
            {keranjang.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-gray-300">
                <ShoppingBag size={48} strokeWidth={1.5} />
                <p className="text-sm font-medium text-gray-400">Belum ada produk dipilih</p>
                <p className="text-xs text-gray-300">Klik produk di katalog untuk mulai</p>
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {keranjang.map((i) => (
                  <li key={i.id} className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{i.nama}</p>
                        <p className="text-xs text-gray-500">{formatRupiah(i.harga)} / item</p>
                      </div>
                      <button
                        onClick={() => hapusItem(i.id)}
                        className="rounded-lg p-1.5 text-gray-300 transition hover:bg-red-50 hover:text-red-500"
                        aria-label="Hapus item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => ubahJumlah(i.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-600 transition hover:bg-gray-50"
                          aria-label="Kurangi"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-slate-900">{i.jumlah}</span>
                        <button
                          onClick={() => ubahJumlah(i.id, 1)}
                          disabled={i.jumlah >= i.stok}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-40"
                          aria-label="Tambah"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-slate-900">{formatRupiah(i.harga * i.jumlah)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-gray-100 px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-semibold text-slate-900">{formatRupiah(subtotal)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-gray-500">Diskon</span>
              <div className="flex items-center gap-2">
                <select
                  value={diskonPersen}
                  onChange={(e) => setDiskonPersen(Number(e.target.value))}
                  className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 outline-none focus:border-brand-500"
                >
                  {[0, 5, 10, 15, 20].map((d) => (
                    <option key={d} value={d}>{d}%</option>
                  ))}
                </select>
                <span className="font-semibold text-red-500">-{formatRupiah(diskon)}</span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-dashed border-gray-200 pt-3">
              <span className="font-bold text-slate-900">Total</span>
              <span className="text-xl font-extrabold text-brand-600">{formatRupiah(total)}</span>
            </div>
            <button
              onClick={bukaPembayaran}
              disabled={keranjang.length === 0}
              className="btn-primary mt-4 w-full py-3.5 text-base"
            >
              <Wallet size={20} />
              Proses Pembayaran
            </button>
          </div>
        </div>
      </div>

      {/* Modal pembayaran */}
      <Modal open={modalBayar} onClose={() => setModalBayar(false)} title="Pembayaran">
        <div className="mb-5 rounded-xl bg-brand-50 p-4 text-center">
          <p className="text-xs font-medium text-brand-700">Total Tagihan</p>
          <p className="mt-1 text-3xl font-extrabold text-brand-600">{formatRupiah(total)}</p>
        </div>

        <p className="mb-2 text-sm font-semibold text-slate-700">Metode Pembayaran</p>
        <div className="grid grid-cols-2 gap-3">
          {PILIHAN_METODE.map(({ id, label, sub, ikon: Ikon }) => {
            const aktif = metode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setMetode(id)}
                className={`flex items-center gap-3 rounded-xl border-2 px-3.5 py-3 text-left transition ${
                  aktif ? 'border-brand-500 bg-brand-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${aktif ? 'bg-brand-100 text-brand-600' : 'bg-gray-100 text-gray-400'}`}>
                  <Ikon size={20} />
                </div>
                <div>
                  <p className={`text-sm font-semibold leading-tight ${aktif ? 'text-brand-700' : 'text-slate-700'}`}>{label}</p>
                  <p className="mt-0.5 text-[11px] text-gray-400">{sub}</p>
                </div>
              </button>
            );
          })}
        </div>

        {metode === 'Tunai' ? (
          <div className="mt-5">
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Nominal Uang Diterima</label>
            <input
              type="number"
              value={nominalTunai}
              onChange={(e) => setNominalTunai(e.target.value)}
              placeholder="0"
              className="input-field text-lg font-bold"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {nominalCepat.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNominalTunai(String(Number(nominalTunai) + n))}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-brand-400 hover:text-brand-600"
                >
                  +{formatRupiah(n)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setNominalTunai(String(total))}
                className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600"
              >
                Uang Pas
              </button>
            </div>
            <div className={`mt-4 flex items-center justify-between rounded-xl p-4 ${uangCukup ? 'bg-green-50' : 'bg-red-50'}`}>
              <span className={`text-sm font-semibold ${uangCukup ? 'text-green-700' : 'text-red-600'}`}>
                {uangCukup ? 'Kembalian' : 'Uang belum cukup'}
              </span>
              <span className={`text-xl font-extrabold ${uangCukup ? 'text-green-600' : 'text-red-500'}`}>
                {formatRupiah(uangCukup ? kembalian : total - (Number(nominalTunai) || 0))}
              </span>
            </div>
          </div>
        ) : metode === 'QRIS' ? (
          <div className="mt-5 flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-brand-200 bg-brand-50/50 p-6">
            <QrCode size={110} className="text-slate-800" />
            <p className="text-sm font-semibold text-slate-700">Simulasi QRIS</p>
            <p className="text-center text-xs text-gray-500">
              Pelanggan memindai kode QR untuk membayar. Tanpa integrasi pembayaran nyata — mode demo.
            </p>
          </div>
        ) : (
          <div className="mt-5 rounded-xl border-2 border-dashed border-brand-200 bg-brand-50/50 p-5">
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-brand-600 shadow-soft">
                <CreditCard size={26} />
              </div>
              <p className="text-sm font-semibold text-slate-800">Simulasi Mesin EDC — {metode}</p>
              <p className="text-xs text-gray-500">
                Tap, masukkan chip, atau gesek {metode.toLowerCase()} pada mesin EDC sejumlah{' '}
                <span className="font-bold text-slate-700">{formatRupiah(total)}</span>.
              </p>
            </div>
            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                4 Digit Terakhir Kartu (opsional)
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={empatDigitKartu}
                onChange={(e) => setEmpatDigitKartu(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="cth. 4821"
                className="input-field bg-white text-center font-mono text-sm tracking-widest"
              />
            </div>
          </div>
        )}

        <button type="button" onClick={konfirmasiBayar} disabled={!uangCukup} className="btn-primary mt-5 w-full py-3.5 text-base">
          <CheckCircle2 size={20} />
          {metodeAktif.labelTombol}
        </button>
      </Modal>

      {/* Modal struk */}
      <Modal open={modalStruk} onClose={() => setModalStruk(false)} title="Transaksi Berhasil">
        {strukTerakhir && (
          <div>
            <div className="mb-4 flex flex-col items-center gap-2">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
                <CheckCircle2 size={30} className="text-green-500" />
              </div>
              <p className="font-bold text-slate-900">Pembayaran Diterima</p>
              <p className="text-xs text-gray-500">{formatTanggalWaktu(strukTerakhir.waktu)}</p>
            </div>

            <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4 font-mono text-[13px]">
              <div className="mb-3 border-b border-dashed border-gray-300 pb-3 text-center">
                <p className="font-sans text-sm font-extrabold tracking-wide">KEDAI KOPI NUSANTARA</p>
                <p className="font-sans text-[11px] text-gray-500">Struk digital — demo KasirKu</p>
                <p className="mt-1 text-[11px]">{strukTerakhir.nomor} · {formatJam(strukTerakhir.waktu)}</p>
              </div>
              <ul className="flex flex-col gap-1">
                {strukTerakhir.items.map((i, idx) => (
                  <li key={idx} className="flex justify-between gap-2">
                    <span className="truncate">{i.jumlah}x {i.nama}</span>
                    <span>{formatRupiah(i.harga * i.jumlah)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 space-y-1 border-t border-dashed border-gray-300 pt-3 text-[12px]">
                <p className="flex justify-between"><span>Subtotal</span><span>{formatRupiah(strukTerakhir.subtotal)}</span></p>
                {strukTerakhir.diskon > 0 && (
                  <p className="flex justify-between text-red-500"><span>Diskon</span><span>-{formatRupiah(strukTerakhir.diskon)}</span></p>
                )}
                <p className="flex justify-between text-base font-bold"><span>TOTAL</span><span>{formatRupiah(strukTerakhir.total)}</span></p>
                <p className="flex justify-between">
                  <span>{strukTerakhir.metode}{strukTerakhir.infoKartu ? ` (${strukTerakhir.infoKartu})` : ''}</span>
                  <span>{formatRupiah(strukTerakhir.bayar)}</span>
                </p>
                {strukTerakhir.metode === 'Tunai' && (
                  <p className="flex justify-between"><span>Kembali</span><span>{formatRupiah(strukTerakhir.kembali)}</span></p>
                )}
              </div>
              <p className="mt-3 border-t border-dashed border-gray-300 pt-3 text-center text-[11px] text-gray-500">
                Terima kasih, datang kembali!
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button onClick={() => window.print()} className="btn-secondary py-3">
                <Printer size={18} /> Cetak Struk
              </button>
              <button onClick={transaksiBaru} className="btn-primary py-3">
                <RotateCcw size={18} /> Transaksi Baru
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
