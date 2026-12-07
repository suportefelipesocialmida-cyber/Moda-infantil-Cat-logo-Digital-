import React, { useEffect, useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import type { IllustrationKey, Product, ShippingResult } from '../types/catalog';
import {
  calculateShippingByCep,
  maskCep,
  resolveProductImage,
} from '../utils/catalogLogic';
import { ProductCard } from './ProductCard';
import { ProductIllustration } from './ProductIllustration';
import { StoreInfoBox } from './StoreInfoBox';

interface ProductDetailModalProps {
  product: Product | null;
  initialColorName?: string;
  relatedProducts: Product[];
  onClose: () => void;
  onAddToCart: (
    product: Product,
    colorName: string,
    colorHex: string,
    size: string,
    quantity: number,
  ) => void;
  onContinueToCheckout: () => void;
  onSelectRelated: (product: Product, colorName?: string) => void;
  onQuickAddRelated: (product: Product, colorName: string) => void;
  onOpenSizeGuide: () => void;
}

interface AddedBarSummary {
  title: string;
  colorName: string;
  colorHex: string;
  size: string;
  priceText: string;
  illustration: IllustrationKey;
  imageUrl?: string;
}

export function ProductDetailModal({
  product,
  initialColorName,
  relatedProducts,
  onClose,
  onAddToCart,
  onContinueToCheckout,
  onSelectRelated,
  onQuickAddRelated,
  onOpenSizeGuide,
}: ProductDetailModalProps) {
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [addedBarInfo, setAddedBarInfo] = useState<AddedBarSummary | null>(null);

  const [cepInput, setCepInput] = useState('');
  const [cepError, setCepError] = useState<string | null>(null);
  const [shippingResult, setShippingResult] = useState<ShippingResult | null>(null);
  const [showCepHelper, setShowCepHelper] = useState(false);

  const [openAccordion, setOpenAccordion] = useState<{
    details: boolean;
    care: boolean;
    size: boolean;
  }>({
    details: false,
    care: false,
    size: false,
  });

  useEffect(() => {
    if (!product) return;
    const colorIdx = initialColorName
      ? Math.max(
          0,
          product.colors.findIndex((c) => c.name === initialColorName),
        )
      : 0;
    setSelectedColorIndex(colorIdx);
    setSelectedSize(product.sizes.length === 1 ? product.sizes[0] : null);
    setQuantity(1);
    setSizeError(false);
    setAddedFeedback(false);
    setAddedBarInfo(null);
    setCepError(null);
    setShippingResult(null);
    setOpenAccordion({ details: false, care: false, size: false });
  }, [product, initialColorName]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const selectedColor = product.colors[selectedColorIndex] ?? product.colors[0];
  const displayImageUrl = resolveProductImage(product, selectedColor?.name);

  const handleAdd = () => {
    const resolvedSize = selectedSize ?? (product.sizes.length === 1 ? product.sizes[0] : null);
    if (!resolvedSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    onAddToCart(
      product,
      selectedColor.name,
      selectedColor.hex,
      resolvedSize,
      quantity,
    );
    setAddedBarInfo({
      title: product.title,
      colorName: selectedColor.name,
      colorHex: selectedColor.hex,
      size: resolvedSize,
      priceText: product.stickyPriceLabel,
      illustration: product.illustration,
      imageUrl: displayImageUrl,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleCalculateShipping = (e: React.FormEvent) => {
    e.preventDefault();
    const res = calculateShippingByCep(cepInput);
    if (!res) {
      setCepError('Digite um CEP válido com 8 dígitos (ex: 74000-000).');
      setShippingResult(null);
      return;
    }
    setCepError(null);
    setShippingResult(res);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full sm:h-[92vh] sm:max-w-2xl sm:rounded-2xl flex-col bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar: Breadcrumb + Close */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 bg-white shrink-0">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[11px] sm:text-xs text-gray-500 truncate pr-3"
          >
            <span className="uppercase font-medium">BEBÊ</span>
            <span aria-hidden="true">/</span>
            <span className="truncate">{product.categoryLabel}</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-gray-800 truncate">{product.title}</span>
          </nav>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do produto"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-5">
          {/* Product Image Showcase */}
          <div className="flex items-center justify-center bg-white py-2 px-4">
            <ProductIllustration
              illustration={product.illustration}
              imageUrl={displayImageUrl}
              colorHex={selectedColor.hex}
              alt={`${product.title} - ${selectedColor.name}`}
              className="h-64 w-64 sm:h-76 sm:w-76 rounded-xl object-contain"
            />
          </div>

          {/* Product Meta & Purchase Module */}
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-gray-500">
              {product.brand}
            </span>
            <h2
              id="pdp-title"
              className="mt-0.5 text-xl sm:text-2xl font-bold text-gray-900"
            >
              {product.title}
            </h2>
            <p className="mt-1 text-xs text-gray-500 tabular-nums">SKU: {product.sku}</p>
            <p className="mt-2 text-xl font-bold text-gray-900 tabular-nums">
              {product.priceLabel}
            </p>
          </div>

          {/* Color Selector */}
          <div>
            <p className="text-sm text-gray-700 mb-2">
              Cor <strong className="font-semibold text-gray-900">{selectedColor.name}</strong>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((color, idx) => {
                const active = idx === selectedColorIndex;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColorIndex(idx)}
                    aria-label={`Selecionar cor ${color.name}`}
                    className={`flex h-11 w-11 items-center justify-center rounded-lg border-2 p-1 transition-all cursor-pointer ${
                      active
                        ? 'border-[#B85035] shadow-xs'
                        : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <span
                      className="h-full w-full rounded-[5px] border border-black/10"
                      style={{ backgroundColor: color.hex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-800">Tamanhos</p>
              {sizeError && (
                <span className="text-xs font-semibold text-red-600">
                  Escolha um tamanho abaixo
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSelectedSize(size);
                      setSizeError(false);
                    }}
                    className={`min-w-[46px] rounded-lg border px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'border-[#B85035] bg-[#B85035] text-white'
                        : sizeError
                        ? 'border-red-400 bg-red-50 text-gray-900 hover:border-red-500'
                        : 'border-gray-300 bg-white text-gray-800 hover:border-[#B85035]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Row */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-sm font-medium text-gray-800">Quantidade</span>
            <div className="inline-flex items-center rounded-lg border border-gray-300 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Diminuir quantidade"
                className="flex h-10 w-10 items-center justify-center text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-9 text-center text-sm font-semibold text-gray-900 tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Aumentar quantidade"
                className="flex h-10 w-10 items-center justify-center text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Primary Add to Bag CTA */}
          <button
            type="button"
            onClick={handleAdd}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#B85035] py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#9E4129] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{addedFeedback ? 'Adicionado à sacola!' : 'Adicionar à sacola'}</span>
          </button>

          {/* Description */}
          <div className="pt-1">
            <h3 className="text-sm font-bold text-gray-900 mb-1.5">Descrição</h3>
            <p className="text-sm leading-relaxed text-gray-700">{product.description}</p>
          </div>

          {/* Shipping / CEP Calculator */}
          <div className="pt-1">
            <h3 className="text-sm font-bold text-gray-900 mb-2">Calcule o frete e o prazo</h3>
            <form onSubmit={handleCalculateShipping} className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                value={cepInput}
                onChange={(e) => {
                  setCepInput(maskCep(e.target.value));
                  setCepError(null);
                }}
                placeholder="00000-000"
                aria-label="CEP para cálculo de frete"
                className="flex-1 rounded-lg border border-[#E6D3B1] px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#B85035] focus:outline-none tabular-nums"
              />
              <button
                type="submit"
                className="rounded-lg border border-[#E6D3B1] bg-[#FAF2E1] px-5 py-2.5 text-sm font-semibold text-[#4A251B] hover:bg-[#F3E5C8] transition-colors cursor-pointer"
              >
                Calcular
              </button>
            </form>

            <button
              type="button"
              onClick={() => setShowCepHelper((prev) => !prev)}
              className="mt-2 text-xs text-gray-600 underline underline-offset-2 hover:text-gray-900 cursor-pointer"
            >
              Não sei meu CEP
            </button>

            {showCepHelper && (
              <div className="mt-2 rounded-lg bg-[#FAF2E1]/80 border border-[#E6D3B1] p-3 text-xs text-gray-700 space-y-1.5">
                <p>
                  Está em Aparecida de Goiânia ou Goiânia? Use um CEP da região (ex:{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setCepInput('74000-000');
                      setCepError(null);
                      setShippingResult(calculateShippingByCep('74000-000'));
                    }}
                    className="font-semibold text-[#B85035] underline cursor-pointer"
                  >
                    74000-000
                  </button>
                  ) para simular a entrega no mesmo dia.
                </p>
              </div>
            )}

            {cepError && (
              <p className="mt-2 text-xs font-medium text-red-600">{cepError}</p>
            )}

            {shippingResult && (
              <div className="mt-3 rounded-lg border border-[#E6D3B1] bg-[#FAF2E1]/85 p-3 space-y-2">
                <p className="text-xs font-semibold text-[#4A251B]">
                  CEP {shippingResult.cep} — {shippingResult.regionLabel}
                </p>
                {shippingResult.options.map((opt) => (
                  <div
                    key={opt.id}
                    className="flex items-center justify-between text-xs border-t border-[#E6D3B1] pt-2"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">{opt.label}</p>
                      <p className="text-gray-600">{opt.eta}</p>
                    </div>
                    <span className="font-bold text-[#B85035] tabular-nums">{opt.priceText}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Store Info Box */}
          <StoreInfoBox onOpenSizeGuide={onOpenSizeGuide} productTitle={product.title} />

          {/* Expandable Accordions */}
          <div className="divide-y divide-gray-200 border-y border-gray-200">
            <div>
              <button
                type="button"
                aria-expanded={openAccordion.details}
                onClick={() =>
                  setOpenAccordion((prev) => ({ ...prev, details: !prev.details }))
                }
                className="flex w-full items-center justify-between py-3.5 text-left text-xs sm:text-sm font-semibold uppercase tracking-wide text-gray-800 cursor-pointer"
              >
                <span>DETALHES DO PRODUTO</span>
                {openAccordion.details ? (
                  <Minus className="h-4 w-4 text-gray-600" />
                ) : (
                  <Plus className="h-4 w-4 text-gray-600" />
                )}
              </button>
              {openAccordion.details && (
                <div className="pb-4 text-xs sm:text-sm leading-relaxed text-gray-600">
                  {product.detailsText}
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                aria-expanded={openAccordion.care}
                onClick={() =>
                  setOpenAccordion((prev) => ({ ...prev, care: !prev.care }))
                }
                className="flex w-full items-center justify-between py-3.5 text-left text-xs sm:text-sm font-semibold uppercase tracking-wide text-gray-800 cursor-pointer"
              >
                <span>CUIDADOS COM A PEÇA</span>
                {openAccordion.care ? (
                  <Minus className="h-4 w-4 text-gray-600" />
                ) : (
                  <Plus className="h-4 w-4 text-gray-600" />
                )}
              </button>
              {openAccordion.care && (
                <div className="pb-4 text-xs sm:text-sm leading-relaxed text-gray-600">
                  {product.careText}
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                aria-expanded={openAccordion.size}
                onClick={() =>
                  setOpenAccordion((prev) => ({ ...prev, size: !prev.size }))
                }
                className="flex w-full items-center justify-between py-3.5 text-left text-xs sm:text-sm font-semibold uppercase tracking-wide text-gray-800 cursor-pointer"
              >
                <span>TAMANHO</span>
                {openAccordion.size ? (
                  <Minus className="h-4 w-4 text-gray-600" />
                ) : (
                  <Plus className="h-4 w-4 text-gray-600" />
                )}
              </button>
              {openAccordion.size && (
                <div className="pb-4 text-xs sm:text-sm leading-relaxed text-gray-600">
                  Disponíveis neste item: {product.sizes.join(', ')}.{' '}
                  <button
                    type="button"
                    onClick={onOpenSizeGuide}
                    className="font-medium text-[#B85035] underline underline-offset-2 hover:text-[#9E4129] cursor-pointer"
                  >
                    Ver guia de tamanhos
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Related Products Carousel */}
          <div className="pb-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Você também pode gostar
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
              {relatedProducts.map((rel) => (
                <ProductCard
                  key={rel.id}
                  product={rel}
                  compactWidth
                  onOpenDetails={onSelectRelated}
                  onQuickAdd={onQuickAddRelated}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Bar — Appears only after clicking "Adicionar à sacola" */}
        {addedBarInfo && (
          <div
            data-testid="pdp-continue-bar"
            className="flex items-center justify-between gap-3 border-t border-emerald-200 bg-emerald-50/90 px-4 py-3 shrink-0 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-10 w-10 shrink-0 rounded-lg border border-gray-200 bg-white p-0.5 flex items-center justify-center">
                <ProductIllustration
                  illustration={addedBarInfo.illustration}
                  imageUrl={addedBarInfo.imageUrl}
                  colorHex={addedBarInfo.colorHex}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold uppercase tracking-wide text-gray-900">
                  {addedBarInfo.title}
                </p>
                <p className="truncate text-[11px] text-gray-600">
                  {addedBarInfo.colorName.toLowerCase()} / tamanho {addedBarInfo.size}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden sm:inline text-xs font-semibold text-gray-800 tabular-nums">
                {addedBarInfo.priceText}
              </span>
              <button
                type="button"
                onClick={onContinueToCheckout}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1BA94C] px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[#169140] transition-colors cursor-pointer"
              >
                <span>Continuar</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
