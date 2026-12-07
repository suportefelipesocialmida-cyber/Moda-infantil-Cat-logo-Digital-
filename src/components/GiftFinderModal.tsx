import React from 'react';
import { Gift, X } from 'lucide-react';
import type { CategoryId, GiftOccasionId } from '../types/catalog';

interface GiftFinderModalProps {
  open: boolean;
  onClose: () => void;
  onSelectGiftOption: (category: CategoryId, giftTag: GiftOccasionId) => void;
}

const GIFT_OPTIONS: {
  title: string;
  subtitle: string;
  category: CategoryId;
  giftTag: GiftOccasionId;
}[] = [
  {
    title: 'Saída de maternidade e bolsas',
    subtitle: 'Saídas em tricô macio e kits completos de mochila e bolsa maternidade',
    category: 'kits',
    giftTag: 'maternidade',
  },
  {
    title: 'Roupinhas e conjuntos infantis',
    subtitle: 'Conjuntos verão, moletons de inverno, jardineiras e social para meninos e meninas',
    category: 'roupas',
    giftTag: 'dia-a-dia',
  },
  {
    title: 'Vestidos de festa, batizado e passeio',
    subtitle: 'Vestidos de tule bordado, batizado Rocicler, lese e algodão delicado',
    category: 'vestidos',
    giftTag: 'festas',
  },
  {
    title: 'Enxoval, banho e soninho',
    subtitle: 'Kits coordenados, toalhas fralda com capuz, naninhas, travesseiros e fraldinhas',
    category: 'enxoval',
    giftTag: 'banho',
  },
  {
    title: 'Buba Care, mamadeiras e passeio',
    subtitle: 'Linha Buba Care, chupetas, prendedores, mordedores, bicicleta e carrinho',
    category: 'buba',
    giftTag: 'buba-passeio',
  },
  {
    title: 'Ver todo o catálogo Presente Afeto Kids',
    subtitle: 'Enxoval, infantil, baby e juvenil com carinho e qualidade',
    category: 'todos',
    giftTag: 'all',
  },
];

export function GiftFinderModal({
  open,
  onClose,
  onSelectGiftOption,
}: GiftFinderModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-finder-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E6D3B1] bg-[#FAF2E1]/70 px-5 py-4">
          <div className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-[#B85035]" />
            <h2 id="gift-finder-title" className="text-base font-bold text-[#2B1D17]">
              Encontre o presente perfeito
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar filtro de presentes"
            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-600 hover:bg-[#F3E5C8] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 space-y-2.5">
          {GIFT_OPTIONS.map((opt) => (
            <button
              key={opt.title}
              type="button"
              onClick={() => {
                onSelectGiftOption(opt.category, opt.giftTag);
                onClose();
              }}
              className="w-full rounded-xl border border-[#E6D3B1] bg-white p-3.5 text-left transition-colors hover:border-[#B85035] hover:bg-[#FAF2E1]/75 cursor-pointer"
            >
              <p className="text-sm font-bold text-[#2B1D17]">{opt.title}</p>
              <p className="mt-0.5 text-xs text-gray-600">{opt.subtitle}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
