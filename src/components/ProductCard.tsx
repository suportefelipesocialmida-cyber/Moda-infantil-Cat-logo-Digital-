import React, { useEffect, useState } from 'react';
import type { Product } from '../types/catalog';
import { resolveProductImage } from '../utils/catalogLogic';
import { ProductIllustration } from './ProductIllustration';

interface ProductCardProps {
  product: Product;
  onOpenDetails: (product: Product, selectedColorName?: string) => void;
  onQuickAdd: (product: Product, selectedColorName: string) => void;
  compactWidth?: boolean;
  className?: string;
}

export function ProductCard({
  product,
  onOpenDetails,
  onQuickAdd,
  compactWidth = false,
  className = '',
}: ProductCardProps) {
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);

  useEffect(() => {
    setSelectedColorIndex(0);
  }, [product.id]);

  const selectedColor = product.colors[selectedColorIndex] ?? product.colors[0];
  const displayImageUrl = resolveProductImage(product, selectedColor?.name);

  return (
    <article
      className={`flex flex-col rounded-xl border border-[#E6D3B1] bg-white overflow-hidden transition-all duration-200 hover:border-[#D27556]/65 hover:shadow-md ${
        compactWidth ? 'w-[184px] sm:w-[215px] shrink-0 lg:w-auto' : 'w-full'
      } ${className}`}
    >
      {/* Product Image Box */}
      <div className="relative aspect-[4/4.3] w-full bg-white px-2 pt-2 pb-1">
        <button
          type="button"
          onClick={() => onOpenDetails(product, selectedColor?.name)}
          aria-label={`Ver detalhes de ${product.title}`}
          className="h-full w-full flex items-center justify-center rounded-lg overflow-hidden cursor-pointer"
        >
          <ProductIllustration
            illustration={product.illustration}
            imageUrl={displayImageUrl}
            colorHex={selectedColor?.hex}
            alt={`${product.title}${selectedColor?.name ? ` - ${selectedColor.name}` : ''}`}
            className="h-full w-full max-h-[195px] object-contain transition-transform duration-200 hover:scale-[1.03]"
          />
        </button>

        {/* Quick-Add Bag Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd(product, selectedColor?.name ?? 'Padrão');
          }}
          aria-label={`Adicionar ${product.title} à sacola`}
          title="Adicionar à sacola"
          className="absolute bottom-2.5 right-2.5 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#1F4A36] bg-white text-[#1E232B] shadow-[0_3px_10px_rgba(0,0,0,0.14)] transition-transform duration-150 hover:scale-105 hover:bg-[#F7FAF8] cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-[22px] w-[22px]"
            aria-hidden="true"
          >
            {/* Alça superior arredondada da sacola */}
            <path
              d="M8.5 7.75V6a2.5 2.5 0 0 1 5 0v1.75"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Corpo da sacola aberto no canto inferior direito para o + */}
            <path
              d="M11.5 18.5h-6a1 1 0 0 1-1-1v-8.75a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1V12"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Símbolo + */}
            <path
              d="M17.25 14.75v5M14.75 17.25h5"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      {/* Product Body */}
      <div className="flex flex-1 flex-col p-3 sm:p-3.5 bg-white">
        <span className="text-[10px] font-medium uppercase tracking-wider text-[#9C6653]">
          {product.brand}
        </span>

        <h3 className="mt-0.5 text-[13px] sm:text-sm font-bold leading-snug text-[#2B1D17]">
          <button
            type="button"
            onClick={() => onOpenDetails(product, selectedColor?.name)}
            className="text-left hover:text-[#B85035] transition-colors cursor-pointer"
          >
            {product.title}
          </button>
        </h3>

        <p className="mt-1.5 text-[11px] sm:text-xs leading-relaxed text-gray-600 line-clamp-5">
          {product.description}
        </p>

        <p className="mt-2.5 text-sm sm:text-[15px] font-bold text-gray-900 tabular-nums">
          {product.priceLabel}
        </p>

        {/* Color Swatches */}
        <div className="mt-2.5">
          <span className="block text-[10px] text-gray-500 mb-1">Cores</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {product.colors.map((color, idx) => {
              const active = idx === selectedColorIndex;
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColorIndex(idx)}
                  aria-label={`Cor ${color.name} de ${product.title}`}
                  title={color.name}
                  className={`h-4 w-4 sm:h-4.5 sm:w-4.5 rounded-full border transition-transform cursor-pointer ${
                    active
                      ? 'border-gray-900 ring-1 ring-gray-900 ring-offset-1 scale-105'
                      : 'border-gray-300 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
        </div>

        {/* Sizes */}
        <div className="mt-2.5">
          <span className="block text-[10px] text-gray-500 mb-0.5">Tamanhos</span>
          <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] font-medium text-gray-700 tabular-nums">
            {product.sizes.map((size) => (
              <span key={size}>{size}</span>
            ))}
          </div>
        </div>

        {/* Details CTA */}
        <div className="mt-auto pt-3">
          <button
            type="button"
            onClick={() => onOpenDetails(product, selectedColor?.name)}
            className="w-full rounded-lg bg-[#B85035] py-2.5 text-center text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#9E4129] cursor-pointer"
          >
            Detalhes
          </button>
        </div>
      </div>
    </article>
  );
}
