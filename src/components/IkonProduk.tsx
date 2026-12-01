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
  size?: 'sm' | 'md' | 'lg';
}

const UKURAN = {
  sm: { box: 'h-10 w-10 rounded-lg', icon: 18 },
  md: { box: 'h-14 w-14 rounded-xl', icon: 26 },
  lg: { box: 'h-20 w-20 rounded-2xl', icon: 36 },
};

export default function IkonProduk({ ikon, warna, size = 'md' }: IkonProdukProps) {
  const Ikon = IKON_MAP[ikon] ?? Coffee;
  const uk = UKURAN[size];
  return (
    <div className={`flex shrink-0 items-center justify-center ${warna} ${uk.box}`}>
      <Ikon size={uk.icon} className="text-slate-600" strokeWidth={1.8} />
    </div>
  );
}
