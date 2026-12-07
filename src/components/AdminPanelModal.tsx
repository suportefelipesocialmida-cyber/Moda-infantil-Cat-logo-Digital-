import React, { useEffect, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import type { CategoryId, ColorOption, Product } from '../types/catalog';
import { verifyAdminCredentials } from '../utils/adminAuth';
import { resolveProductImage } from '../utils/catalogLogic';
import type { ProductDraft } from '../utils/catalogStorage';
import { resizeImageFileToDataUrl } from '../utils/imageResize';
import { ProductIllustration } from './ProductIllustration';

interface AdminPanelModalProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onSaveProduct: (draft: ProductDraft) => void;
  onDeleteProduct: (productId: string) => void;
  onResetCatalog: () => void;
}

const PRESET_SIZES = ['RN', 'P', 'M', 'G', 'GG', '1', '2', '3', 'A partir de 2 anos', 'Único'];

const INITIAL_DRAFT: ProductDraft = {
  title: '',
  categoryId: 'roupas',
  description: '',
  unitPrice: null,
  colors: [{ name: 'Rosa', hex: '#F9A8D4' }],
  sizes: ['RN', 'P', 'M', 'G'],
  imageUrl: '',
  bestSeller: false,
};

export function AdminPanelModal({
  open,
  products,
  onClose,
  onSaveProduct,
  onDeleteProduct,
  onResetCatalog,
}: AdminPanelModalProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [draft, setDraft] = useState<ProductDraft>(INITIAL_DRAFT);
  const [priceType, setPriceType] = useState<'consult' | 'fixed'>('consult');
  const [priceInput, setPriceInput] = useState('');
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#D27556');
  const [formError, setFormError] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoginError(null);
    setConfirmDeleteId(null);
    setConfirmReset(false);
  }, [open]);

  if (!open) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyAdminCredentials(username, password)) {
      setLoginError('Usuário ou senha inválidos.');
      return;
    }
    setLoginError(null);
    setUsername('');
    setPassword('');
    setAuthenticated(true);
    setMode('list');
  };

  const handleOpenCreate = () => {
    setDraft(INITIAL_DRAFT);
    setPriceType('consult');
    setPriceInput('');
    setFormError(null);
    setMode('form');
  };

  const handleOpenEdit = (product: Product) => {
    setDraft({
      id: product.id,
      title: product.title,
      categoryId: product.categoryId,
      description: product.description,
      unitPrice: product.unitPrice,
      colors: [...product.colors],
      sizes: [...product.sizes],
      imageUrl: resolveProductImage(product) ?? '',
      bestSeller: Boolean(product.bestSeller),
    });
    if (product.unitPrice !== null && product.unitPrice > 0) {
      setPriceType('fixed');
      setPriceInput(product.unitPrice.toFixed(2).replace('.', ','));
    } else {
      setPriceType('consult');
      setPriceInput('');
    }
    setFormError(null);
    setMode('form');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setFormError(null);
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 640);
      setDraft((prev) => ({ ...prev, imageUrl: dataUrl }));
    } catch {
      setFormError('Não foi possível processar essa imagem. Tente outro arquivo.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const toggleSize = (size: string) => {
    setDraft((prev) => {
      const exists = prev.sizes.includes(size);
      const nextSizes = exists
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size];
      return { ...prev, sizes: nextSizes };
    });
  };

  const handleAddCustomSize = () => {
    const cleaned = customSizeInput.trim();
    if (!cleaned) return;
    setDraft((prev) =>
      prev.sizes.includes(cleaned)
        ? prev
        : { ...prev, sizes: [...prev.sizes, cleaned] },
    );
    setCustomSizeInput('');
  };

  const handleAddColor = () => {
    const cleanedName = newColorName.trim();
    if (!cleanedName) return;
    setDraft((prev) => ({
      ...prev,
      colors: [...prev.colors, { name: cleanedName, hex: newColorHex }],
    }));
    setNewColorName('');
  };

  const handleUpdateColor = (idx: number, patch: Partial<ColorOption>) => {
    setDraft((prev) => ({
      ...prev,
      colors: prev.colors.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    }));
  };

  const handleRemoveColor = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      colors: prev.colors.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) {
      setFormError('Informe o nome do produto.');
      return;
    }

    let resolvedPrice: number | null = null;
    if (priceType === 'fixed') {
      const parsed = Number(priceInput.replace(/\./g, '').replace(',', '.').trim());
      if (!Number.isFinite(parsed) || parsed <= 0) {
        setFormError('Informe um valor válido maior que zero ou selecione "Consulte o valor".');
        return;
      }
      resolvedPrice = parsed;
    }

    if (draft.sizes.length === 0) {
      setFormError('Selecione pelo menos um tamanho.');
      return;
    }

    if (draft.colors.length === 0) {
      setFormError('Adicione pelo menos uma cor.');
      return;
    }

    onSaveProduct({
      ...draft,
      unitPrice: resolvedPrice,
    });
    setMode('list');
  };

  const editableCategories = CATEGORIES.filter(
    (c): c is { id: Exclude<CategoryId, 'todos'>; label: string } => c.id !== 'todos',
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Painel do lojista"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between bg-brand-woven px-5 py-3.5 text-[#FFF8EE] border-b border-[#913A22]/25 shrink-0">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4" />
            <h2 className="text-base font-bold">
              {authenticated ? 'Painel do Lojista — Catálogo' : 'Acesso Restrito'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {authenticated && (
              <button
                type="button"
                onClick={() => {
                  setAuthenticated(false);
                  setMode('list');
                }}
                className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold hover:bg-white/25 cursor-pointer"
              >
                Sair
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel"
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* LOGIN GATE (Strictly no displayed hints, usernames, or passwords) */}
        {!authenticated ? (
          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
            <p className="text-sm text-gray-600">
              Entre com suas credenciais para gerenciar os produtos da loja.
            </p>

            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Usuário
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="off"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setLoginError(null);
                }}
                placeholder="Digite o usuário"
                className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Senha
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="off"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setLoginError(null);
                  }}
                  placeholder="Digite a senha"
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 pr-10 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
              >
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#B85035] py-3 text-sm font-bold text-white shadow-sm hover:bg-[#9E4129] transition-colors cursor-pointer"
            >
              Entrar no painel
            </button>
          </form>
        ) : mode === 'list' ? (
          /* PRODUCT LIST */
          <div className="flex flex-1 flex-col min-h-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-gray-50 px-5 py-3 shrink-0">
              <p className="text-xs font-semibold text-gray-600">
                {products.length} {products.length === 1 ? 'produto no catálogo' : 'produtos no catálogo'}
              </p>

              <div className="flex items-center gap-2">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restaurar padrão</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onResetCatalog();
                        setConfirmReset(false);
                      }}
                      className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Confirmar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-600 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#B85035] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#9E4129] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Adicionar produto</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-3 rounded-xl border border-gray-200 p-3 bg-white"
                >
                  <div className="h-14 w-14 shrink-0 rounded-lg border border-gray-100 bg-white p-1 flex items-center justify-center">
                    <ProductIllustration
                      illustration={product.illustration}
                      imageUrl={resolveProductImage(product)}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">
                      {product.title}
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      {product.categoryLabel} · {product.priceLabel} · Tam: {product.sizes.join(', ')}
                    </p>
                    <div className="mt-1 flex items-center gap-1">
                      {product.colors.slice(0, 6).map((c) => (
                        <span
                          key={c.name}
                          title={c.name}
                          className="h-3 w-3 rounded-full border border-gray-300"
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(product)}
                      aria-label={`Editar ${product.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    {confirmDeleteId === product.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteProduct(product.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-lg bg-red-600 px-2 py-1 text-[11px] font-bold text-white cursor-pointer"
                        >
                          Excluir
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-gray-300 px-2 py-1 text-[11px] text-gray-600 cursor-pointer"
                        >
                          Não
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(product.id)}
                        aria-label={`Excluir ${product.title}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ADD / EDIT FORM */
          <form onSubmit={handleSaveForm} className="flex flex-1 flex-col min-h-0">
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900">
                  {draft.id ? 'Editar produto' : 'Novo produto'}
                </h3>
                <button
                  type="button"
                  onClick={() => setMode('list')}
                  className="text-xs font-semibold text-gray-500 underline cursor-pointer"
                >
                  Voltar para lista
                </button>
              </div>

              {/* Photo Upload + Preview */}
              <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 space-y-2.5">
                <p className="text-xs font-semibold text-gray-700">Foto do produto</p>
                <div className="flex items-center gap-3">
                  <div className="h-20 w-20 shrink-0 rounded-xl border border-gray-200 bg-white p-1 flex items-center justify-center overflow-hidden">
                    {draft.imageUrl ? (
                      <img
                        src={draft.imageUrl}
                        alt="Prévia da foto"
                        className="h-full w-full object-contain"
                      />
                    ) : draft.id ? (
                      <ProductIllustration
                        illustration={
                          products.find((p) => p.id === draft.id)?.illustration ??
                          'shortinho-moletinho'
                        }
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-[11px] text-gray-400 text-center px-1">
                        Sem foto
                      </span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2 min-w-0">
                    <label className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-800 hover:bg-gray-100 cursor-pointer">
                      <Upload className="h-3.5 w-3.5 text-[#B85035]" />
                      <span>{uploadingPhoto ? 'Carregando...' : 'Escolher foto do aparelho'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>

                    <input
                      type="url"
                      value={draft.imageUrl ?? ''}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, imageUrl: e.target.value }))
                      }
                      placeholder="Ou cole o link da foto (opcional)"
                      className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs text-gray-800 focus:border-[#B85035] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Name & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="admin-product-title"
                    className="block text-xs font-semibold text-gray-700 mb-1"
                  >
                    Nome do produto *
                  </label>
                  <input
                    id="admin-product-title"
                    type="text"
                    value={draft.title}
                    onChange={(e) => {
                      setDraft((prev) => ({ ...prev, title: e.target.value }));
                      setFormError(null);
                    }}
                    placeholder="Ex: Macacão ursinho pelúcia"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-product-category"
                    className="block text-xs font-semibold text-gray-700 mb-1"
                  >
                    Categoria
                  </label>
                  <select
                    id="admin-product-category"
                    value={draft.categoryId}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        categoryId: e.target.value as Exclude<CategoryId, 'todos'>,
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white focus:border-[#B85035] focus:outline-none"
                  >
                    {editableCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Price */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-gray-700">Preço</span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPriceType('consult')}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      priceType === 'consult'
                        ? 'border-[#B85035] bg-[#B85035] text-white'
                        : 'border-gray-300 bg-white text-gray-700'
                    }`}
                  >
                    Consulte o valor
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriceType('fixed')}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      priceType === 'fixed'
                        ? 'border-[#B85035] bg-[#B85035] text-white'
                        : 'border-gray-300 bg-white text-gray-700'
                    }`}
                  >
                    Preço fixo (R$)
                  </button>
                  {priceType === 'fixed' && (
                    <input
                      type="text"
                      inputMode="decimal"
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      placeholder="Ex: 89,90"
                      aria-label="Valor em reais"
                      className="w-32 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none tabular-nums"
                    />
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="admin-product-desc"
                  className="block text-xs font-semibold text-gray-700 mb-1"
                >
                  Descrição
                </label>
                <textarea
                  id="admin-product-desc"
                  rows={3}
                  value={draft.description}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Descreva o tecido, detalhes e diferenciais..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#B85035] focus:outline-none"
                />
              </div>

              {/* Sizes */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-gray-700">
                  Tamanhos disponíveis
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(new Set([...PRESET_SIZES, ...draft.sizes])).map((sz) => {
                    const active = draft.sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleSize(sz)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          active
                            ? 'border-[#B85035] bg-[#B85035] text-white'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-gray-500'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customSizeInput}
                    onChange={(e) => setCustomSizeInput(e.target.value)}
                    placeholder="Outro tamanho (ex: 4 anos)"
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs text-gray-900 focus:border-[#B85035] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomSize}
                    className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    + Adicionar
                  </button>
                </div>
              </div>

              {/* Colors */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-gray-700">Cores</span>
                <div className="space-y-1.5">
                  {draft.colors.map((color, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="color"
                        value={color.hex}
                        onChange={(e) => handleUpdateColor(idx, { hex: e.target.value })}
                        aria-label={`Cor hex ${color.name}`}
                        className="h-8 w-10 rounded border border-gray-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={color.name}
                        onChange={(e) => handleUpdateColor(idx, { name: e.target.value })}
                        placeholder="Nome da cor"
                        className="flex-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs text-gray-900 focus:border-[#B85035] focus:outline-none"
                      />
                      {draft.colors.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveColor(idx)}
                          aria-label={`Remover cor ${color.name}`}
                          className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    aria-label="Nova cor hex"
                    className="h-8 w-10 rounded border border-gray-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    placeholder="Adicionar nova cor (ex: Azul Bebê)"
                    className="flex-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs text-gray-900 focus:border-[#B85035] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddColor}
                    className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    + Cor
                  </button>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(draft.bestSeller)}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, bestSeller: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-gray-300 text-[#B85035]"
                />
                <span>Destacar em &ldquo;Os mais vendidos&rdquo;</span>
              </label>

              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
                >
                  {formError}
                </p>
              )}
            </div>

            <div className="border-t border-gray-200 bg-gray-50 px-5 py-3 flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setMode('list')}
                className="rounded-full border border-gray-300 bg-white px-5 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1BA94C] px-6 py-2 text-xs font-bold text-white hover:bg-[#169140] cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Salvar alterações</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
