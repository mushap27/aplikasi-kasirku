export type Kategori = 'Makanan' | 'Minuman' | 'Camilan';
export type MetodeBayar = 'Tunai' | 'QRIS' | 'Kartu Debit' | 'Kartu Kredit';

export interface Produk {
  id: string;
  nama: string;
  kategori: Kategori;
  harga: number;
  stok: number;
  warna: string;
  ikon: string;
  gambar?: string;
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
  infoKartu?: string;
  bayar: number;
  kembali: number;
}
