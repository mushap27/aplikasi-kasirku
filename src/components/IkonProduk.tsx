import { useEffect, useState } from 'react';
import { Coffee, Leaf, Citrus, Croissant, Sandwich, UtensilsCrossed, Popcorn, Donut } from 'lucide-react';

const IKON_MAP: Record<string, typeof Coffee> = {
  coffee: Coffee,
  leaf: Leaf,
  citrus: Citrus,
  croissant: Croissant,
  sandwich: Sandwich,
  utensils: UtensilsCrossed,
  popcorn: Popcorn,
  donut: Donut,
};

interface IkonProdukProps {
  ikon: string;
  warna: string;
  gambar?: string;
  nama?: string;
  size?: 'sm' | 'md' | 'lg' | 'card';
  className?: string;
}

const UKURAN = {
  sm: { box: 'h-12 w-16 rounded-xl', icon: 20 },
  md: { box: 'h-16 w-[86px] rounded-xl', icon: 26 },
  lg: { box: 'h-20 w-24 rounded-2xl', icon: 34 },
  card: { box: 'aspect-[4/3] w-full rounded-xl', icon: 40 },
};

export default function IkonProduk({ ikon, warna, gambar, nama, size = 'md', className = '' }: IkonProdukProps) {
  const [gagalMuat, setGagalMuat] = useState(false);

  useEffect(() => {
    setGagalMuat(false);
  }, [gambar]);

  const Ikon = IKON_MAP[ikon] ?? Coffee;
  const uk = UKURAN[size];
  const tampilkanGambar = Boolean(gambar?.trim()) && !gagalMuat;

  return (
    <div className={`relative flex shrink-0 items-center justify-center overflow-hidden ring-1 ring-black/5 ${warna} ${uk.box} ${className}`}>
      {tampilkanGambar ? (
        <img
          src={gambar}
          alt={nama ?? 'Foto produk'}
          loading="lazy"
          onError={() => setGagalMuat(true)}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      ) : (
        <Ikon size={uk.icon} className="text-slate-600" strokeWidth={1.8} />
      )}
    </div>
  );
}
