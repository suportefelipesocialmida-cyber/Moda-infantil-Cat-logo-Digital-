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

        {/* Payment Badges */}
        <div className="flex flex-wrap items-center gap-2 pb-6">
          {PAYMENT_METHODS.map((method) => (
            <span
              key={method}
              className="rounded border border-[#E6D3B1] bg-white px-2.5 py-1 text-xs font-medium text-[#4A251B]"
            >
              {method}
            </span>
          ))}
        </div>

        {/* Copyright */}
        <div className="border-t border-[#E6D3B1] py-5 text-center text-xs text-[#725144]">
          © 2026 Presente Afeto Kids
        </div>
      </div>
    </footer>
  );
}
