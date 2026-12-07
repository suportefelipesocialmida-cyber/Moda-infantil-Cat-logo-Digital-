import React from 'react';
import { MessageCircle, MessageSquare, Store, Truck } from 'lucide-react';
import { STORE_INFO } from '../data/catalog';
import { buildWhatsAppInquiryUrl } from '../utils/catalogLogic';

interface StoreInfoBoxProps {
  onOpenSizeGuide: () => void;
  productTitle?: string;
}

export function StoreInfoBox({ onOpenSizeGuide, productTitle }: StoreInfoBoxProps) {
  const whatsappUrl = buildWhatsAppInquiryUrl(
    productTitle
      ? `Olá! Gostaria de saber mais informações sobre o produto "${productTitle}" da Presente Afeto Kids.`
      : 'Olá! Gostaria de falar com uma vendedora da Presente Afeto Kids.',
  );

  return (
    <div className="rounded-xl border border-[#E6D3B1] bg-[#FAF2E1]/85 p-4 space-y-3 text-xs sm:text-sm text-[#4A251B]">
      <div className="flex items-start gap-2.5">
        <Truck className="h-4 w-4 mt-0.5 shrink-0 text-[#B85035]" />
        <p>
          <strong className="font-semibold text-[#9E4129]">Entrega no mesmo dia</strong> em Aparecida de Goiânia, Goiânia e região.
        </p>
      </div>

      <div className="flex items-start gap-2.5">
        <Store className="h-4 w-4 mt-0.5 shrink-0 text-[#7D311D]" />
        <p>
          <strong className="font-semibold text-[#2B1D17]">Retire na loja.</strong> Compre pelo site
          e busque em: {STORE_INFO.address}.
        </p>
      </div>

      <div className="flex items-start gap-2.5">
        <MessageSquare className="h-4 w-4 mt-0.5 shrink-0 text-[#7D311D]" />
        <p>
          <strong className="font-semibold text-[#2B1D17]">Dúvida no tamanho?</strong> Nossas
          vendedoras te ajudam pelo WhatsApp.{' '}
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="font-semibold text-[#B85035] underline underline-offset-2 hover:text-[#9E4129] cursor-pointer"
          >
            Ver guia de tamanhos
          </button>
        </p>
      </div>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-[#1BA94C] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#169140]"
      >
        <MessageCircle className="h-4 w-4 fill-current" />
        <span>Falar com uma vendedora</span>
      </a>
    </div>
  );
}
