import type { CategoryId, Product } from '../types/catalog';

export const STORE_INFO = {
  name: 'Presente Afeto Kids',
  whatsappNumber: '5562993059765',
  phoneDisplay: '(62) 99305-9765',
  address: 'Av. Independência, nº SN, Qd. 39, Lt. 18, Sl. 02 - Independência',
  cityState: 'Aparecida de Goiânia - GO',
  instagramHandle: '@presenteafetokids',
  instagramUrl: 'https://instagram.com/presenteafetokids',
  weekdayHours: 'Seg a sex: 08h às 18h',
  saturdayHours: 'Sábado: 08h às 13h',
  email: 'contato@presenteafetokids.com.br',
};

export const ANNOUNCEMENTS = [
  '🎄 Especial de Natal: até 50% OFF 🎅',
  '🎁 Enxoval • Infantil • Baby • Juvenil',
  '❤️ Presente Afeto Kids — Aparecida de Goiânia',
  '🎄 Garanta seu presente antes do Natal',
];

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'kits', label: 'Kits do bebê' },
  { id: 'roupas', label: 'Roupas' },
  { id: 'enxoval', label: 'Enxoval e banho' },
];

export const PAYMENT_METHODS = ['Amex', 'Elo', 'Hipercard', 'Mastercard', 'Visa'];

export const SIZE_GUIDE_ROWS = [
  { size: 'RN', age: '0 a 1 mês', weight: 'Até 4 kg', height: 'Até 52 cm' },
  { size: 'P', age: '1 a 3 meses', weight: '4 a 6 kg', height: '52 a 62 cm' },
  { size: 'M', age: '3 a 6 meses', weight: '6 a 8 kg', height: '62 a 68 cm' },
  { size: 'G', age: '6 a 12 meses', weight: '8 a 11 kg', height: '68 a 78 cm' },
  {
    size: 'A partir de 2 anos',
    age: '2 a 3 anos',
    weight: '12 a 16 kg',
    height: '88 a 98 cm',
  },
  { size: 'Único', age: 'Uso universal', weight: 'Todas as fases', height: 'Tamanho padrão' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'kit-6-pecas-azul-bebe',
    sku: 'AFK-201',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Kit 6 peças azul bebê',
    categoryId: 'kits',
    categoryLabel: 'Kits do bebê',
    description:
      'Kit para a chegada do bebê com 6 peças: macacão, colete bordado com coroa, manta, boné, luva e sapato. Em tom azul bebê, confortável e delicado. Perfeito para o dia a dia e para presentear.',
    detailsText:
      'Kit completo para maternidade com 6 peças coordenadas: macacão longo, colete bordado com coroa dourada, manta dupla face, boné confortável, par de luvinhas e sapatinho.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'Consulte o valor',
    stickyPriceLabel: 'Consulte',
    unitPrice: null,
    colors: [{ name: 'Azul Bebê', hex: '#B8D4E8' }],
    sizes: ['RN', 'P', 'M', 'G'],
    giftTag: 'maternidade',
    illustration: 'kit-azul-bebe',
  },
  {
    id: 'kit-6-pecas-lilas',
    sku: 'AFK-202',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Kit 6 peças lilás',
    categoryId: 'kits',
    categoryLabel: 'Kits do bebê',
    description:
      'Kit para a chegada da bebê com vestido de manga longa e capuz bordado, faixa com laço, luvinhas, sapatinho e manta, em tom lilás. Perfeito para o dia a dia e para presentear.',
    detailsText:
      'Conjunto especial em malha macia com vestido de manga longa e gola delicada, faixa com laço, luvinhas protetoras, sapatinho coordenado e manta com bordado de coroa.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'Consulte o valor',
    stickyPriceLabel: 'Consulte',
    unitPrice: null,
    colors: [{ name: 'Lilás', hex: '#D8C2E8' }],
    sizes: ['RN', 'P', 'M', 'G'],
    giftTag: 'maternidade',
    illustration: 'kit-lilas',
  },
  {
    id: 'kit-6-pecas-bege-e-verde',
    sku: 'AFK-203',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Kit 6 peças bege e verde',
    categoryId: 'kits',
    categoryLabel: 'Kits do bebê',
    description:
      'Kit com 6 peças: macacão, colete, manta, boné, luva e sapato. Combinação de bege e verde, com colete branco bordado. Também disponível em azul.',
    detailsText:
      'Composição neutra e elegante em bege suave e detalhes bordados. Ideal para saída de maternidade e primeiros passeios do bebê.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'Consulte o valor',
    stickyPriceLabel: 'Consulte',
    unitPrice: null,
    colors: [
      { name: 'Bege', hex: '#EAE0CC' },
      { name: 'Verde Musgo', hex: '#7A9A7E' },
      { name: 'Azul Royal', hex: '#2563EB' },
    ],
    sizes: ['RN', 'P', 'M', 'G'],
    giftTag: 'maternidade',
    illustration: 'kit-bege-verde',
  },
  {
    id: 'shortinho-de-moletinho',
    sku: 'AFK-301',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Shortinho de moletinho',
    categoryId: 'roupas',
    categoryLabel: 'Roupas',
    description:
      'Shortinho em tecido moletinho, com elástico e cordão na cintura. Peça confortável, prática para o dia a dia e super fácil de combinar. Temos várias cores e tamanhos. O G veste mais ou menos 3 anos.',
    detailsText:
      'Confeccionado em moletinho leve e respirável, cós com elástico confortável e cordão ajustável. Modelagem soltinha que acompanha os movimentos.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'Consulte o valor',
    stickyPriceLabel: 'Consulte',
    unitPrice: null,
    colors: [
      { name: 'Rosa Seco', hex: '#B98D8D' },
      { name: 'Azul Marinho', hex: '#2B3A67' },
      { name: 'Cinza Mescla', hex: '#9CA3AF' },
      { name: 'Azul Jeans', hex: '#6B8CAE' },
      { name: 'Verde Sálvia', hex: '#8A9A86' },
      { name: 'Terracota', hex: '#9A7B6A' },
    ],
    sizes: ['P', 'M', 'G'],
    bestSeller: true,
    giftTag: 'dia-a-dia',
    illustration: 'shortinho-moletinho',
  },
  {
    id: 'body-basico-malha-canelada',
    sku: 'AFK-302',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Body básico de malha canelada',
    categoryId: 'roupas',
    categoryLabel: 'Roupas',
    description:
      'Body básico de manga longa em malha canelada 100% algodão. Combinadinho para todos os momentos. Seleção especial Presente Afeto Kids, em várias cores.',
    detailsText:
      'Malha canelada 100% algodão com elasticidade natural, gola americana que facilita na hora de vestir e fechamento entrepernas com botões de pressão.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'Consulte o valor',
    stickyPriceLabel: 'Consulte',
    unitPrice: null,
    colors: [
      { name: 'Lilás Claro', hex: '#E0D6EB' },
      { name: 'Branco', hex: '#F3F4F6' },
      { name: 'Rosa Bebê', hex: '#F3C6D3' },
      { name: 'Azul Bebê', hex: '#BFDBFE' },
      { name: 'Bege', hex: '#E5D3B3' },
      { name: 'Preto', hex: '#1F2937' },
      { name: 'Vermelho', hex: '#DC2626' },
    ],
    sizes: ['RN', 'P', 'M', 'G'],
    giftTag: 'dia-a-dia',
    illustration: 'body-canelado',
  },
  {
    id: 'conjunto-body-e-calca-vira-pe',
    sku: 'AFK-303',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Conjunto body e calça vira pé',
    categoryId: 'roupas',
    categoryLabel: 'Roupas',
    description:
      'Conjunto com body fácil de vestir e calça vira pé, em malha 100% algodão. Body branco com acabamento azul e calça azul. O básico que nunca sai de moda.',
    detailsText:
      'Conjunto prático para o dia a dia em malha suedine 100% algodão. A calça conta com pezinho reversível (vira pé) que aquece nos momentos necessários.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'Consulte o valor',
    stickyPriceLabel: 'Consulte',
    unitPrice: null,
    colors: [{ name: 'Azul Bebê', hex: '#A5C9EA' }],
    sizes: ['RN', 'P', 'M', 'G'],
    giftTag: 'dia-a-dia',
    illustration: 'conjunto-body-calca',
  },
  {
    id: 'combo-3-bodies-calca-vira-pe',
    sku: 'AFK-304',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Combo 3 bodies + calça vira pé',
    categoryId: 'roupas',
    categoryLabel: 'Roupas',
    description:
      'Combo com 3 bodies e 1 calça vira pé em malha 100% algodão. Seleção Presente Afeto Kids. Valor do combo: R$ 80,00.',
    detailsText:
      'Pacote econômico direto da fábrica com 3 bodies básicos brancos de toque ultra macio e 1 calça vira pé em algodão penteado.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'Combo R$ 80,00',
    stickyPriceLabel: 'R$ 80,00',
    unitPrice: 80,
    colors: [{ name: 'Branco', hex: '#F3F4F6' }],
    sizes: ['RN', 'P', 'M', 'G'],
    bestSeller: true,
    giftTag: 'dia-a-dia',
    illustration: 'combo-3-bodies',
  },
  {
    id: 'conjunto-camiseta-bermuda-tenis',
    sku: 'AFK-305',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Conjunto camiseta e bermuda xadrez tênis',
    categoryId: 'roupas',
    categoryLabel: 'Roupas',
    description:
      'Camiseta off-white com gola redonda e estampa delicada de tênis, acompanhada de bermuda xadrez verde menta e branco.',
    detailsText:
      'Look fresquinho de verão com camiseta 100% algodão off-white e bermuda leve em xadrez vichy verde menta com cós elástico.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'Consulte o valor',
    stickyPriceLabel: 'Consulte',
    unitPrice: null,
    colors: [{ name: 'Off-white / Menta', hex: '#D1EAD9' }],
    sizes: ['A partir de 2 anos'],
    giftTag: 'dia-a-dia',
    illustration: 'conjunto-tenis',
  },
  {
    id: 'conjunto-blusa-short-sol-coelhinha',
    sku: 'AFK-306',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Conjunto blusa e short sol e coelhinha',
    categoryId: 'roupas',
    categoryLabel: 'Roupas',
    description:
      'Blusa off-white de manga curta com estampa fofa de sol e coelhinha, acompanhada de short rosa claro estampado com florzinhas.',
    detailsText:
      'Conjunto leve e divertido para brincar com conforto, confeccionado em malha macia com estampa exclusiva de sol e coelhinha.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'Consulte o valor',
    stickyPriceLabel: 'Consulte',
    unitPrice: null,
    colors: [{ name: 'Off-white / Rosa', hex: '#FBCFE8' }],
    sizes: ['A partir de 2 anos'],
    giftTag: 'dia-a-dia',
    illustration: 'conjunto-sol-coelhinha',
  },
  {
    id: 'kit-enxoval-cogumelo',
    sku: 'AFK-401',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Kit enxoval cogumelo',
    categoryId: 'enxoval',
    categoryLabel: 'Enxoval e banho',
    description:
      'Enxoval delicado com estampa de cogumelos em tons de rosa e xadrez: manta bordada, fraldas, toalhinhas, babadores e almofada anatômica. Kits variados para menina, menino e neutro.',
    detailsText:
      'Linha especial de enxoval coordenado com acabamento em xadrez delicado e bordado temático de cogumelos, tecido duplo super absorvente.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'Consulte o valor',
    stickyPriceLabel: 'Consulte',
    unitPrice: null,
    colors: [{ name: 'Rosa Cogumelo', hex: '#F4B6C2' }],
    sizes: ['Único'],
    giftTag: 'banho',
    illustration: 'kit-cogumelo',
  },
  {
    id: 'toalha-soft-com-capuz-premium',
    sku: 'AFK-402',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Toalha soft com capuz premium',
    categoryId: 'enxoval',
    categoryLabel: 'Enxoval e banho',
    description:
      'Toalha soft de capuz em tecido premium. Toque bem macio e suave, acabamento impecável e ótimo tamanho. Várias opções para você escolher.',
    detailsText:
      'Toalha com capuz forrado e orelhinhas bordadas, desenvolvida para envolver o bebê após o banho com máxima maciez e absorção.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'Consulte o valor',
    stickyPriceLabel: 'Consulte',
    unitPrice: null,
    colors: [{ name: 'Amarelo Ursinho', hex: '#FDE68A' }],
    sizes: ['Único'],
    giftTag: 'banho',
    illustration: 'toalha-ursinho',
  },
  {
    id: 'toalha-fralda-com-capuz',
    sku: 'AFK-403',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Toalha fralda com capuz',
    categoryId: 'enxoval',
    categoryLabel: 'Enxoval e banho',
    description:
      'Toalha fralda com capuz. Medida: 1,08 m de comprimento por 80 cm de largura. Tecido absorvente, suave e delicado para a pele do bebê. Valor por unidade.',
    detailsText:
      'Medida ampla de 1,08 m x 80 cm, em fralda dupla macia que não agride a pele sensível do recém-nascido.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'Unidade R$ 28,45',
    stickyPriceLabel: 'R$ 28,45',
    unitPrice: 28.45,
    colors: [{ name: 'Estampado Neutro', hex: '#CBD5E1' }],
    sizes: ['Único'],
    giftTag: 'banho',
    illustration: 'toalha-fralda',
  },
  {
    id: 'fraldas-de-tecido-premium',
    sku: 'AFK-404',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Fraldas de tecido premium',
    categoryId: 'enxoval',
    categoryLabel: 'Enxoval e banho',
    description:
      'Fraldas de tecido premium Muito Mimo, peças essenciais para o enxoval do bebê. Fralda lisa, pacote com 3: R$ 27,50. Fralda bordada: R$ 19,50.',
    detailsText:
      'Fraldas de algodão de alta gramatura com acabamento em bainha reforçada. Disponível na opção bordada avulsa ou pacote liso com 3 unidades.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'A partir de R$ 19,50',
    stickyPriceLabel: 'R$ 19,50',
    unitPrice: 19.5,
    colors: [{ name: 'Branco / Bege', hex: '#E2D9C8' }],
    sizes: ['Único'],
    giftTag: 'banho',
    illustration: 'fraldas-premium',
  },
  {
    id: 'babador-bandana',
    sku: 'AFK-405',
    brand: 'PRESENTE AFETO KIDS',
    title: 'Babador bandana',
    categoryId: 'enxoval',
    categoryLabel: 'Enxoval e banho',
    description:
      'Babador bandana que absorve a saliva, mantém a roupa seca, serve como babador e protege a pele do pescoço e do peitinho do bebê.',
    detailsText:
      'Modelo anatômico estilo bandana com fecho em botão ajustável na parte de trás e tecido macio que protege o peito e pescoço do bebê.',
    careText:
      'Orientação geral: lavar com cores parecidas, usar sabão neutro, não usar alvejante e secar à sombra. Confira sempre a etiqueta da peça.',
    priceLabel: 'Consulte o valor',
    stickyPriceLabel: 'Consulte',
    unitPrice: null,
    colors: [
      { name: 'Rosa', hex: '#F9A8D4' },
      { name: 'Azul', hex: '#93C5FD' },
    ],
    sizes: ['Único'],
    giftTag: 'banho',
    illustration: 'babador-bandana',
  },
];
