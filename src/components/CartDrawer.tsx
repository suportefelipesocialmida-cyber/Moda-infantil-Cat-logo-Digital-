import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
  Loader2,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { STORE_INFO } from '../data/catalog';
import type {
  CartItem,
  CheckoutOrderDetails,
  PaymentMethodId,
  ShippingResult,
} from '../types/catalog';
import {
  buildWhatsAppInquiryUrl,
  calculateShippingByCep,
  fetchAddressByCep,
  formatBrl,
  formatOrderWhatsAppMessage,
  getCartTotals,
  getPaymentMethodLabel,
  maskCep,
  maskPhone,
} from '../utils/catalogLogic';
import { ProductIllustration } from './ProductIllustration';

export type CartStep = 'bag' | 'address' | 'payment' | 'approved';

interface CartDrawerProps {
  open: boolean;
  initialStep?: 'bag' | 'address';
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

interface ApprovedSnapshot {
  items: CartItem[];
  details: CheckoutOrderDetails;
  whatsappUrl: string;
}

const PAYMENT_OPTIONS: {
  id: PaymentMethodId;
  label: string;
  subtitle: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'pix', label: 'Pix', subtitle: 'Aprovação instantânea', Icon: QrCode },
  {
    id: 'credito',
    label: 'Cartão de Crédito',
    subtitle: 'Link de pagamento ou na entrega',
    Icon: CreditCard,
  },
  {
    id: 'debito',
    label: 'Cartão de Débito',
    subtitle: 'Maquininha na entrega ou loja',
    Icon: CreditCard,
  },
  {
    id: 'dinheiro',
    label: 'Dinheiro',
    subtitle: 'Pagamento na entrega ou retirada',
    Icon: Banknote,
  },
];

export function CartDrawer({
  open,
  initialStep = 'bag',
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<CartStep>(initialStep);
  const [deliveryMode, setDeliveryMode] = useState<'entrega' | 'retirada'>('entrega');

  // Customer & Delivery Address fields
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [quadra, setQuadra] = useState('');
  const [lote, setLote] = useState('');
  const [numberComplement, setNumberComplement] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [cityState, setCityState] = useState('');
  const [reference, setReference] = useState('');

  const [cepSearching, setCepSearching] = useState(false);
  const [cepFeedback, setCepFeedback] = useState<string | null>(null);
  const [shippingResult, setShippingResult] = useState<ShippingResult | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('pix');
  const [cashChangeFor, setCashChangeFor] = useState('');

  // Approved Screen & Auto-redirect to WhatsApp
  const [approvedSnapshot, setApprovedSnapshot] = useState<ApprovedSnapshot | null>(null);
  const [autoRedirectSeconds, setAutoRedirectSeconds] = useState<number | null>(null);
  const whatsappAutoLinkRef = useRef<HTMLAnchorElement>(null);
  const lastFetchedDigitsRef = useRef<string>('');

  // Sync step when drawer opens
  useEffect(() => {
    if (!open) return;
    if (approvedSnapshot && items.length === 0 && step === 'approved') {
      return;
    }
    setStep(items.length > 0 ? initialStep : 'bag');
    setAddressError(null);
  }, [open, initialStep]);

  // Automatic live CEP search as user types 8 digits (works in Bag and Address steps)
  const handleCepChange = (rawValue: string) => {
    const masked = maskCep(rawValue);
    setCep(masked);
    setAddressError(null);

    const digits = masked.replace(/\D/g, '');
    if (digits.length < 8) {
      lastFetchedDigitsRef.current = '';
      setShippingResult(null);
      setCepFeedback(null);
      return;
    }

    if (digits.length === 8 && lastFetchedDigitsRef.current !== digits) {
      lastFetchedDigitsRef.current = digits;
      const shipping = calculateShippingByCep(digits);
      setShippingResult(shipping);
      setCepSearching(true);
      setCepFeedback('Buscando endereço...');

      fetchAddressByCep(digits)
        .then((res) => {
          if (!res) {
            setCepFeedback('CEP não encontrado. Preencha o endereço manualmente.');
            return;
          }
          if (res.street) setStreet(res.street);
          if (res.neighborhood) setNeighborhood(res.neighborhood);
          if (res.cityState) setCityState(res.cityState);
          setCepFeedback(
            res.street
              ? `${res.street}${res.neighborhood ? `, ${res.neighborhood}` : ''} — ${res.cityState}`
              : `${res.cityState}`,
          );
        })
        .finally(() => {
          setCepSearching(false);
        });
    }
  };

  // Automatic WhatsApp redirect countdown when order is approved
  useEffect(() => {
    if (!open || step !== 'approved' || autoRedirectSeconds === null) return;
    if (autoRedirectSeconds <= 0) {
      whatsappAutoLinkRef.current?.click();
      setAutoRedirectSeconds(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setAutoRedirectSeconds((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [open, step, autoRedirectSeconds]);

  if (!open) return null;

  const { totalCount, knownSubtotal, hasConsultItems } = getCartTotals(items);

  const handleCloseDrawer = () => {
    if (step === 'approved') {
      setApprovedSnapshot(null);
      setAutoRedirectSeconds(null);
      setStep('bag');
    }
    onClose();
  };

  const handleValidateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setAddressError('Informe seu nome completo para continuar.');
      return;
    }
    const phoneDigits = customerPhone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      setAddressError('Informe um WhatsApp válido com DDD.');
      return;
    }

    if (deliveryMode === 'entrega') {
      const cepDigits = cep.replace(/\D/g, '');
      if (cepDigits.length !== 8) {
        setAddressError('Informe um CEP válido com 8 dígitos.');
        return;
      }
      if (!street.trim()) {
        setAddressError('Informe a rua ou avenida para entrega.');
        return;
      }
      if (!neighborhood.trim()) {
        setAddressError('Informe o bairro para entrega.');
        return;
      }
    }

    setAddressError(null);
    setStep('payment');
  };

  const handleConfirmOrder = () => {
    const orderCode = `#AFK-${Math.floor(1000 + Math.random() * 9000)}`;
    const details: CheckoutOrderDetails = {
      orderId: orderCode,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryMode,
      cep: cep.trim(),
      street: street.trim(),
      quadra: quadra.trim(),
      lote: lote.trim(),
      numberComplement: numberComplement.trim(),
      neighborhood: neighborhood.trim(),
      cityState: cityState.trim() || STORE_INFO.cityState,
      reference: reference.trim(),
      paymentMethod,
      cashChangeFor: cashChangeFor.trim(),
    };

    const orderItems = [...items];
    const message = formatOrderWhatsAppMessage(orderItems, details);
    const whatsappUrl = buildWhatsAppInquiryUrl(message);

    setApprovedSnapshot({
      items: orderItems,
      details,
      whatsappUrl,
    });
    setAutoRedirectSeconds(3);
    onClearCart();
    setStep('approved');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Sacola e finalização do pedido"
      onClick={handleCloseDrawer}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 shrink-0">
          <div className="flex items-center gap-2">
            {step === 'address' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Voltar para sacola"
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            {step === 'payment' && (
              <button
                type="button"
                onClick={() => setStep('address')}
                aria-label="Voltar para endereço"
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <ShoppingBag className="h-5 w-5 text-[#B85035]" />
            <h2 className="text-base font-bold text-[#2B1D17]">
              {step === 'bag' && `Sua sacola (${totalCount})`}
              {step === 'address' && 'Endereço para entrega'}
              {step === 'payment' && 'Opção de pagamento'}
              {step === 'approved' && 'Pedido aprovado'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Fechar sacola"
            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-600 hover:bg-[#FAF2E1] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Indicator */}
        {step !== 'approved' && items.length > 0 && (
          <div className="grid grid-cols-3 border-b border-[#E6D3B1] bg-[#FAF2E1]/80 px-5 py-2 text-[11px] font-semibold text-center shrink-0">
            <span className={step === 'bag' ? 'text-[#B85035]' : 'text-[#1BA94C]'}>
              1. Sacola
            </span>
            <span
              className={
                step === 'address'
                  ? 'text-[#B85035]'
                  : step === 'payment'
                  ? 'text-[#1BA94C]'
                  : 'text-gray-400'
              }
            >
              2. Endereço
            </span>
            <span className={step === 'payment' ? 'text-[#B85035]' : 'text-gray-400'}>
              3. Pagamento
            </span>
          </div>
        )}

        {/* STEP 1: BAG */}
        {step === 'bag' && (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center px-6 py-12">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400 mb-3">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <p className="text-sm font-semibold text-gray-900">
                    Sua sacola está vazia
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Adicione kits, roupinhas ou itens de enxoval para escolher a entrega e finalizar seu pedido.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="mt-5 rounded-lg bg-[#B85035] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9E4129] cursor-pointer"
                  >
                    Explorar catálogo
                  </button>
                </div>
              ) : (
                <>
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex gap-3 rounded-xl border border-gray-200 p-3 bg-white"
                    >
                      <div className="h-16 w-16 shrink-0 rounded-lg border border-gray-100 bg-white p-1 flex items-center justify-center">
                        <ProductIllustration
                          illustration={item.illustration}
                          imageUrl={item.imageUrl}
                          colorHex={item.colorHex}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="flex flex-1 flex-col min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xs sm:text-sm font-bold text-gray-900 leading-snug">
                            {item.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remover ${item.title}`}
                            className="text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Cor: {item.colorName} · Tam: {item.size}
                        </p>

                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-900 tabular-nums">
                            {item.unitPrice !== null
                              ? formatBrl(item.unitPrice * item.quantity)
                              : item.priceLabel}
                          </span>

                          <div className="inline-flex items-center rounded-lg border border-gray-300">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, -1)}
                              aria-label={`Diminuir quantidade de ${item.title}`}
                              className="flex h-7 w-7 items-center justify-center text-gray-700 hover:bg-gray-50 cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, 1)}
                              aria-label={`Aumentar quantidade de ${item.title}`}
                              className="flex h-7 w-7 items-center justify-center text-gray-700 hover:bg-gray-50 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Live CEP auto-lookup right inside the Bag */}
                  <div className="rounded-xl border border-[#E6D3B1] bg-[#FAF2E1]/75 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="bag-cep-input"
                        className="text-xs font-bold text-[#2B1D17] flex items-center gap-1.5"
                      >
                        <Truck className="h-3.5 w-3.5 text-[#B85035]" />
                        <span>Digite seu CEP (busca automática)</span>
                      </label>
                      {cepSearching && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#B85035]" />
                      )}
                    </div>

                    <input
                      id="bag-cep-input"
                      type="text"
                      inputMode="numeric"
                      value={cep}
                      onChange={(e) => handleCepChange(e.target.value)}
                      placeholder="00000-000"
                      aria-label="CEP na sacola"
                      className="w-full rounded-lg border border-[#E6D3B1] bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#B85035] focus:outline-none tabular-nums"
                    />

                    {cepFeedback && (
                      <p className="text-[11px] font-medium text-[#9E4129]">
                        {cepFeedback}
                      </p>
                    )}

                    {shippingResult && (
                      <div className="space-y-1.5 pt-1 border-t border-[#E6D3B1]">
                        {shippingResult.options.map((opt) => (
                          <div
                            key={opt.id}
                            className="flex items-center justify-between text-[11px]"
                          >
                            <span className="text-gray-700">
                              {opt.label} ({opt.eta})
                            </span>
                            <span className="font-bold text-[#B85035] tabular-nums">
                              {opt.priceText}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#E6D3B1] bg-[#FAF2E1]/65 p-4 space-y-3 shrink-0">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryMode('entrega')}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      deliveryMode === 'entrega'
                        ? 'border-[#B85035] bg-[#B85035] text-white'
                        : 'border-[#E6D3B1] bg-white text-[#4A251B]'
                    }`}
                  >
                    Entrega em casa
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMode('retirada')}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      deliveryMode === 'retirada'
                        ? 'border-[#B85035] bg-[#B85035] text-white'
                        : 'border-[#E6D3B1] bg-white text-[#4A251B]'
                    }`}
                  >
                    Retirar na loja
                  </button>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-700">Resumo</span>
                  <span className="font-bold text-gray-900 tabular-nums">
                    {knownSubtotal > 0 ? formatBrl(knownSubtotal) : 'Sob consulta'}
                    {hasConsultItems && knownSubtotal > 0 ? ' + itens sob consulta' : ''}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('address')}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#B85035] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#9E4129] transition-colors cursor-pointer"
                >
                  <span>Continuar</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onClearCart}
                  className="w-full text-center text-xs text-gray-500 hover:text-gray-800 underline cursor-pointer"
                >
                  Limpar sacola
                </button>
              </div>
            )}
          </>
        )}

        {/* STEP 2: DELIVERY ADDRESS */}
        {step === 'address' && (
          <form onSubmit={handleValidateAddress} className="flex flex-1 flex-col min-h-0">
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDeliveryMode('entrega');
                    setAddressError(null);
                  }}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    deliveryMode === 'entrega'
                      ? 'border-[#B85035] bg-[#B85035] text-white'
                      : 'border-[#E6D3B1] bg-white text-[#4A251B]'
                  }`}
                >
                  Entrega em casa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeliveryMode('retirada');
                    setAddressError(null);
                  }}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    deliveryMode === 'retirada'
                      ? 'border-[#B85035] bg-[#B85035] text-white'
                      : 'border-[#E6D3B1] bg-white text-[#4A251B]'
                  }`}
                >
                  Retirar na loja
                </button>
              </div>

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-gray-700 mb-1"
                >
                  Nome completo *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setAddressError(null);
                  }}
                  placeholder="Seu nome completo"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-semibold text-gray-700 mb-1"
                >
                  WhatsApp para contato *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  inputMode="numeric"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(maskPhone(e.target.value));
                    setAddressError(null);
                  }}
                  placeholder="(62) 99999-9999"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none tabular-nums"
                />
              </div>

              {deliveryMode === 'retirada' ? (
                <div className="rounded-xl border border-[#E6D3B1] bg-[#FAF2E1]/80 p-3.5 text-xs text-gray-700 space-y-1">
                  <p className="font-bold text-[#9E4129] flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    <span>Retirada gratuita na loja</span>
                  </p>
                  <p>{STORE_INFO.address}</p>
                  <p>{STORE_INFO.cityState}</p>
                </div>
              ) : (
                <>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="checkout-cep"
                        className="text-xs font-semibold text-gray-700"
                      >
                        CEP * (busca automática ao digitar)
                      </label>
                      {cepSearching && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#B85035]">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          Buscando...
                        </span>
                      )}
                    </div>
                    <input
                      id="checkout-cep"
                      type="text"
                      inputMode="numeric"
                      value={cep}
                      onChange={(e) => handleCepChange(e.target.value)}
                      placeholder="00000-000"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-street"
                      className="block text-xs font-semibold text-gray-700 mb-1"
                    >
                      Rua / Avenida *
                    </label>
                    <input
                      id="checkout-street"
                      type="text"
                      value={street}
                      onChange={(e) => {
                        setStreet(e.target.value);
                        setAddressError(null);
                      }}
                      placeholder="Ex: Av. Independência"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="checkout-quadra"
                        className="block text-xs font-semibold text-gray-700 mb-1"
                      >
                        Quadra
                      </label>
                      <input
                        id="checkout-quadra"
                        type="text"
                        value={quadra}
                        onChange={(e) => setQuadra(e.target.value)}
                        placeholder="Ex: 39"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="checkout-lote"
                        className="block text-xs font-semibold text-gray-700 mb-1"
                      >
                        Lote
                      </label>
                      <input
                        id="checkout-lote"
                        type="text"
                        value={lote}
                        onChange={(e) => setLote(e.target.value)}
                        placeholder="Ex: 18"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="checkout-number"
                        className="block text-xs font-semibold text-gray-700 mb-1"
                      >
                        Número / Casa / Apto
                      </label>
                      <input
                        id="checkout-number"
                        type="text"
                        value={numberComplement}
                        onChange={(e) => setNumberComplement(e.target.value)}
                        placeholder="Ex: Casa 02"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="checkout-neighborhood"
                        className="block text-xs font-semibold text-gray-700 mb-1"
                      >
                        Bairro *
                      </label>
                      <input
                        id="checkout-neighborhood"
                        type="text"
                        value={neighborhood}
                        onChange={(e) => {
                          setNeighborhood(e.target.value);
                          setAddressError(null);
                        }}
                        placeholder="Ex: Independência"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-city"
                      className="block text-xs font-semibold text-gray-700 mb-1"
                    >
                      Cidade / UF
                    </label>
                    <input
                      id="checkout-city"
                      type="text"
                      value={cityState}
                      onChange={(e) => setCityState(e.target.value)}
                      placeholder="Ex: Aparecida de Goiânia - GO"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-reference"
                      className="block text-xs font-semibold text-gray-700 mb-1"
                    >
                      Ponto de referência (opcional)
                    </label>
                    <input
                      id="checkout-reference"
                      type="text"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="Ex: Próximo ao supermercado"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none"
                    />
                  </div>
                </>
              )}

              {addressError && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-semibold text-red-700"
                >
                  {addressError}
                </p>
              )}
            </div>

            <div className="border-t border-[#E6D3B1] bg-[#FAF2E1]/65 p-4 shrink-0">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#B85035] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#9E4129] transition-colors cursor-pointer"
              >
                <span>Continuar para pagamento</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: PAYMENT OPTIONS */}
        {step === 'payment' && (
          <div className="flex flex-1 flex-col min-h-0">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <p className="text-xs text-gray-600">
                Escolha como deseja pagar o seu pedido:
              </p>

              <div className="space-y-2.5">
                {PAYMENT_OPTIONS.map(({ id, label, subtitle, Icon }) => {
                  const selected = paymentMethod === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id)}
                      className={`flex w-full items-center gap-3 rounded-xl border-2 p-3.5 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#B85035] bg-[#FAF2E1]/80'
                          : 'border-gray-200 bg-white hover:border-[#E6D3B1]'
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                          selected
                            ? 'bg-[#B85035] text-white'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900">{label}</p>
                        <p className="text-xs text-gray-500">{subtitle}</p>
                      </div>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-[#B85035] bg-[#B85035] text-white'
                            : 'border-gray-300'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === 'dinheiro' && (
                <div>
                  <label
                    htmlFor="checkout-change"
                    className="block text-xs font-semibold text-gray-700 mb-1"
                  >
                    Precisa de troco para quanto? (opcional)
                  </label>
                  <input
                    id="checkout-change"
                    type="text"
                    value={cashChangeFor}
                    onChange={(e) => setCashChangeFor(e.target.value)}
                    placeholder="Ex: R$ 100,00"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none"
                  />
                </div>
              )}

              {/* Order review summary */}
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-xs space-y-1.5">
                <p className="font-bold text-gray-900">Resumo do pedido</p>
                <p className="text-gray-600">
                  {totalCount} {totalCount === 1 ? 'item' : 'itens'} ·{' '}
                  {knownSubtotal > 0 ? formatBrl(knownSubtotal) : 'Sob consulta'}
                  {hasConsultItems && knownSubtotal > 0 ? ' + itens sob consulta' : ''}
                </p>
                <p className="text-gray-600">
                  {deliveryMode === 'retirada'
                    ? `Retirar na loja (${STORE_INFO.address})`
                    : `${street}${quadra ? `, Qd. ${quadra}` : ''}${lote ? `, Lt. ${lote}` : ''} — ${neighborhood} (${cep})`}
                </p>
              </div>
            </div>

            <div className="border-t border-gray-200 bg-gray-50 p-4 shrink-0">
              <button
                type="button"
                onClick={handleConfirmOrder}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1BA94C] py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#169140] transition-colors cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>Finalizar pedido</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: ORDER APPROVED + AUTO WHATSAPP REDIRECT */}
        {step === 'approved' && approvedSnapshot && (
          <div className="flex flex-1 flex-col items-center justify-between overflow-y-auto p-6 text-center">
            <div className="w-full space-y-4 my-auto">
              {/* Green Circle with White Checkmark ("verde com v") */}
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#1BA94C] text-white shadow-lg ring-8 ring-emerald-100">
                <Check className="h-12 w-12 stroke-[3]" />
              </div>

              <div className="space-y-1">
                <span className="inline-block rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-[#0B533C] tabular-nums">
                  {approvedSnapshot.details.orderId}
                </span>
                <h3 className="text-2xl font-extrabold text-[#1BA94C]">
                  Pedido aprovado!
                </h3>
                <p className="text-xs sm:text-sm text-gray-600">
                  Obrigado pela preferência,{' '}
                  <strong className="text-gray-900">
                    {approvedSnapshot.details.customerName}
                  </strong>
                  !
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-left text-xs space-y-1.5 text-gray-700">
                <p>
                  <strong className="text-gray-900">Pagamento:</strong>{' '}
                  {getPaymentMethodLabel(approvedSnapshot.details.paymentMethod)}
                  {approvedSnapshot.details.paymentMethod === 'dinheiro' &&
                  approvedSnapshot.details.cashChangeFor
                    ? ` (Troco para ${approvedSnapshot.details.cashChangeFor})`
                    : ''}
                </p>
                {approvedSnapshot.details.deliveryMode === 'retirada' ? (
                  <p>
                    <strong className="text-gray-900">Retirada:</strong> {STORE_INFO.address}
                  </p>
                ) : (
                  <p>
                    <strong className="text-gray-900">Entrega:</strong>{' '}
                    {approvedSnapshot.details.street}
                    {approvedSnapshot.details.quadra
                      ? `, Qd. ${approvedSnapshot.details.quadra}`
                      : ''}
                    {approvedSnapshot.details.lote
                      ? `, Lt. ${approvedSnapshot.details.lote}`
                      : ''}
                    {approvedSnapshot.details.numberComplement
                      ? `, ${approvedSnapshot.details.numberComplement}`
                      : ''}{' '}
                    — {approvedSnapshot.details.neighborhood} (CEP {approvedSnapshot.details.cep})
                  </p>
                )}
              </div>

              {autoRedirectSeconds !== null && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-emerald-700">
                    Direcionando automaticamente para o WhatsApp em {autoRedirectSeconds}s...
                  </p>
                  <button
                    type="button"
                    onClick={() => setAutoRedirectSeconds(null)}
                    className="text-[11px] text-gray-500 underline cursor-pointer"
                  >
                    Cancelar direcionamento automático
                  </button>
                </div>
              )}

              <div className="space-y-2.5 pt-1">
                <a
                  ref={whatsappAutoLinkRef}
                  href={approvedSnapshot.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1BA94C] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#169140] transition-colors"
                >
                  <img
                    src="/assets/brand/whatsapp-icon.png"
                    alt=""
                    aria-hidden="true"
                    className="h-5 w-5 object-contain"
                  />
                  <span>Enviar pedido no WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  className="w-full rounded-full border border-gray-300 bg-white py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Continuar navegando na loja
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
