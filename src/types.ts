export type Kategori = 'Makanan' | 'Minuman' | 'Camilan';
export type MetodeBayar = 'Tunai' | 'QRIS';

export interface Produk {
  id: string;
  nama: string;
  kategori: Kategori;
  harga: number;
  stok: number;
  warna: string;
  ikon: string;
}

export interface ItemPesanan {
  id: string;
  nama: string;
  harga: number;
  jumlah: number;
}

export interface ItemStruk {
  nama: string;
  harga: number;
  jumlah: number;
}

export interface Transaksi {
  id: string;
  nomor: string;
  waktu: string;
  items: ItemStruk[];
  subtotal: number;
  diskon: number;
  total: number;
  metode: MetodeBayar;
  bayar: number;
  kembali: number;
}
