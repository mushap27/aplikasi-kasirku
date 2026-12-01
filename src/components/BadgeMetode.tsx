import { Banknote, CreditCard, QrCode } from 'lucide-react';
import type { MetodeBayar } from '@/types';

const GAYA_METODE: Record<MetodeBayar, { ikon: typeof Banknote; warna: string }> = {
  Tunai: { ikon: Banknote, warna: 'bg-green-100 text-green-700' },
  QRIS: { ikon: QrCode, warna: 'bg-sky-100 text-sky-700' },
  'Kartu Debit': { ikon: CreditCard, warna: 'bg-indigo-100 text-indigo-700' },
  'Kartu Kredit': { ikon: CreditCard, warna: 'bg-purple-100 text-purple-700' },
};

interface BadgeMetodeProps {
  metode: MetodeBayar;
  infoKartu?: string;
  size?: 'sm' | 'md';
}

/** Menampilkan badge metode pembayaran dengan ikon dan warna seragam. */
export default function BadgeMetode({ metode, infoKartu, size = 'sm' }: BadgeMetodeProps) {
  const cfg = GAYA_METODE[metode] ?? GAYA_METODE.Tunai;
  const Ikon = cfg.ikon;
  const padding = size === 'md' ? 'px-3 py-1.5' : 'px-3 py-1';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full text-xs font-semibold ${padding} ${cfg.warna}`}>
      <Ikon size={13} />
      <span>{infoKartu ? `${metode} (${infoKartu})` : metode}</span>
    </span>
  );
}
