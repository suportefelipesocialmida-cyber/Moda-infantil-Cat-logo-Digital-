import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import type { CategoryId } from '../types/catalog';
import { AfetoKidsLogo, ChristmasGarlandStrip } from './BrandAssets';

interface HeaderProps {
  activeCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
  cartCount: number;
  onOpenNav: () => void;
  onOpenCart: () => void;
  onGoHome: () => void;
}

export function Header({
  activeCategory,
  onSelectCategory,
  cartCount,
  onOpenNav,
  onOpenCart,
  onGoHome,
}: HeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-30 bg-brand-woven shadow-sm border-b border-[#913A22]/25">
        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-1 sm:py-1.5 sm:px-6">
          <button
            type="button"
            onClick={onOpenNav}
            aria-label="Abrir menu de navegação"
            className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg text-[#FFF8EE] hover:bg-white/15 transition-colors cursor-pointer"
          >
            {/* Clean 2-bar menu icon */}
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <line x1="4" y1="9" x2="20" y2="9" />
              <line x1="4" y1="15" x2="20" y2="15" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onGoHome}
            aria-label="Voltar ao início da Presente Afeto Kids"
            className="flex min-w-0 flex-1 items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F3E5C8] rounded-lg transition-transform hover:scale-[1.02]"
          >
            <AfetoKidsLogo />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Abrir sacola (${cartCount} ${cartCount === 1 ? 'item' : 'itens'})`}
            className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg text-[#FFF8EE] hover:bg-white/15 transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-6 w-6" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#F3E5C8] px-1 text-[11px] font-extrabold text-[#7D311D] ring-1 ring-[#913A22]/30 shadow tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Smooth warm cream Category Navigation Tabs matching inner logo circle */}
      <nav
        aria-label="Categorias da loja"
        className="border-b border-[#E6D3B1] bg-[#FAF2E1]"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-start sm:justify-center gap-5 sm:gap-8 overflow-x-auto no-scrollbar px-4">
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className={`relative whitespace-nowrap shrink-0 py-2 sm:py-2.5 text-[13px] sm:text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'font-bold text-[#4A251B]'
                    : 'font-medium text-[#725144] hover:text-[#4A251B]'
                }`}
              >
                {category.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#B85035] rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Festive Garland Strip below tabs */}
      <ChristmasGarlandStrip />
    </>
  );
}
