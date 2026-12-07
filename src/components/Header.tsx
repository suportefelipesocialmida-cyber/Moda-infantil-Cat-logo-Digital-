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
      <header
        className="sticky top-0 z-30 shadow-sm"
        style={{
          backgroundColor: '#E61573',
          backgroundImage:
            'radial-gradient(rgba(255, 255, 255, 0.16) 1.25px, transparent 1.25px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 sm:px-6">
          <button
            type="button"
            onClick={onOpenNav}
            aria-label="Abrir menu de navegação"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            {/* Clean 2-bar menu icon matching the video */}
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <line x1="4" y1="9" x2="20" y2="9" />
              <line x1="4" y1="15" x2="20" y2="15" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onGoHome}
            aria-label="Voltar ao início da Presente Afeto Kids"
            className="cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded-lg"
          >
            <AfetoKidsLogo />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Abrir sacola (${cartCount} ${cartCount === 1 ? 'item' : 'itens'})`}
            className="relative flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-6 w-6" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#0B533C] px-1 text-[11px] font-bold text-white shadow tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Category Navigation Tabs */}
      <nav
        aria-label="Categorias da loja"
        className="border-b border-gray-200 bg-white"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-start sm:justify-center gap-5 sm:gap-8 overflow-x-auto no-scrollbar px-4">
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className={`relative whitespace-nowrap shrink-0 py-3 text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'font-bold text-gray-900'
                    : 'font-medium text-gray-600 hover:text-gray-900'
                }`}
              >
                {category.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-gray-900 rounded-full" />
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
