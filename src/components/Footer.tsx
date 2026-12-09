import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PAYMENT_METHODS, STORE_INFO } from '../data/catalog';
import { buildWhatsAppInquiryUrl } from '../utils/catalogLogic';

export function Footer() {
  const [institutionalOpen, setInstitutionalOpen] = useState(false);

  const whatsappUrl = buildWhatsAppInquiryUrl(
    'Olá! Gostaria de falar com uma vendedora da Presente Afeto Kids.',
  );

  return (
    <footer className="mt-8 bg-[#FAF2E1]/55 border-t border-[#E6D3B1]">
      {/* Top warm espresso-terracotta CTA bar matching logo warmth */}
      <div className="bg-[#4A251B] text-[#FFF8EE]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[#FFF8EE] hover:text-[#F3E5C8] transition-colors"
          >
            Fale com uma vendedora
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Institutional Accordion */}
        <div className="border-b border-[#E6D3B1]">
          <button
            type="button"
            aria-expanded={institutionalOpen}
            onClick={() => setInstitutionalOpen((prev) => !prev)}
            className="flex w-full items-center justify-between py-4 text-left text-sm font-medium text-gray-800 cursor-pointer"
          >
            <span>Institucional</span>
            <ChevronDown
              className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${
                institutionalOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {institutionalOpen && (
            <div className="pb-4 text-xs sm:text-sm leading-relaxed text-gray-600 space-y-2">
              <p>
                A <strong className="text-gray-800">Presente Afeto Kids</strong> trabalha com enxoval,
                infantil, baby e juvenil com carinho, qualidade e preços especiais em Aparecida de
                Goiânia - GO.
              </p>
              <p>
                Retirada gratuita na loja física ou entrega no mesmo dia em Aparecida de Goiânia,
                Goiânia e região.
              </p>
            </div>
          )}
        </div>

        {/* Footer Info Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 text-sm text-gray-700">
          <div className="space-y-1.5">
            <h3 className="font-bold text-gray-900">Atendimento</h3>
            <div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 text-gray-800 hover:text-[#B85035]"
              >
                WhatsApp das vendedoras
              </a>
            </div>
            <p>
              Telefone:{' '}
              <a
                href={`tel:+${STORE_INFO.whatsappNumber}`}
                className="underline underline-offset-2 text-gray-800 hover:text-[#B85035] tabular-nums"
              >
                {STORE_INFO.phoneDisplay}
              </a>
            </p>
            <p className="text-gray-600 pt-1">{STORE_INFO.weekdayHours}</p>
            <p className="text-gray-600">{STORE_INFO.saturdayHours}</p>
            <p className="pt-1">
              <a
                href={`mailto:${STORE_INFO.email}`}
                className="text-gray-600 hover:text-gray-900 underline underline-offset-2"
              >
                {STORE_INFO.email}
              </a>
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-bold text-gray-900">Loja física</h3>
            <p className="text-gray-700">{STORE_INFO.address}</p>
            <p className="text-gray-700">{STORE_INFO.cityState}</p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-gray-900">Siga a Presente Afeto Kids</h3>
            <div>
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 text-gray-800 hover:text-[#B85035]"
              >
                Instagram {STORE_INFO.instagramHandle}
              </a>
            </div>
          </div>
        </div>

        {/* Payment Method Brand Icons */}
        <div className="pb-6 space-y-2">
          <p className="text-xs font-semibold text-[#52372C]">Formas de pagamento</p>
          <div className="flex flex-wrap items-center gap-2.5" aria-label="Formas de pagamento aceitas">
            {PAYMENT_METHODS.map((method) => (
              <PaymentBrandIcon key={method} method={method} />
            ))}
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-[#E6D3B1] py-5 text-center text-xs text-[#725144]">
          © 2026 Presente Afeto Kids
        </div>
      </div>
    </footer>
  );
}

function PaymentBrandIcon({ method }: { method: string }) {
  switch (method) {
    case 'Amex':
      return (
        <span
          role="img"
          aria-label="American Express"
          title="American Express"
          className="inline-flex h-8 w-[52px] items-center justify-center rounded-md border border-[#E6D3B1] bg-[#006FCF] shadow-2xs overflow-hidden"
        >
          <svg viewBox="0 0 52 32" className="h-full w-full" aria-hidden="true">
            <rect width="52" height="32" fill="#006FCF" />
            <path d="M0 24 L52 14 L52 32 L0 32 Z" fill="#0057A8" opacity="0.45" />
            <text
              x="26"
              y="19.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="Arial, Helvetica, sans-serif"
              fontWeight="900"
              fontSize="10.5"
              letterSpacing="0.5"
            >
              AMEX
            </text>
          </svg>
        </span>
      );

    case 'Elo':
      return (
        <span
          role="img"
          aria-label="Elo"
          title="Elo"
          className="inline-flex h-8 w-[52px] items-center justify-center rounded-md border border-[#E6D3B1] bg-[#141414] shadow-2xs overflow-hidden"
        >
          <svg viewBox="0 0 52 32" className="h-full w-full" aria-hidden="true">
            <rect width="52" height="32" fill="#141414" />
            {/* Elo colorful 3-segment arc + wordmark */}
            <circle cx="15" cy="16" r="6.2" fill="none" stroke="#FFCB05" strokeWidth="2.8" strokeDasharray="12 28" strokeDashoffset="0" />
            <circle cx="15" cy="16" r="6.2" fill="none" stroke="#00A4E0" strokeWidth="2.8" strokeDasharray="12 28" strokeDashoffset="-13" />
            <circle cx="15" cy="16" r="6.2" fill="none" stroke="#EF4123" strokeWidth="2.8" strokeDasharray="12 28" strokeDashoffset="-26" />
            <text
              x="34"
              y="20"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="Arial, Helvetica, sans-serif"
              fontWeight="800"
              fontSize="12"
            >
              elo
            </text>
          </svg>
        </span>
      );

    case 'Hipercard':
      return (
        <span
          role="img"
          aria-label="Hipercard"
          title="Hipercard"
          className="inline-flex h-8 w-[52px] items-center justify-center rounded-md border border-[#E6D3B1] bg-[#B3131B] shadow-2xs overflow-hidden"
        >
          <svg viewBox="0 0 52 32" className="h-full w-full" aria-hidden="true">
            <rect width="52" height="32" fill="#B3131B" />
            <path d="M0 0 H52 V7 C35 12 17 12 0 7 Z" fill="#8C0D14" />
            <text
              x="26"
              y="19.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="Georgia, serif"
              fontStyle="italic"
              fontWeight="700"
              fontSize="9.2"
            >
              Hipercard
            </text>
          </svg>
        </span>
      );

    case 'Mastercard':
      return (
        <span
          role="img"
          aria-label="Mastercard"
          title="Mastercard"
          className="inline-flex h-8 w-[52px] items-center justify-center rounded-md border border-[#E6D3B1] bg-white shadow-2xs overflow-hidden"
        >
          <svg viewBox="0 0 52 32" className="h-full w-full" aria-hidden="true">
            <rect width="52" height="32" fill="#FFFFFF" />
            <circle cx="20.5" cy="15" r="8.2" fill="#EB001B" />
            <circle cx="31.5" cy="15" r="8.2" fill="#F79E1B" />
            <path
              d="M26 8.58 A8.2 8.2 0 0 1 26 21.42 A8.2 8.2 0 0 1 26 8.58 Z"
              fill="#FF5F00"
            />
            <text
              x="26"
              y="28.5"
              textAnchor="middle"
              fill="#2B1D17"
              fontFamily="Arial, Helvetica, sans-serif"
              fontWeight="700"
              fontSize="4.8"
            >
              mastercard
            </text>
          </svg>
        </span>
      );

    case 'Visa':
      return (
        <span
          role="img"
          aria-label="Visa"
          title="Visa"
          className="inline-flex h-8 w-[52px] items-center justify-center rounded-md border border-[#E6D3B1] bg-white shadow-2xs overflow-hidden"
        >
          <svg viewBox="0 0 52 32" className="h-full w-full" aria-hidden="true">
            <rect width="52" height="32" fill="#FFFFFF" />
            <rect x="0" y="0" width="52" height="4" fill="#1A1F71" />
            <rect x="0" y="28" width="52" height="4" fill="#F7B600" />
            <text
              x="26"
              y="20.5"
              textAnchor="middle"
              fill="#1A1F71"
              fontFamily="Arial, Helvetica, sans-serif"
              fontStyle="italic"
              fontWeight="900"
              fontSize="13"
              letterSpacing="0.5"
            >
              VISA
            </text>
          </svg>
        </span>
      );

    default:
      return (
        <span className="rounded border border-[#E6D3B1] bg-white px-2.5 py-1 text-xs font-medium text-[#4A251B]">
          {method}
        </span>
      );
  }
}
