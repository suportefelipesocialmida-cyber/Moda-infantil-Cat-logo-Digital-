import { CATEGORIES, PRODUCTS } from '../data/catalog';
import type { CategoryId, ColorOption, Product } from '../types/catalog';

const CATALOG_STORAGE_KEY = 'presente_afeto_kids_catalog_v2';

export interface ProductDraft {
  id?: string;
  title: string;
  categoryId: Exclude<CategoryId, 'todos'>;
  description: string;
  unitPrice: number | null;
  colors: ColorOption[];
  sizes: string[];
  imageUrl?: string;
  bestSeller?: boolean;
}

function getCategoryLabel(categoryId: Exclude<CategoryId, 'todos'>): string {
  return (
    CATEGORIES.find((c) => c.id === categoryId)?.label ?? 'Roupas'
  );
}

export function loadCatalogProducts(defaultProducts: Product[] = PRODUCTS): Product[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return defaultProducts;
  }
  try {
    const raw = window.localStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) {
      return defaultProducts;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return defaultProducts;
    }
    return parsed as Product[];
  } catch {
    return defaultProducts;
  }
}

export function saveCatalogProducts(products: Product[]): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(products));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearCatalogStorage(): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.removeItem(CATALOG_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function formatProductPriceLabels(unitPrice: number | null): {
  priceLabel: string;
  stickyPriceLabel: string;
} {
  if (unitPrice === null || !Number.isFinite(unitPrice) || unitPrice <= 0) {
    return {
      priceLabel: 'Consulte o valor',
      stickyPriceLabel: 'Consulte',
    };
  }
  const formatted = unitPrice.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
  return {
    priceLabel: formatted,
    stickyPriceLabel: formatted,
  };
}

export function upsertCatalogProduct(
  current: Product[],
  draft: ProductDraft,
): Product[] {
  const cleanTitle = draft.title.trim();
  const cleanDesc = draft.description.trim();
  const cleanSizes = draft.sizes
    .map((s) => s.trim())
    .filter(Boolean);
  const cleanColors = draft.colors
    .filter((c) => c.name.trim().length > 0)
    .map((c) => ({
      name: c.name.trim(),
      hex: c.hex || '#E61573',
      ...(c.imageUrl?.trim() ? { imageUrl: c.imageUrl.trim() } : {}),
    }));

  const resolvedSizes = cleanSizes.length > 0 ? cleanSizes : ['Único'];
  const resolvedColors =
    cleanColors.length > 0 ? cleanColors : [{ name: 'Padrão', hex: '#E61573' }];
  const { priceLabel, stickyPriceLabel } = formatProductPriceLabels(draft.unitPrice);
  const categoryLabel = getCategoryLabel(draft.categoryId);

  if (draft.id) {
    const exists = current.some((p) => p.id === draft.id);
    if (exists) {
      return current.map((p) =>
        p.id === draft.id
          ? {
              ...p,
              title: cleanTitle,
              categoryId: draft.categoryId,
              categoryLabel,
              description: cleanDesc || p.description,
              unitPrice: draft.unitPrice,
              priceLabel,
              stickyPriceLabel,
              colors: resolvedColors,
              sizes: resolvedSizes,
              imageUrl: draft.imageUrl?.trim() ? draft.imageUrl.trim() : undefined,
              bestSeller: Boolean(draft.bestSeller),
            }
          : p,
      );
    }
  }

  const slug = cleanTitle
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const newId = `${slug || 'produto'}-${Date.now().toString(36)}`;
  const skuNum = 500 + current.length + 1;

  const created: Product = {
    id: newId,
    sku: `AFK-${skuNum}`,
    brand: 'PRESENTE AFETO KIDS',
    title: cleanTitle,
    categoryId: draft.categoryId,
    categoryLabel,
    description: cleanDesc || 'Produto selecionado com carinho pela Presente Afeto Kids.',
    detailsText: cleanDesc || 'Peça de alta qualidade selecionada pela Presente Afeto Kids.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra.',
    unitPrice: draft.unitPrice,
    priceLabel,
    stickyPriceLabel,
    colors: resolvedColors,
    sizes: resolvedSizes,
    bestSeller: Boolean(draft.bestSeller),
    giftTag:
      draft.categoryId === 'kits'
        ? 'maternidade'
        : draft.categoryId === 'vestidos'
        ? 'festas'
        : draft.categoryId === 'buba'
        ? 'buba-passeio'
        : draft.categoryId === 'enxoval'
        ? 'banho'
        : 'dia-a-dia',
    illustration: 'shortinho-moletinho',
    imageUrl: draft.imageUrl?.trim() ? draft.imageUrl.trim() : undefined,
  };

  return [created, ...current];
}

export function removeCatalogProduct(current: Product[], productId: string): Product[] {
  return current.filter((p) => p.id !== productId);
}
