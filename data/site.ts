export const locales = ['ru', 'en', 'uk'] as const;
export type Locale = typeof locales[number];
export const defaultLocale: Locale = 'ru';

export const compactLayoutMedia = '(width < 992px)';

const localeSuffixes = { ru: '', en: '-eng', uk: '-ua' } satisfies Record<Locale, string>;

export const pageIds = ['home', 'participant', 'rules'] as const;
export type PageId = typeof pageIds[number];

export function pageSlug(page: PageId, locale: Locale) {
    return `${page}${localeSuffixes[locale]}`;
}

export function promoAsset(file: string) {
    const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
    return `${base}img/ny2027/${file}`;
}

export const campaignEnd = '2027-01-16T00:00:00+03:00';
export const sampleTicketOrders = [
    { id: 48211903, start: 4127781, count: 5 },
    { id: 48198447, start: 3981204, count: 2 },
    { id: 48102265, start: 3770051, count: 3 },
    { id: 48077120, start: 3614410, count: 4 },
    { id: 48031556, start: 3499902, count: 2 },
    { id: 47990841, start: 3312087, count: 3 },
    { id: 47952318, start: 3186604, count: 5 },
];
export const sampleTicketCount = sampleTicketOrders.reduce((total, order) => total + order.count, 0);
export const pcArticles = [
    'https://hyperpc.ru/for-buyers/promo/funpay-hyperpc-ps5',
    null,
    'https://hyperpc.ru/project/clients/concept-funpay-roblox',
    'https://hyperpc.ru/project/clients/concept-emerald-dream',
    'https://hyperpc.ru/project/clients/concept-funpay',
] as const;
export const pcVideos = [
    { id: 'fCtcxniqERA', start: 0 },
    null,
    { id: 'w7xwNwedEYI', start: 0 },
    { id: 'Vy3mRUGNmQU', start: 377 },
    { id: 'TBd5w6SPwWc', start: 2 },
] as const;
export const pastPcSpecs = [
    null,
    ['RTX 5090 ROG\nASTRAL', 'AMD RYZEN 9\n9950X3D2', '96 GB DDR5', '6 TB SSD'],
    ['RTX 5090\nGAMEROCK', 'AMD RYZEN 9\n9950X3D2', '96 GB DDR5', '6 TB SSD'],
    ['RTX 5090 ROG\nASTRAL BTF', 'AMD RYZEN 9\n9950X3D', '64 GB DDR5', '6 TB SSD'],
    ['RTX 5090\nGAMEROCK', 'AMD RYZEN 7\n9800X3D', '64 GB DDR5', '6 TB SSD'],
] as const;
export const prizeAssets = [
    { key: 'setup', count: 1 }, { key: 'chair', count: 3 }, { key: 'iphone', count: 3 },
    { key: 'ps5', count: 5 }, { key: 'xbox', count: 5 }, { key: 'steam', count: 5 },
    { key: 'monitor', count: 5 }, { key: 'switch', count: 5 }, { key: 'code20', count: 50 },
    { key: 'code15', count: 100 },
] as const;

export type PrizeKey = typeof prizeAssets[number]['key'];

export function prizeImage(key: PrizeKey, locale: Locale, surface: 'grid' | 'dialog', mobile = false) {
    const suffix = locale !== 'ru' && (key === 'code20' || key === 'code15') ? `-${locale}` : '';
    const name = surface === 'grid'
        ? `prize-grid${mobile ? '-mobile' : ''}-${key}`
        : `prize-${key}${mobile ? '-mobile' : ''}`;
    return promoAsset(`${name}${suffix}.webp`);
}
