import { prizeAssets, type PrizeKey } from './site';

export type Stage = 'before' | 'live' | 'after';
type Key = PrizeKey | 'pc';

export interface Result {
    stage: Stage;
    participant: boolean;
    wins: Partial<Record<Key, string>>;
}

// Номера в демонстрационных заказах из макета итогов.
export const resultOrders = [
    { id: 48211903, tickets: ['0412 7781', '0412 7782', '0412 7783', '0412 7784', '0412 7785'] },
    { id: 48198447, tickets: ['0398 1204', '0398 1205'] },
    { id: 48176310, tickets: ['0736 905', '0736 906', '0736 907'] },
    { id: 48150022, tickets: ['0351 118', '0351 119', '0351 120', '0351 121'] },
    { id: 48102875, tickets: ['0297 640', '0297 641'] },
    { id: 48077561, tickets: ['0210 004', '0210 005', '0210 006', '0210 007'] },
    { id: 48031190, tickets: ['0188 732', '0188 733', '0188 734', '0188 735'] },
];

const first = { steam: '0736 905' };
const second = { ...first, switch: '0736 906' };
const third = { ...second, code20: '0412 7782' };

export const resultPages = [
    { slug: 'results-before', label: 'До стрима', stage: 'before', participant: true, wins: {} },
    { slug: 'results-live', label: 'Стрим, пока без выигрыша', stage: 'live', participant: true, wins: {} },
    { slug: 'results-live-win', label: 'Стрим, есть выигрыш', stage: 'live', participant: true, wins: first },
    { slug: 'results', label: 'После стрима, один выигрыш', stage: 'after', participant: true, wins: first },
    { slug: 'results-lost', label: 'После стрима, без выигрыша', stage: 'after', participant: true, wins: {} },
    { slug: 'results-guest', label: 'Без билетов', stage: 'after', participant: false, wins: {} },
    { slug: 'results-two', label: 'После стрима, два выигрыша', stage: 'after', participant: true, wins: second },
    { slug: 'results-three', label: 'После стрима, три выигрыша', stage: 'after', participant: true, wins: third },
] satisfies (Result & { slug: string; label: string })[];

export const links = {
    twitch: 'https://www.twitch.tv/funpay_com',
    video: '#',
    vk: 'https://vk.com/funpay',
    telegram: 'https://t.me/funpay_invite_bot?start=funpaytg',
};

export const streamStart = '2027-01-16T18:00:00+03:00';
export const streamText = {
    before: 'Смотри стрим с подведением итогов\n16 января в 18:00 UTC+3.',
    live: 'Итоги подводим прямо Активно — залетай на стрим!',
    after: 'Итоги подвели на стриме — ниже все победители\nи их выигрышные билеты',
};
export const drawProgress = {
    live: 'Разыграно 164 из 183 призов',
    after: '183 приза · 183 победителя',
};

const names = {
    pc: 'Игровой ПК HYPERPC',
    setup: 'Сетап для GTA VI',
    chair: 'Кресло Embody',
    iphone: 'iPhone 18 Pro Max 1 ТБ',
    ps5: 'PS5 Pro + GTA VI Ultimate',
    xbox: 'Xbox Series X + GTA VI Ultimate',
    monitor: 'Монитор ASUS ROG Strix OLED',
    steam: 'Steam Deck OLED',
    switch: 'Nintendo Switch 2',
    code20: '20 000 ₽ на покупку игр',
    code15: '15 000 ₽ на покупку игр',
} satisfies Record<Key, string>;

const counts = new Map<Key, number>(prizeAssets.map(({ key, count }) => [key, count]));
counts.set('pc', 1);
const pending = new Set<Key>(['pc', 'setup', 'chair', 'iphone', 'ps5', 'xbox']);
export const prizes = (Object.keys(names) as Key[]).map(key => ({
    key, name: names[key], count: counts.get(key)!, pending: pending.has(key),
}));

// Демо-данные. В макете для длинных списков показано только начало.
const players = [
    'Denchik_ov', 'kirya1999', 'Lutoshka', 'xxRonin_xx', 'MaxRaptor', 'gamer_tanya',
    'Sh4dowFox', 'pro100vova', 'KotikPlay', 'NightOwl_77', 'zhenya.exe', 'LootQueen',
];
const exampleTickets = ['0736 112', '1102 548', '0418 903', '2207 361', '0951 274'];

export function sampleWinners(count: number, ticket?: string) {
    return Array.from({ length: count }, (_, i) => {
        if (ticket && i === Math.min(2, count - 1)) {
            return { name: 'LuckyGamer_88', number: ticket, own: true };
        }
        let name = players[i % players.length];
        if (i >= players.length) name += '_' + (i + 1);
        if (count === 5 && i === 3) name = ticket ? 'Lutoshka' : 'xX_DarkLord_Of_The_Lootery_2026_Official_Xx';
        const number = count < 50 ? exampleTickets[i]
            : `${1000 + (137 * i) % 9000} ${100 + (53 * i) % 900}`;
        return { name, number, own: false };
    });
}
