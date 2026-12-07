import React from 'react';
import { MapPin, MessageCircle, Pencil, Ruler, X } from 'lucide-react';
import { CATEGORIES, STORE_INFO } from '../data/catalog';
import type { CategoryId } from '../types/catalog';
import { buildWhatsAppInquiryUrl } from '../utils/catalogLogic';
import { AfetoKidsLogo } from './BrandAssets';

interface NavDrawerProps {
  open: boolean;
  activeCategory: CategoryId;
  onClose: () => void;
  onSelectCategory: (id: CategoryId) => void;
  onOpenSizeGuide: () => void;
  onOpenAdmin: () => void;
}

export function NavDrawer({
  open,
  activeCategory,
  onClose,
  onSelectCategory,
  onOpenSizeGuide,
  onOpenAdmin,
}: NavDrawerProps) {
  if (!open) return null;

  const whatsappUrl = buildWhatsAppInquiryUrl(
    'Olá! Estou no site da Presente Afeto Kids e gostaria de ajuda.',
  );

  return (
    <div
      className="fixed inset-0 z-50 flex bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Menu de navegação"
      onClick={onClose}
    >
      <div
        className="flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-brand-woven px-4 py-3 border-b border-[#913A22]/25">
          <AfetoKidsLogo compact />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdmin();
              }}
              aria-label="Painel do lojista"
              title="Gerenciar catálogo"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#FFF8EE]/90 hover:bg-white/15 hover:text-white cursor-pointer"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar menu"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#FFF8EE] hover:bg-white/15 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Categorias
          </p>
          {CATEGORIES.map((category) => {
            const active = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => {
                  onSelectCategory(category.id);
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F3E5C8] font-bold text-[#7D311D]'
                    : 'text-[#4A251B] hover:bg-[#FAF2E1]'
                }`}
              >
                <span>{category.label}</span>
              </button>
            );
          })}

          <div className="my-3 border-t border-gray-200" />

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSizeGuide();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
          >
            <Ruler className="h-4 w-4 text-gray-500" />
            <span>Guia de tamanhos</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#1BA94C] hover:bg-emerald-50"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Falar com uma vendedora</span>
          </a>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAdmin();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 cursor-pointer"
          >
            <Pencil className="h-4 w-4 text-gray-500" />
            <span>Editar catálogo</span>
          </button>
        </nav>

        <div className="border-t border-[#E6D3B1] bg-[#FAF2E1]/80 p-4 text-xs text-[#52372C] space-y-1">
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-[#B85035] mt-0.5" />
            <div>
              <p className="font-semibold text-[#2B1D17]">Loja física</p>
              <p>{STORE_INFO.address}</p>
              <p>{STORE_INFO.cityState}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
