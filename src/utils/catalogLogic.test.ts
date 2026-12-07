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
  makeCartItemKey,
  maskCep,
} from './catalogLogic';
import { removeCatalogProduct, upsertCatalogProduct } from './catalogStorage';
import type { CartItem } from '../types/catalog';

test('filterProducts filters by category and accent-insensitive search query', () => {
  const all = filterProducts(PRODUCTS, 'todos', '');
  assert.equal(all.length, PRODUCTS.length);

  const kits = filterProducts(PRODUCTS, 'kits', '');
  assert.equal(kits.length, 3);

  const roupas = filterProducts(PRODUCTS, 'roupas', '');
  assert.equal(roupas.length, 6);

  const enxoval = filterProducts(PRODUCTS, 'enxoval', '');
  assert.equal(enxoval.length, 5);

  const searchLilac = filterProducts(PRODUCTS, 'todos', 'lilas');
  assert.equal(searchLilac.length, 2);
  assert.equal(searchLilac[0].id, 'kit-6-pecas-lilas');

  const searchBandanaFromRoupas = filterProducts(PRODUCTS, 'roupas', 'bandana');
  assert.equal(searchBandanaFromRoupas.length, 1);
  assert.equal(searchBandanaFromRoupas[0].id, 'babador-bandana');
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
      key: makeCartItemKey('combo-3-bodies-calca-vira-pe', 'Branco', 'P'),
      productId: 'combo-3-bodies-calca-vira-pe',
      title: 'Combo 3 bodies + calça vira pé',
      sku: 'AFK-304',
      colorName: 'Branco',
      colorHex: '#F3F4F6',
      size: 'P',
      quantity: 2,
      unitPrice: 80,
      priceLabel: 'Combo R$ 80,00',
      illustration: 'combo-3-bodies',
    },
    {
      key: makeCartItemKey('kit-6-pecas-azul-bebe', 'Azul Bebê', 'RN'),
      productId: 'kit-6-pecas-azul-bebe',
      title: 'Kit 6 peças azul bebê',
      sku: 'AFK-201',
      colorName: 'Azul Bebê',
      colorHex: '#B8D4E8',
      size: 'RN',
      quantity: 1,
      unitPrice: null,
      priceLabel: 'Consulte o valor',
      illustration: 'kit-azul-bebe',
    },
  ];

  const totals = getCartTotals(items);
  assert.equal(totals.totalCount, 3);
  assert.equal(totals.knownSubtotal, 160);
  assert.equal(totals.hasConsultItems, true);

  const msg = buildWhatsAppCartMessage(items, 'retirada');
  assert.ok(msg.includes('Combo 3 bodies + calça vira pé'));
  assert.ok(msg.includes('Retirar na loja'));
  assert.ok(formatBrl(160).includes('160,00'));
});

test('store WhatsApp number and approved order message include address quadra/lote/bairro and payment', () => {
  assert.equal(STORE_INFO.whatsappNumber, '5562993059765');
  assert.ok(buildWhatsAppInquiryUrl('Teste').startsWith('https://wa.me/5562993059765'));

  const items: CartItem[] = [
    {
      key: makeCartItemKey('combo-3-bodies-calca-vira-pe', 'Branco', 'M'),
      productId: 'combo-3-bodies-calca-vira-pe',
      title: 'Combo 3 bodies + calça vira pé',
      sku: 'AFK-304',
      colorName: 'Branco',
      colorHex: '#F3F4F6',
      size: 'M',
      quantity: 1,
      unitPrice: 80,
      priceLabel: 'Combo R$ 80,00',
      illustration: 'combo-3-bodies',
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
    colors: [{ name: 'Rosa', hex: '#F472B6' }],
    sizes: ['RN', 'P'],
    imageUrl: 'data:image/png;base64,AAA',
  });

  assert.equal(afterAdd.length, PRODUCTS.length + 1);
  assert.equal(afterAdd[0].title, 'Conjunto Pagão Floral');
  assert.equal(afterAdd[0].priceLabel.includes('95,00'), true);

  const createdId = afterAdd[0].id;
  const afterEdit = upsertCatalogProduct(afterAdd, {
    id: createdId,
    title: 'Conjunto Pagão Floral Atualizado',
    categoryId: 'kits',
    description: 'Nova descrição.',
    unitPrice: null,
    colors: [{ name: 'Lilás', hex: '#C084FC' }],
    sizes: ['RN', 'P', 'M'],
  });
  assert.equal(afterEdit[0].title, 'Conjunto Pagão Floral Atualizado');
  assert.equal(afterEdit[0].priceLabel, 'Consulte o valor');
  assert.deepEqual(afterEdit[0].sizes, ['RN', 'P', 'M']);

  const afterRemove = removeCatalogProduct(afterEdit, createdId);
  assert.equal(afterRemove.length, PRODUCTS.length);
});
