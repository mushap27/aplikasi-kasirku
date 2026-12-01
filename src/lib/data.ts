import type { MetodeBayar, Produk, Transaksi } from '@/types';

export const PRODUK_AWAL: Produk[] = [
  { id: 'p01', nama: 'Es Kopi Susu Gula Aren', kategori: 'Minuman', harga: 18000, stok: 50, warna: 'bg-amber-100', ikon: 'coffee', gambar: '/images/produk/es-kopi-susu-gula-aren.jpg' },
  { id: 'p02', nama: 'Kopi Susu Panas', kategori: 'Minuman', harga: 16000, stok: 45, warna: 'bg-orange-100', ikon: 'coffee', gambar: '/images/produk/kopi-susu-panas.jpg' },
  { id: 'p03', nama: 'Americano Dingin', kategori: 'Minuman', harga: 17000, stok: 40, warna: 'bg-stone-100', ikon: 'coffee', gambar: '/images/produk/americano-dingin.jpg' },
  { id: 'p04', nama: 'Cappuccino', kategori: 'Minuman', harga: 22000, stok: 35, warna: 'bg-amber-50', ikon: 'coffee', gambar: '/images/produk/cappuccino.jpg' },
  { id: 'p05', nama: 'Latte Matcha', kategori: 'Minuman', harga: 24000, stok: 30, warna: 'bg-green-100', ikon: 'leaf', gambar: '/images/produk/latte-matcha.jpg' },
  { id: 'p06', nama: 'Teh Melati Hangat', kategori: 'Minuman', harga: 10000, stok: 60, warna: 'bg-lime-100', ikon: 'leaf', gambar: '/images/produk/teh-melati-hangat.jpg' },
  { id: 'p07', nama: 'Es Teh Jeruk', kategori: 'Minuman', harga: 12000, stok: 55, warna: 'bg-yellow-100', ikon: 'citrus', gambar: '/images/produk/es-teh-jeruk.jpg' },
  { id: 'p08', nama: 'Croissant Butter', kategori: 'Makanan', harga: 20000, stok: 20, warna: 'bg-yellow-50', ikon: 'croissant', gambar: '/images/produk/croissant-butter.jpg' },
  { id: 'p09', nama: 'Roti Bakar Cokelat', kategori: 'Makanan', harga: 15000, stok: 25, warna: 'bg-orange-50', ikon: 'sandwich', gambar: '/images/produk/roti-bakar-cokelat.jpg' },
  { id: 'p10', nama: 'Nasi Goreng Kampung', kategori: 'Makanan', harga: 28000, stok: 15, warna: 'bg-red-100', ikon: 'utensils', gambar: '/images/produk/nasi-goreng-kampung.jpg' },
  { id: 'p11', nama: 'Mie Goreng Spesial', kategori: 'Makanan', harga: 26000, stok: 15, warna: 'bg-rose-100', ikon: 'utensils', gambar: '/images/produk/mie-goreng-spesial.jpg' },
  { id: 'p12', nama: 'Pisang Goreng Madu', kategori: 'Camilan', harga: 14000, stok: 30, warna: 'bg-yellow-100', ikon: 'croissant', gambar: '/images/produk/pisang-goreng-madu.jpg' },
  { id: 'p13', nama: 'Kentang Goreng', kategori: 'Camilan', harga: 18000, stok: 28, warna: 'bg-amber-200', ikon: 'popcorn', gambar: '/images/produk/kentang-goreng.jpg' },
  { id: 'p14', nama: 'Donat Gula Halus', kategori: 'Camilan', harga: 9000, stok: 32, warna: 'bg-pink-100', ikon: 'donut', gambar: '/images/produk/donat-gula-halus.jpg' },
];

function buatTransaksi(
  id: string,
  nomor: string,
  hariLalu: number,
  jam: number,
  menit: number,
  items: { nama: string; harga: number; jumlah: number }[],
  metode: MetodeBayar,
  bayar: number,
): Transaksi {
  const subtotal = items.reduce((s, i) => s + i.harga * i.jumlah, 0);
  const diskon = 0;
  const total = subtotal - diskon;
  const waktu = new Date();
  waktu.setDate(waktu.getDate() - hariLalu);
  waktu.setHours(jam, menit, 0, 0);
  return {
    id,
    nomor,
    waktu: waktu.toISOString(),
    items,
    subtotal,
    diskon,
    total,
    metode,
    bayar,
    kembali: bayar - total,
  };
}

const TRANSAKSI_AWAL: Transaksi[] = [
  buatTransaksi('t01', 'TRX-0001', 0, 9, 15, [
    { nama: 'Es Kopi Susu Gula Aren', harga: 18000, jumlah: 2 },
    { nama: 'Croissant Butter', harga: 20000, jumlah: 1 },
  ], 'Tunai', 60000),
  buatTransaksi('t02', 'TRX-0002', 0, 10, 42, [
    { nama: 'Latte Matcha', harga: 24000, jumlah: 1 },
    { nama: 'Pisang Goreng Madu', harga: 14000, jumlah: 2 },
  ], 'QRIS', 52000),
  buatTransaksi('t03', 'TRX-0003', 0, 12, 8, [
    { nama: 'Nasi Goreng Kampung', harga: 28000, jumlah: 1 },
    { nama: 'Es Teh Jeruk', harga: 12000, jumlah: 2 },
  ], 'QRIS', 52000),
  buatTransaksi('t04', 'TRX-0004', 0, 13, 30, [
    { nama: 'Cappuccino', harga: 22000, jumlah: 2 },
    { nama: 'Donat Gula Halus', harga: 9000, jumlah: 3 },
  ], 'Tunai', 75000),
  buatTransaksi('t05', 'TRX-0005', 1, 15, 20, [
    { nama: 'Kopi Susu Panas', harga: 16000, jumlah: 1 },
    { nama: 'Roti Bakar Cokelat', harga: 15000, jumlah: 1 },
  ], 'Tunai', 35000),
  buatTransaksi('t06', 'TRX-0006', 1, 16, 55, [
    { nama: 'Americano Dingin', harga: 17000, jumlah: 2 },
    { nama: 'Kentang Goreng', harga: 18000, jumlah: 1 },
  ], 'QRIS', 52000),
  buatTransaksi('t07', 'TRX-0007', 2, 11, 10, [
    { nama: 'Mie Goreng Spesial', harga: 26000, jumlah: 2 },
    { nama: 'Teh Melati Hangat', harga: 10000, jumlah: 2 },
  ], 'Tunai', 72000),
];

const KEY_PRODUK = 'kasirku-produk';
const KEY_TRANSAKSI = 'kasirku-transaksi';

const GAMBAR_BY_ID = new Map(PRODUK_AWAL.map((p) => [p.id, p.gambar]));
const GAMBAR_BY_NAMA = new Map(PRODUK_AWAL.map((p) => [p.nama.toLowerCase(), p.gambar]));

export function cariGambarBawaan(id?: string, nama?: string): string | undefined {
  if (id && GAMBAR_BY_ID.has(id)) return GAMBAR_BY_ID.get(id);
  if (nama) return GAMBAR_BY_NAMA.get(nama.trim().toLowerCase());
  return undefined;
}

export function muatProduk(): Produk[] {
  try {
    const raw = localStorage.getItem(KEY_PRODUK);
    if (raw) {
      const parsed = JSON.parse(raw) as Produk[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((p) => ({
          ...p,
          gambar: p.gambar || cariGambarBawaan(p.id, p.nama),
        }));
      }
    }
  } catch {
    // abaikan, pakai data awal
  }
  return PRODUK_AWAL;
}

export function simpanProduk(produk: Produk[]) {
  localStorage.setItem(KEY_PRODUK, JSON.stringify(produk));
}

export function muatTransaksi(): Transaksi[] {
  try {
    const raw = localStorage.getItem(KEY_TRANSAKSI);
    if (raw) {
      const parsed = JSON.parse(raw) as Transaksi[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // abaikan, pakai data awal
  }
  return TRANSAKSI_AWAL;
}

export function simpanTransaksi(transaksi: Transaksi[]) {
  localStorage.setItem(KEY_TRANSAKSI, JSON.stringify(transaksi));
}
