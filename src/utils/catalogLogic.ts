import { STORE_INFO } from '../data/catalog';
import type {
  CartItem,
  CategoryId,
  CepLookupResult,
  CheckoutOrderDetails,
  GiftOccasionId,
  PaymentMethodId,
  Product,
  ShippingResult,
} from '../types/catalog';

export function formatBrl(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterProducts(
  products: Product[],
  activeCategory: CategoryId,
  searchQuery: string,
  giftFilter: GiftOccasionId = 'all',
): Product[] {
  const normalizedQuery = normalizeText(searchQuery);

  return products.filter((product) => {
    if (!normalizedQuery && activeCategory !== 'todos' && product.categoryId !== activeCategory) {
      return false;
    }

    if (giftFilter !== 'all' && product.giftTag !== giftFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchable = normalizeText(
      `${product.title} ${product.description} ${product.categoryLabel} ${product.sku} ${product.colors
        .map((c) => c.name)
        .join(' ')}`,
    );

    return searchable.includes(normalizedQuery);
  });
}

export function getCategoryPreview<T>(
  items: T[],
  expanded: boolean,
  previewLimit = 4,
): {
  visibleItems: T[];
  hasMoreDesktop: boolean;
  hasMoreMobile: boolean;
  totalCount: number;
} {
  if (expanded) {
    return {
      visibleItems: items,
      hasMoreDesktop: items.length > previewLimit,
      hasMoreMobile: items.length > 2,
      totalCount: items.length,
    };
  }
  return {
    visibleItems: items.slice(0, previewLimit),
    hasMoreDesktop: items.length > previewLimit,
    hasMoreMobile: items.length > 2,
    totalCount: items.length,
  };
}

export function resolveProductImage(
  product: Product,
  colorName?: string,
): string | undefined {
  if (colorName) {
    const matched = product.colors.find(
      (c) => normalizeText(c.name) === normalizeText(colorName),
    );
    if (matched?.imageUrl) {
      return matched.imageUrl;
    }
  }
  const firstColorWithImage = product.colors.find((c) => Boolean(c.imageUrl));
  return product.imageUrl ?? firstColorWithImage?.imageUrl;
}

export function maskCep(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) {
    return digits;
  }
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function maskPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function calculateShippingByCep(rawCep: string): ShippingResult | null {
  const digits = rawCep.replace(/\D/g, '');
  if (digits.length !== 8) {
    return null;
  }

  const formattedCep = `${digits.slice(0, 5)}-${digits.slice(5)}`;
  const prefix2 = Number(digits.slice(0, 2));

  // Aparecida de Goiânia / Goiânia e Região Metropolitana (CEPs 74xxx)
  if (prefix2 === 74) {
    return {
      cep: formattedCep,
      regionLabel: 'Aparecida de Goiânia / Goiânia e Região - GO',
      options: [
        {
          id: 'same-day',
          label: 'Entrega no mesmo dia (Motoboy)',
          eta: 'Hoje, em até 4h úteis',
          priceText: 'R$ 12,00',
        },
        {
          id: 'pickup',
          label: `Retirar na loja (${STORE_INFO.address})`,
          eta: 'Pronto em até 2h',
          priceText: 'Grátis',
        },
      ],
    };
  }

  // Interior de Goiás / Centro-Oeste (70xxx-76xxx)
  if (prefix2 >= 70 && prefix2 <= 76) {
    return {
      cep: formattedCep,
      regionLabel: 'Centro-Oeste / Goiás',
      options: [
        {
          id: 'sedex',
          label: 'SEDEX Express',
          eta: '2 a 3 dias úteis',
          priceText: 'R$ 24,90',
        },
        {
          id: 'pac',
          label: 'PAC Correios',
          eta: '4 a 6 dias úteis',
          priceText: 'R$ 16,50',
        },
      ],
    };
  }

  // Demais regiões do Brasil
  return {
    cep: formattedCep,
    regionLabel: 'Entrega Nacional (Correios)',
    options: [
      {
        id: 'sedex',
        label: 'SEDEX Express',
        eta: '3 a 5 dias úteis',
        priceText: 'R$ 36,90',
      },
      {
        id: 'pac',
        label: 'PAC Correios',
        eta: '6 a 10 dias úteis',
        priceText: 'R$ 22,90',
      },
    ],
  };
}

export async function fetchAddressByCep(rawCep: string): Promise<CepLookupResult | null> {
  const digits = rawCep.replace(/\D/g, '');
  if (digits.length !== 8) {
    return null;
  }

  const formatted = `${digits.slice(0, 5)}-${digits.slice(5)}`;
  const fallback = calculateShippingByCep(digits);

  try {
    const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
    if (res.ok) {
      const data = (await res.json()) as {
        erro?: boolean;
        logradouro?: string;
        bairro?: string;
        localidade?: string;
        uf?: string;
      };
      if (!data.erro) {
        const cityState =
          data.localidade && data.uf
            ? `${data.localidade} - ${data.uf}`
            : fallback?.regionLabel ?? '';
        return {
          cep: formatted,
          street: data.logradouro ?? '',
          neighborhood: data.bairro ?? '',
          cityState,
          fromApi: true,
        };
      }
    }
  } catch {
    // Fallback below when offline or API unreachable
  }

  if (!fallback) return null;
  return {
    cep: formatted,
    street: '',
    neighborhood: '',
    cityState: fallback.regionLabel,
    fromApi: false,
  };
}

export function makeCartItemKey(
  productId: string,
  colorName: string,
  size: string,
): string {
  return `${productId}__${colorName}__${size}`;
}

export function getCartTotals(items: CartItem[]): {
  totalCount: number;
  knownSubtotal: number;
  hasConsultItems: boolean;
} {
  let totalCount = 0;
  let knownSubtotal = 0;
  let hasConsultItems = false;

  for (const item of items) {
    totalCount += item.quantity;
    if (item.unitPrice !== null) {
      knownSubtotal += item.unitPrice * item.quantity;
    } else {
      hasConsultItems = true;
    }
  }

  return { totalCount, knownSubtotal, hasConsultItems };
}

export function buildWhatsAppInquiryUrl(message: string): string {
  return `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function getPaymentMethodLabel(method: PaymentMethodId): string {
  switch (method) {
    case 'pix':
      return 'Pix';
    case 'credito':
      return 'Cartão de Crédito';
    case 'debito':
      return 'Cartão de Débito';
    case 'dinheiro':
      return 'Dinheiro';
  }
}

export function buildWhatsAppCartMessage(
  items: CartItem[],
  deliveryMode: 'retirada' | 'entrega',
): string {
  if (items.length === 0) {
    return 'Olá! Gostaria de falar com uma vendedora da Presente Afeto Kids.';
  }

  const lines = items.map((item, idx) => {
    const priceInfo =
      item.unitPrice !== null
        ? formatBrl(item.unitPrice * item.quantity)
        : 'Consulte o valor';
    return `${idx + 1}. ${item.title} (${item.sku}) — Cor: ${item.colorName} | Tam: ${item.size} | Qtd: ${item.quantity} (${priceInfo})`;
  });

  const { knownSubtotal, hasConsultItems } = getCartTotals(items);
  const deliveryLabel =
    deliveryMode === 'retirada'
      ? `Retirar na loja (${STORE_INFO.address})`
      : 'Entrega em domicílio';

  const summaryLine = hasConsultItems
    ? `Subtotal dos itens com preço fixo: ${formatBrl(knownSubtotal)} (+ itens sob consulta)`
    : `Total estimado: ${formatBrl(knownSubtotal)}`;

  return [
    'Olá, Presente Afeto Kids! Gostaria de finalizar/consultar meu pedido:',
    '',
    ...lines,
    '',
    `Forma de recebimento: ${deliveryLabel}`,
    summaryLine,
  ].join('\n');
}

export function formatOrderWhatsAppMessage(
  items: CartItem[],
  details: CheckoutOrderDetails,
): string {
  const lines = items.map((item, idx) => {
    const priceInfo =
      item.unitPrice !== null
        ? formatBrl(item.unitPrice * item.quantity)
        : 'Consulte o valor';
    return `${idx + 1}. ${item.title} — Cor: ${item.colorName} | Tam: ${item.size} | Qtd: ${item.quantity} (${priceInfo})`;
  });

  const { knownSubtotal, hasConsultItems } = getCartTotals(items);
  const summaryLine = hasConsultItems
    ? `Subtotal com preço fixo: ${formatBrl(knownSubtotal)} (+ itens sob consulta)`
    : `Total estimado: ${formatBrl(knownSubtotal)}`;

  const paymentText =
    details.paymentMethod === 'dinheiro' && details.cashChangeFor.trim()
      ? `${getPaymentMethodLabel(details.paymentMethod)} (Troco para ${details.cashChangeFor.trim()})`
      : getPaymentMethodLabel(details.paymentMethod);

  const addressLines =
    details.deliveryMode === 'retirada'
      ? [
          `Recebimento: Retirar na loja (${STORE_INFO.address}, ${STORE_INFO.cityState})`,
        ]
      : [
          'Recebimento: Entrega em endereço',
          `CEP: ${details.cep}`,
          `Endereço: ${details.street}${details.quadra ? `, Qd. ${details.quadra}` : ''}${details.lote ? `, Lt. ${details.lote}` : ''}${details.numberComplement ? `, ${details.numberComplement}` : ''}`,
          `Bairro: ${details.neighborhood}${details.cityState ? ` — ${details.cityState}` : ''}`,
          ...(details.reference.trim() ? [`Referência: ${details.reference.trim()}`] : []),
        ];

  return [
    `✅ *Pedido Aprovado ${details.orderId}* — Presente Afeto Kids`,
    '',
    `Cliente: ${details.customerName}`,
    `WhatsApp: ${details.customerPhone}`,
    '',
    '*Itens do pedido:*',
    ...lines,
    '',
    ...addressLines,
    `Pagamento: ${paymentText}`,
    summaryLine,
  ].join('\n');
}
