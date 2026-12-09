import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { AdminPanelModal } from './components/AdminPanelModal';
import { AnnouncementBar } from './components/AnnouncementBar';
import { PromoBannerCarousel } from './components/BrandAssets';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { GiftFinderModal } from './components/GiftFinderModal';
import { Header } from './components/Header';
import { NavDrawer } from './components/NavDrawer';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SizeGuideModal } from './components/SizeGuideModal';
import { StoreInfoBox } from './components/StoreInfoBox';
import { CATEGORIES, PRODUCTS } from './data/catalog';
import type {
  CartItem,
  CategoryId,
  GiftOccasionId,
  Product,
} from './types/catalog';
import {
  buildWhatsAppInquiryUrl,
  filterProducts,
  getCartTotals,
  getCategoryPreview,
  makeCartItemKey,
  resolveProductImage,
} from './utils/catalogLogic';
import {
  clearCatalogStorage,
  loadCatalogProducts,
  removeCatalogProduct,
  saveCatalogProducts,
  upsertCatalogProduct,
  type ProductDraft,
} from './utils/catalogStorage';

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => loadCatalogProducts());
  const [activeCategory, setActiveCategory] = useState<CategoryId>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [giftFilter, setGiftFilter] = useState<GiftOccasionId>('all');

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<'bag' | 'address'>('bag');
  const [navOpen, setNavOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [giftFinderOpen, setGiftFinderOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const [selectedProductState, setSelectedProductState] = useState<{
    product: Product;
    colorName?: string;
  } | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const catalogTopRef = useRef<HTMLDivElement>(null);

  const toggleSectionExpanded = (sectionKey: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  const { totalCount } = useMemo(() => getCartTotals(cart), [cart]);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === message ? null : curr));
    }, 3200);
  };

  const handleAddToCart = (
    product: Product,
    colorName: string,
    colorHex: string,
    size: string,
    quantity: number,
  ) => {
    const key = makeCartItemKey(product.id, colorName, size);
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          title: product.title,
          sku: product.sku,
          colorName,
          colorHex,
          size,
          quantity,
          unitPrice: product.unitPrice,
          priceLabel: product.priceLabel,
          illustration: product.illustration,
          imageUrl: resolveProductImage(product, colorName),
        },
      ];
    });
    showToast(`${product.title} adicionado à sacola`);
  };

  const handleQuickAdd = (product: Product, colorName: string) => {
    const color =
      product.colors.find((c) => c.name === colorName) ?? product.colors[0];
    const defaultSize = product.sizes[0] ?? 'Único';
    handleAddToCart(product, color.name, color.hex, defaultSize, 1);
  };

  const handleContinueToCheckoutFromModal = () => {
    setSelectedProductState(null);
    setCartInitialStep('address');
    setCartOpen(true);
  };

  const handleUpdateCartQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleSelectCategory = (id: CategoryId) => {
    setActiveCategory(id);
    setGiftFilter('all');
  };

  const handleSelectGiftOption = (
    category: CategoryId,
    nextGiftTag: GiftOccasionId,
  ) => {
    setActiveCategory(category);
    setGiftFilter(nextGiftTag);
    setSearchQuery('');
    window.setTimeout(() => {
      catalogTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSaveProduct = (draft: ProductDraft) => {
    setProducts((prev) => {
      const next = upsertCatalogProduct(prev, draft);
      saveCatalogProducts(next);
      return next;
    });
    showToast(draft.id ? 'Produto atualizado na loja!' : 'Produto adicionado na loja!');
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => {
      const next = removeCatalogProduct(prev, productId);
      saveCatalogProducts(next);
      return next;
    });
    showToast('Produto excluído do catálogo.');
  };

  const handleResetCatalog = () => {
    clearCatalogStorage();
    setProducts(PRODUCTS);
    showToast('Catálogo restaurado ao padrão.');
  };

  const isFiltered = searchQuery.trim().length > 0 || giftFilter !== 'all';

  const filteredProducts = useMemo(
    () => filterProducts(products, activeCategory, searchQuery, giftFilter),
    [products, activeCategory, searchQuery, giftFilter],
  );

  const bestSellers = useMemo(() => {
    const featured = products.filter((p) => p.bestSeller);
    return featured.length > 0 ? featured : products.slice(0, 4);
  }, [products]);

  const kitsProducts = useMemo(
    () => products.filter((p) => p.categoryId === 'kits'),
    [products],
  );
  const roupasProducts = useMemo(
    () => products.filter((p) => p.categoryId === 'roupas'),
    [products],
  );
  const vestidosProducts = useMemo(
    () => products.filter((p) => p.categoryId === 'vestidos'),
    [products],
  );
  const enxovalProducts = useMemo(
    () => products.filter((p) => p.categoryId === 'enxoval'),
    [products],
  );
  const bubaProducts = useMemo(
    () => products.filter((p) => p.categoryId === 'buba'),
    [products],
  );

  const relatedProducts = useMemo(() => {
    if (!selectedProductState) return [];
    const currentId = selectedProductState.product.id;
    return products.filter((p) => p.id !== currentId).slice(0, 6);
  }, [products, selectedProductState]);

  const activeCategoryLabel =
    CATEGORIES.find((c) => c.id === activeCategory)?.label ?? 'Todos';

  const anyModalOpen =
    Boolean(selectedProductState) ||
    cartOpen ||
    navOpen ||
    sizeGuideOpen ||
    giftFinderOpen ||
    adminOpen;

  const floatingWhatsAppUrl = buildWhatsAppInquiryUrl(
    'Olá! Estou vendo o catálogo da Presente Afeto Kids e gostaria de atendimento.',
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#2B1D17]">
      <AnnouncementBar />

      <Header
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        cartCount={totalCount}
        onOpenNav={() => setNavOpen(true)}
        onOpenCart={() => {
          setCartInitialStep('bag');
          setCartOpen(true);
        }}
        onGoHome={() => {
          setActiveCategory('todos');
          setSearchQuery('');
          setGiftFilter('all');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6 pt-1 sm:pt-2 pb-6 space-y-2 sm:space-y-3">
          {/* Auto-sliding Christmas Promo Image (first) & Store Video Banner Carousel */}
          <div className="max-w-3xl mx-auto space-y-1">
            <PromoBannerCarousel onOpenPromo={() => setGiftFinderOpen(true)} />
            <p className="text-center text-[10px] sm:text-xs text-gray-500 leading-tight">
              Preços, cores e tamanhos sujeitos à confirmação pela loja.
            </p>
          </div>

          {/* Store Intro Hero */}
          <section className="text-center space-y-1 sm:space-y-1.5 max-w-xl mx-auto">
            <p className="text-xs sm:text-sm text-[#52372C] leading-snug">
              Enxoval • Infantil • Baby • Juvenil. Qualidade e carinho esperando por você.
            </p>

            <div className="inline-flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-medium text-[#4A251B]">
              <span
                className="h-2 w-2 rounded-full bg-[#16A34A]"
                aria-hidden="true"
              />
              <span>Aberto agora</span>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setGiftFinderOpen(true)}
                className="inline-flex items-center justify-center rounded-full bg-[#B85035] px-5 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm ring-2 ring-[#F3E5C8] transition-colors hover:bg-[#9E4129] cursor-pointer"
              >
                Encontre o presente perfeito
              </button>
            </div>
          </section>

          {/* Search Input (below the CTA button) */}
          <div className="max-w-3xl mx-auto">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-gray-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Digite sua busca..."
                aria-label="Buscar produtos"
                className="w-full rounded-full border border-[#E6D3B1] bg-white py-2 sm:py-2.5 pl-10 pr-10 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 shadow-xs focus:border-[#B85035] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpar busca"
                  className="absolute right-3 flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-[#FAF2E1] hover:text-gray-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <hr className="border-0 border-t border-[#E6D3B1]" />

          {/* Catalog Sections */}
          <div ref={catalogTopRef} className="space-y-6 sm:space-y-8">
            {isFiltered ? (
              <section aria-label="Resultados filtrados" className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg sm:text-xl font-bold text-[#2B1D17]">
                    {searchQuery.trim()
                      ? `Resultados para "${searchQuery.trim()}"`
                      : activeCategoryLabel}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setGiftFilter('all');
                      setActiveCategory('todos');
                    }}
                    className="text-xs font-semibold text-[#B85035] underline underline-offset-2 cursor-pointer"
                  >
                    Limpar filtros
                  </button>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center space-y-2">
                    <p className="text-sm font-semibold text-gray-900">
                      Nenhum produto encontrado
                    </p>
                    <p className="text-xs text-gray-600">
                      Tente buscar por outro termo como &ldquo;kit&rdquo;, &ldquo;body&rdquo;,
                      &ldquo;toalha&rdquo; ou &ldquo;fralda&rdquo;.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                    {filteredProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onOpenDetails={(prod, color) =>
                          setSelectedProductState({ product: prod, colorName: color })
                        }
                        onQuickAdd={handleQuickAdd}
                      />
                    ))}
                  </div>
                )}
              </section>
            ) : activeCategory === 'todos' ? (
              <>
                {/* Os mais vendidos - Compact 1-row preview on mobile (horizontal scroll) and desktop (4 cols) */}
                {bestSellers.length > 0 && (() => {
                  const isBestExpanded = Boolean(expandedSections.bestSellers);
                  const bestPreview = getCategoryPreview(bestSellers, isBestExpanded, 4);
                  return (
                    <section aria-labelledby="sec-mais-vendidos" className="space-y-2 sm:space-y-3">
                      <h2
                        id="sec-mais-vendidos"
                        className="text-base sm:text-xl font-semibold text-gray-900"
                      >
                        Os mais vendidos
                      </h2>
                      <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 no-scrollbar lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible">
                        {bestSellers.map((product, idx) => (
                          <ProductCard
                            key={product.id}
                            product={product}
                            compactWidth
                            className={!isBestExpanded && idx >= 4 ? 'lg:hidden' : ''}
                            onOpenDetails={(prod, color) =>
                              setSelectedProductState({ product: prod, colorName: color })
                            }
                            onQuickAdd={handleQuickAdd}
                          />
                        ))}
                      </div>
                      {bestPreview.hasMoreDesktop && (
                        <div className="hidden lg:flex justify-center pt-1">
                          <button
                            type="button"
                            aria-expanded={isBestExpanded}
                            onClick={() => toggleSectionExpanded('bestSellers')}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E6D3B1] bg-[#FAF2E1]/50 px-5 py-1.5 text-xs font-semibold text-[#4A251B] transition-colors hover:border-[#B85035] hover:bg-[#FAF2E1] hover:text-[#B85035] cursor-pointer"
                          >
                            <span>
                              {isBestExpanded
                                ? 'Ver menos'
                                : `Ver mais (${bestSellers.length} produtos)`}
                            </span>
                            {isBestExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      )}
                    </section>
                  );
                })()}

                {/* Home Category Preview Sections with Ver mais / Ver menos */}
                {[
                  {
                    key: 'kits',
                    labelId: 'sec-kits',
                    title: 'Kits e Bolsas Maternidade',
                    items: kitsProducts,
                  },
                  {
                    key: 'roupas',
                    labelId: 'sec-roupas',
                    title: 'Roupas e Conjuntos',
                    items: roupasProducts,
                  },
                  {
                    key: 'vestidos',
                    labelId: 'sec-vestidos',
                    title: 'Vestidos e Batizado',
                    items: vestidosProducts,
                  },
                  {
                    key: 'enxoval',
                    labelId: 'sec-enxoval',
                    title: 'Enxoval e Banho',
                    items: enxovalProducts,
                  },
                  {
                    key: 'buba',
                    labelId: 'sec-buba',
                    title: 'Buba, Cuidados e Passeio',
                    items: bubaProducts,
                  },
                ].map((section) => {
                  if (section.items.length === 0) return null;
                  const isExpanded = Boolean(expandedSections[section.key]);
                  const preview = getCategoryPreview(section.items, isExpanded, 4);

                  // Determine responsive visibility of the "Ver mais" button when collapsed
                  const showToggleClass = isExpanded
                    ? 'flex'
                    : preview.hasMoreDesktop
                      ? 'flex'
                      : section.items.length > 3
                        ? 'flex lg:hidden'
                        : preview.hasMoreMobile
                          ? 'flex sm:hidden'
                          : 'hidden';

                  return (
                    <section
                      key={section.key}
                      aria-labelledby={section.labelId}
                      className="space-y-4"
                    >
                      <div className="text-center">
                        <h2
                          id={section.labelId}
                          className="text-lg sm:text-xl font-bold text-gray-900"
                        >
                          {section.title}
                        </h2>
                        <span
                          className="mx-auto mt-1.5 block h-[3px] w-10 rounded-full bg-[#D27556]"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                        {preview.visibleItems.map((product, idx) => {
                          let responsiveHideClass = '';
                          if (!isExpanded) {
                            if (idx === 2) responsiveHideClass = 'hidden sm:flex';
                            if (idx === 3) responsiveHideClass = 'hidden lg:flex';
                          }
                          return (
                            <ProductCard
                              key={product.id}
                              product={product}
                              className={responsiveHideClass}
                              onOpenDetails={(prod, color) =>
                                setSelectedProductState({ product: prod, colorName: color })
                              }
                              onQuickAdd={handleQuickAdd}
                            />
                          );
                        })}
                      </div>

                      <div className={`${showToggleClass} justify-center pt-1`}>
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => toggleSectionExpanded(section.key)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#E6D3B1] bg-[#FAF2E1]/50 px-5 py-2 text-xs sm:text-sm font-semibold text-[#4A251B] transition-colors hover:border-[#B85035] hover:bg-[#FAF2E1] hover:text-[#B85035] cursor-pointer"
                        >
                          <span>
                            {isExpanded
                              ? `Ver menos de ${section.title}`
                              : `Ver mais (${section.items.length} produtos)`}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </section>
                  );
                })}
              </>
            ) : (
              /* Single Selected Category Grid */
              <section aria-label={activeCategoryLabel} className="space-y-4">
                <div className="text-center">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                    {activeCategoryLabel}
                  </h2>
                  <span
                    className="mx-auto mt-1.5 block h-[3px] w-10 rounded-full bg-[#D27556]"
                    aria-hidden="true"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpenDetails={(prod, color) =>
                        setSelectedProductState({ product: prod, colorName: color })
                      }
                      onQuickAdd={handleQuickAdd}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Store Delivery & Pickup Info Box */}
          <div className="pt-2 max-w-2xl mx-auto">
            <StoreInfoBox onOpenSizeGuide={() => setSizeGuideOpen(true)} />
          </div>
        </div>
      </main>

      <Footer />

      {/* Floating Transparent WhatsApp Icon (exact image, no light box background) */}
      {!anyModalOpen && (
        <a
          href={floatingWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Falar pelo WhatsApp com a Presente Afeto Kids"
          className="fixed bottom-5 right-5 z-40 block h-14 w-14 bg-transparent transition-transform duration-200 hover:scale-105"
        >
          <img
            src="/assets/brand/whatsapp-icon.png"
            alt="WhatsApp"
            className="h-full w-full object-contain drop-shadow-md"
            draggable={false}
          />
        </a>
      )}

      {/* Feedback Toast with direct Continuar action when bag has items */}
      {toastMessage && !cartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 z-[70] -translate-x-1/2 flex items-center gap-2.5 rounded-full bg-gray-900 px-4 py-2 text-xs font-semibold text-white shadow-lg whitespace-nowrap"
        >
          <span>{toastMessage}</span>
          {totalCount > 0 && !selectedProductState && (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setCartInitialStep('address');
                setCartOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#1BA94C] px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-[#169140] cursor-pointer"
            >
              <span>Continuar</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={selectedProductState?.product ?? null}
        initialColorName={selectedProductState?.colorName}
        relatedProducts={relatedProducts}
        onClose={() => setSelectedProductState(null)}
        onAddToCart={handleAddToCart}
        onContinueToCheckout={handleContinueToCheckoutFromModal}
        onSelectRelated={(prod, color) =>
          setSelectedProductState({ product: prod, colorName: color })
        }
        onQuickAddRelated={handleQuickAdd}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
      />

      <CartDrawer
        open={cartOpen}
        initialStep={cartInitialStep}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
      />

      <NavDrawer
        open={navOpen}
        activeCategory={activeCategory}
        onClose={() => setNavOpen(false)}
        onSelectCategory={handleSelectCategory}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />

      <GiftFinderModal
        open={giftFinderOpen}
        onClose={() => setGiftFinderOpen(false)}
        onSelectGiftOption={handleSelectGiftOption}
      />

      <AdminPanelModal
        open={adminOpen}
        products={products}
        onClose={() => setAdminOpen(false)}
        onSaveProduct={handleSaveProduct}
        onDeleteProduct={handleDeleteProduct}
        onResetCatalog={handleResetCatalog}
      />
    </div>
  );
}
