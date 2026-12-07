import React from 'react';
import { MessageCircle, X } from 'lucide-react';
import { SIZE_GUIDE_ROWS } from '../data/catalog';
import { buildWhatsAppInquiryUrl } from '../utils/catalogLogic';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function SizeGuideModal({ open, onClose }: SizeGuideModalProps) {
  if (!open) return null;

  const whatsappUrl = buildWhatsAppInquiryUrl(
    'Olá! Estou com dúvida sobre o tamanho ideal para o meu bebê. Podem me ajudar?',
  );

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E6D3B1] bg-[#FAF2E1]/70 px-5 py-4">
          <h2 id="size-guide-title" className="text-base font-bold text-[#2B1D17]">
            Guia de tamanhos — Presente Afeto Kids
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar guia de tamanhos"
            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-600 hover:bg-[#F3E5C8] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs sm:text-sm text-gray-600">
            Use a tabela abaixo como referência aproximada para escolher a numeração ideal do seu bebê:
          </p>

          <div className="overflow-x-auto rounded-xl border border-[#E6D3B1]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#FAF2E1] text-[#4A251B] border-b border-[#E6D3B1]">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">Tamanho</th>
                  <th className="px-3 py-2.5 font-semibold">Idade</th>
                  <th className="px-3 py-2.5 font-semibold">Peso</th>
                  <th className="px-3 py-2.5 font-semibold">Altura</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6D3B1]/70 tabular-nums">
                {SIZE_GUIDE_ROWS.map((row) => (
                  <tr key={row.size} className="hover:bg-gray-50/70">
                    <td className="px-3 py-2.5 font-bold text-gray-900">{row.size}</td>
                    <td className="px-3 py-2.5 text-gray-700">{row.age}</td>
                    <td className="px-3 py-2.5 text-gray-700">{row.weight}</td>
                    <td className="px-3 py-2.5 text-gray-700">{row.height}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1BA94C] py-3 text-sm font-semibold text-white hover:bg-[#169140] transition-colors"
          >
            <MessageCircle className="h-4 w-4 fill-current" />
            <span>Tirar dúvida no WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
