import type { Locale } from './site';

type PointCopy = string | { before: string; link: string; after: string };
type SlidePoints = [PointCopy[], PointCopy[], PointCopy[], PointCopy[], PointCopy[]];

export const orbShop = 'https://funpay.com/chips/209/';

export const prizePoints: Record<Locale, SlidePoints> = {
    ru: [
        [
            'Примерный дизайн, финальный кастомизируем под победителя.',
            'Бонусом подарим GTA VI, монитор, наушники, колонки и другую премиальную периферию.',
            'HyperPC придумали этот ПК для себя, но нам так вкатило, что мы выкупили его для Лутереи.',
        ],
        [
            'Бонусом подарили два (!) OLED-монитора, колонки KEF LSX II, кресло Embody, наушники Audeze Maxwell 2 и проигрыватель Yamaha TT-N503 с пластинками Linkin Park, Pink Floyd и саундтреком Disco Elysium.',
            'Скоро выпустим о нём видео.',
            'К столу идёт лупа, чтобы разглядывать спрятанные пасхалки и загадки. Их там много.',
        ],
        [
            'Бонусом подарили OLED-монитор с 4K/240Гц, клаву Rainy 75 Pro, мышку WLMOUSE Beast X Max, кресло Embody, VR Meta Quest 3, наушники Audeze Maxwell 2 и колонки KEF LSX II LT.',
            'Ещё подарили стол, но ножки от него дошли не сразу — доставщики случайно увезли их в Южно-Сахалинск.',
            'Все фигурки на магнитах, их можно передвигать по плейсам или убрать вообще.',
        ],
        [
            'Бонусом подарили OLED-монитор с 4K/240Гц, клаву Wobkey Crush 80 Reboot Pro, мышку WLMOUSE Beast X Max, стол HYPERPC MAX, кресло Herman Miller Cosm High Glacier, наушники Razer BlackShark V3 Pro.',
            'Вика радовалась коллекционке World of Warcraft Midnight не меньше компа. Настоящая фанатка. Уважаем.',
            'Без водяного охлаждения. Это была особая просьба победительницы.',
        ],
        [
            'Бонусом подарили OLED-монитор с 4K/240Гц, клаву HYPERPC KEYBOARD, мышку Razer Viper V3 Pro и стол HYPERPC MAX.',
            {
                before: 'Придуман бешеными фанатами Path of Exile. Которые играют в неё вот прямо сейчас, пока вы читаете. ',
                link: 'Покупайте сферы на FunPay',
                after: ', кстати.',
            },
        ],
    ],
    en: [
        [
            'This is a concept design. We’ll customize the final build for the winner.',
            'The prize also includes GTA VI, a monitor, headphones, speakers and other premium peripherals.',
            'HyperPC designed this PC for themselves, but we liked it so much that we bought it for the Loot Raffle.',
        ],
        [
            'We also gave away two (!) OLED monitors, KEF LSX II speakers, an Embody chair, Audeze Maxwell 2 headphones and a Yamaha TT-N503 turntable with records by Linkin Park, Pink Floyd and the Disco Elysium soundtrack.',
            'We’ll release a video about it soon.',
            'The desk comes with a magnifying glass for finding hidden Easter eggs and puzzles. There are plenty of them.',
        ],
        [
            'We also gave away a 4K/240 Hz OLED monitor, a Rainy 75 Pro keyboard, a WLMOUSE Beast X Max mouse, an Embody chair, a Meta Quest 3 VR headset, Audeze Maxwell 2 headphones and KEF LSX II LT speakers.',
            'We also gave away a desk, but the legs came late. The couriers accidentally took them to Yuzhno-Sakhalinsk.',
            'The figures are magnetic. You can move them between experiences or take them out altogether.',
        ],
        [
            'We also gave away a 4K/240 Hz OLED monitor, a Wobkey Crush 80 Reboot Pro keyboard, a WLMOUSE Beast X Max mouse, a HYPERPC MAX desk, a Herman Miller Cosm High Glacier chair and Razer BlackShark V3 Pro headphones.',
            'Vika was every bit as excited about the World of Warcraft Midnight collector’s edition as she was about the PC. A true fan. Respect.',
            'No liquid cooling. The winner specifically asked for that.',
        ],
        [
            'We also gave away a 4K/240 Hz OLED monitor, a HYPERPC KEYBOARD, a Razer Viper V3 Pro mouse and a HYPERPC MAX desk.',
            {
                before: 'Designed by die-hard Path of Exile fans who are playing it right now as you read this. By the way, ',
                link: 'you can buy orbs on FunPay',
                after: '.',
            },
        ],
    ],
    uk: [
        [
            'Це орієнтовний дизайн. Остаточне оформлення зробимо під переможця.',
            'Бонусом подаруємо GTA VI, монітор, навушники, колонки та іншу преміальну периферію.',
            'HyperPC придумали цей ПК для себе, але він нам так зайшов, що ми викупили його для Лутереї.',
        ],
        [
            'Бонусом подарували два (!) OLED-монітори, колонки KEF LSX II, крісло Embody, навушники Audeze Maxwell 2 і програвач Yamaha TT-N503 із платівками Linkin Park, Pink Floyd та саундтреком Disco Elysium.',
            'Невдовзі випустимо про нього відео.',
            'До столу додається лупа, щоб роздивлятися заховані великодки й загадки. Їх там багато.',
        ],
        [
            'Бонусом подарували OLED-монітор із 4K/240 Гц, клавіатуру Rainy 75 Pro, мишу WLMOUSE Beast X Max, крісло Embody, VR-гарнітуру Meta Quest 3, навушники Audeze Maxwell 2 і колонки KEF LSX II LT.',
            'Ще подарували стіл, але ніжки до нього дійшли не одразу. Кур’єри випадково відвезли їх до Южно-Сахалінська.',
            'Усі фігурки на магнітах. Їх можна пересувати між плейсами або взагалі прибрати.',
        ],
        [
            'Бонусом подарували OLED-монітор із 4K/240 Гц, клавіатуру Wobkey Crush 80 Reboot Pro, мишу WLMOUSE Beast X Max, стіл HYPERPC MAX, крісло Herman Miller Cosm High Glacier та навушники Razer BlackShark V3 Pro.',
            'Віка раділа колекційному виданню World of Warcraft Midnight не менше, ніж ПК. Справжня фанатка. Поважаємо.',
            'Без рідинного охолодження. Так попросила переможниця.',
        ],
        [
            'Бонусом подарували OLED-монітор із 4K/240 Гц, клавіатуру HYPERPC KEYBOARD, мишу Razer Viper V3 Pro і стіл HYPERPC MAX.',
            {
                before: 'Його придумали шалені фанати Path of Exile, які грають у неї просто зараз, поки ви читаєте. До речі, ',
                link: 'сфери можна купити на FunPay',
                after: '.',
            },
        ],
    ],
};
