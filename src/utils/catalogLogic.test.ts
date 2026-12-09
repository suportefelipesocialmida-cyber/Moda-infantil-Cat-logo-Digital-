import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS, STORE_INFO } from '../data/catalog';
import { verifyAdminCredentials } from './adminAuth';
import {
  buildWhatsAppCartMessage,
  buildWhatsAppInquiryUrl,
  calculateShippingByCep,
  filterProducts,
  formatBrl,
  formatOrderWhatsAppMessage,
  getCartTotals,
  getCategoryPreview,
  makeCartItemKey,
  maskCep,
  resolveProductImage,
} from './catalogLogic';
import { removeCatalogProduct, upsertCatalogProduct } from './catalogStorage';
import type { CartItem } from '../types/catalog';

test('all catalog products and color variants reference existing cropped product images', () => {
  assert.ok(PRODUCTS.length >= 45);
  for (const product of PRODUCTS) {
    assert.ok(product.imageUrl, `Missing imageUrl on ${product.id}`);
    const mainFile = path.join(process.cwd(), 'public', product.imageUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(mainFile), `File missing for ${product.id}: ${mainFile}`);

    for (const color of product.colors) {
      if (color.imageUrl) {
        const variantFile = path.join(process.cwd(), 'public', color.imageUrl.replace(/^\//, ''));
        assert.ok(fs.existsSync(variantFile), `Variant image missing for ${product.id}/${color.name}: ${variantFile}`);
      }
    }
  }
});

test('resolveProductImage selects the specific photo for each grouped color variant', () => {
  const saida = PRODUCTS.find((p) => p.id === 'saida-maternidade-trico');
  assert.ok(saida);
  assert.equal(resolveProductImage(saida, 'Vermelho'), '/assets/products/saida-maternidade-vermelho.jpg');
  assert.equal(resolveProductImage(saida, 'Rosa Antigo'), '/assets/products/saida-maternidade-rosa.jpg');
  assert.equal(resolveProductImage(saida, 'Verde Musgo'), '/assets/products/saida-maternidade-verde.jpg');

  const mordedor = PRODUCTS.find((p) => p.id === 'mordedor-agua-buba');
  assert.ok(mordedor);
  assert.equal(resolveProductImage(mordedor, 'Mamadeira Rosa'), '/assets/products/mordedor-buba-mamadeira-rosa.jpg');
});

test('filterProducts filters across all categories and accent-insensitive queries', () => {
  assert.equal(filterProducts(PRODUCTS, 'todos', '').length, PRODUCTS.length);
  assert.equal(filterProducts(PRODUCTS, 'kits', '').length, 3);
  assert.equal(filterProducts(PRODUCTS, 'roupas', '').length, 20);
  assert.equal(filterProducts(PRODUCTS, 'vestidos', '').length, 12);
  assert.equal(filterProducts(PRODUCTS, 'enxoval', '').length, 6);
  assert.equal(filterProducts(PRODUCTS, 'buba', '').length, 16);

  const searchMaternidade = filterProducts(PRODUCTS, 'todos', 'maternidade');
  assert.ok(searchMaternidade.some((p) => p.id === 'saida-maternidade-trico'));

  const searchMordedorFromRoupas = filterProducts(PRODUCTS, 'roupas', 'mordedor');
  assert.equal(searchMordedorFromRoupas.length, 1);
  assert.equal(searchMordedorFromRoupas[0].id, 'mordedor-agua-buba');
});

test('maskCep formats 8-digit Brazilian postal codes cleanly', () => {
  assert.equal(maskCep('74000'), '74000');
  assert.equal(maskCep('74000123'), '74000-123');
  assert.equal(maskCep('74a00b12345'), '74001-234');
});

test('calculateShippingByCep returns Aparecida de Goiânia / Goiânia same-day delivery and store pickup for 74xxx', () => {
  assert.equal(calculateShippingByCep('7400'), null);

  const goiania = calculateShippingByCep('74000-000');
  assert.ok(goiania);
  assert.equal(goiania.cep, '74000-000');
  assert.equal(goiania.options[0].id, 'same-day');
  assert.equal(goiania.options[1].priceText, 'Grátis');

  const sp = calculateShippingByCep('01310-100');
  assert.ok(sp);
  assert.equal(sp.options[0].id, 'sedex');
});

test('getCartTotals computes item count, fixed-price subtotal, and consult flag', () => {
  const items: CartItem[] = [
    {
      key: makeCartItemKey('saida-maternidade-trico', 'Vermelho', 'RN'),
      productId: 'saida-maternidade-trico',
      title: 'Saída de Maternidade em Tricô',
      sku: 'AFK-101',
      colorName: 'Vermelho',
      colorHex: '#DC2626',
      size: 'RN',
      quantity: 2,
      unitPrice: 180,
      priceLabel: 'R$ 180,00',
      illustration: 'kit-azul-bebe',
    },
    {
      key: makeCartItemKey('kit-bolsa-maternidade-safari', 'Creme / Marrom Leãozinho', 'Único'),
      productId: 'kit-bolsa-maternidade-safari',
      title: 'Kit Bolsa e Mochila Maternidade Safári',
      sku: 'AFK-102',
      colorName: 'Creme / Marrom Leãozinho',
      colorHex: '#6B4226',
      size: 'Único',
      quantity: 1,
      unitPrice: null,
      priceLabel: 'Consulte o valor',
      illustration: 'kit-bege-verde',
    },
  ];

  const totals = getCartTotals(items);
  assert.equal(totals.totalCount, 3);
  assert.equal(totals.knownSubtotal, 360);
  assert.equal(totals.hasConsultItems, true);

  const msg = buildWhatsAppCartMessage(items, 'retirada');
  assert.ok(msg.includes('Saída de Maternidade em Tricô'));
  assert.ok(msg.includes('Retirar na loja'));
  assert.ok(formatBrl(360).includes('360,00'));
});

test('store WhatsApp number and approved order message include address quadra/lote/bairro and payment', () => {
  assert.equal(STORE_INFO.whatsappNumber, '556295575335');
  assert.ok(buildWhatsAppInquiryUrl('Teste').startsWith('https://wa.me/556295575335'));

  const items: CartItem[] = [
    {
      key: makeCartItemKey('bicicleta-equilibrio-buba', 'Creme / Caramelo', 'Único (+12m)'),
      productId: 'bicicleta-equilibrio-buba',
      title: 'Bicicleta de Equilíbrio 4 Rodas Buba',
      sku: 'AFK-501',
      colorName: 'Creme / Caramelo',
      colorHex: '#D6B892',
      size: 'Único (+12m)',
      quantity: 1,
      unitPrice: 229.9,
      priceLabel: 'R$ 229,90',
      illustration: 'kit-bege-verde',
    },
  ];

  const orderMsg = formatOrderWhatsAppMessage(items, {
    orderId: '#AFK-1042',
    customerName: 'Maria Silva',
    customerPhone: '(62) 99999-0000',
    deliveryMode: 'entrega',
    cep: '74900-000',
    street: 'Av. Independência',
    quadra: '39',
    lote: '18',
    numberComplement: 'Casa 2',
    neighborhood: 'Independência',
    cityState: 'Aparecida de Goiânia - GO',
    reference: 'Próximo à praça',
    paymentMethod: 'pix',
    cashChangeFor: '',
  });

  assert.ok(orderMsg.includes('#AFK-1042'));
  assert.ok(orderMsg.includes('Qd. 39'));
  assert.ok(orderMsg.includes('Lt. 18'));
  assert.ok(orderMsg.includes('Independência'));
  assert.ok(orderMsg.includes('74900-000'));
  assert.ok(orderMsg.includes('Pix'));
});

test('verifyAdminCredentials accepts configured store owner credentials and rejects invalid ones', () => {
  assert.equal(verifyAdminCredentials('admin', '@12'), true);
  assert.equal(verifyAdminCredentials('admin', 'senha@12'), true);
  assert.equal(verifyAdminCredentials('ADMIN', '@12'), true);
  assert.equal(verifyAdminCredentials('admin', '123456'), false);
  assert.equal(verifyAdminCredentials('outro', '@12'), false);
  assert.equal(verifyAdminCredentials('', ''), false);
});

test('catalog CRUD helpers add, edit, and remove products cleanly', () => {
  const afterAdd = upsertCatalogProduct(PRODUCTS, {
    title: 'Conjunto Pagão Floral',
    categoryId: 'kits',
    description: 'Conjunto delicado para recém-nascido.',
    unitPrice: 95,
    colors: [{ name: 'Rosa', hex: '#F472B6', imageUrl: '/assets/products/saida-maternidade-rosa.jpg' }],
    sizes: ['RN', 'P'],
    imageUrl: 'data:image/png;base64,AAA',
  });

  assert.equal(afterAdd.length, PRODUCTS.length + 1);
  assert.equal(afterAdd[0].title, 'Conjunto Pagão Floral');
  assert.equal(afterAdd[0].priceLabel.includes('95,00'), true);
  assert.equal(afterAdd[0].colors[0].imageUrl, '/assets/products/saida-maternidade-rosa.jpg');

  const createdId = afterAdd[0].id;
  const afterEdit = upsertCatalogProduct(afterAdd, {
    id: createdId,
    title: 'Conjunto Pagão Floral Atualizado',
    categoryId: 'vestidos',
    description: 'Nova descrição.',
    unitPrice: null,
    colors: [{ name: 'Lilás', hex: '#C084FC' }],
    sizes: ['RN', 'P', 'M'],
  });
  assert.equal(afterEdit[0].title, 'Conjunto Pagão Floral Atualizado');
  assert.equal(afterEdit[0].categoryId, 'vestidos');
  assert.equal(afterEdit[0].priceLabel, 'Consulte o valor');
  assert.deepEqual(afterEdit[0].sizes, ['RN', 'P', 'M']);

  const afterRemove = removeCatalogProduct(afterEdit, createdId);
  assert.equal(afterRemove.length, PRODUCTS.length);
});

test('getCategoryPreview limits items when collapsed and returns full list when expanded', () => {
  const sample = [1, 2, 3, 4, 5, 6];
  const collapsed = getCategoryPreview(sample, false, 4);
  assert.deepEqual(collapsed.visibleItems, [1, 2, 3, 4]);
  assert.equal(collapsed.hasMoreDesktop, true);
  assert.equal(collapsed.hasMoreMobile, true);
  assert.equal(collapsed.totalCount, 6);

  const expanded = getCategoryPreview(sample, true, 4);
  assert.deepEqual(expanded.visibleItems, [1, 2, 3, 4, 5, 6]);
  assert.equal(expanded.hasMoreDesktop, true);

  const shortList = getCategoryPreview([1, 2, 3], false, 4);
  assert.deepEqual(shortList.visibleItems, [1, 2, 3]);
  assert.equal(shortList.hasMoreDesktop, false);
  assert.equal(shortList.hasMoreMobile, true);
});

