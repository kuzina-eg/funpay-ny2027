import type { Locale } from './site';

type PcCopy = [title: string, description: string];

interface CampaignCopy {
    title: string;
    openChest: string;
    date: string;
    enter: string;
    intro: string;
    joinIntro: string;
    subtitle: string;
    mainPrize: [string, string];
    pastPrizes: [string, string];
    extraPrizes: [string, string, string];
    seePrizes: string;
    myTickets: { one: string; few: string; other: string };
    countdown: string;
    time: [string, string, string, string];
    wait: string;
    contest: string;
    gifted: string;
    prizeEvents: [roblox: string, winter: string, first: string];
    pcLight: string;
    pcSpecs: [string, string, string, string];
    morePc: string;
    tip: string;
    point: string;
    video: string;
    videoTitle: string;
    enlargePhoto: string;
    openYouTube: string;
    prizeVideoTitle: string;
    close: string;
    previous: string;
    next: string;
    buy: string;
    prizeCta: string;
    pcs: PcCopy[];
    prizes: string[];
    prizeCount: [string, string, string];
}

export const translations: Record<Locale, CampaignCopy> = {
    ru: {
        title: 'Главная Лутерея Года',
        openChest: 'Открыть сундук с лутом',
        date: '15 декабря — 15 января',
        enter: 'Участвовать',
        intro: 'Покупай и продавай на FunPay,\nлутай билеты и участвуй в розыгрыше',
        joinIntro: 'Нажми на\u00a0кнопку, покупай\u00a0и\u00a0продавай на\u00a0FunPay, лутай\u00a0билеты и\u00a0жди итогов 16\u00a0января',
        subtitle: 'Главный приз — ПК со встроенной PS5',
        mainPrize: ['Главный', 'приз'],
        pastPrizes: ['Прошлые', 'призы'],
        extraPrizes: ['Ещё', '182\u00a0приза', 'этой\u00a0Лутереи'],
        seePrizes: 'Смотреть призы',
        myTickets: { one: 'мой билет', few: 'моих билета', other: 'моих билетов' },
        countdown: 'До конца акции осталось',
        time: ['дней', 'часов', 'минут', 'секунд'],
        wait: 'Угадывайте снежинки-отсылки,\nпока ждёте',
        contest: 'Можно выиграть',
        gifted: 'Уже подарили',
        prizeEvents: ['Робуксфест', 'Зимняя Лутерея', 'Первая Лутерея'],
        pcLight: 'Подсветка ПК',
        pcSpecs: ['RTX 5090\nGAMEROCK', 'AMD RYZEN 9\n9950X3D2', '96 GB DDR5', 'ВСТРОЕННАЯ PS5'],
        morePc: 'Больше о ПК',
        tip: 'Нажмите на точки чтобы узнать подробнее',
        point: 'Особенность ПК',
        video: 'Видео',
        videoTitle: 'Как собирали ПК',
        enlargePhoto: 'Увеличить фото',
        openYouTube: 'Открыть на YouTube',
        prizeVideoTitle: 'Как вручили',
        close: 'Закрыть',
        previous: 'Назад',
        next: 'Вперёд',
        buy: 'Покупай и\u00a0продавай',
        prizeCta: 'Хочешь залутать?',
        pcs: [
            ['PS5-GTA6-WTF-PC', 'ПК-подарок для консольщика от HYPERPC — в честь запуска GTA\u00a0VI. PS5 стоит прямо внутри корпуса.'],
            ['Разноплановая личность', 'Не просто комп, а целый ПК-стол для Тихона из Калуги.\nС отсылками к его увлечениям, семье и утончённому вкусу.'],
            ['Системный блокс', 'Уместили весь Roblox в один ПК для Максима из Саратова. Знакомые плейсы, культовые мемы и какая-то подозрительная фигурка ящерицы-горничной…'],
            ['Изумрудный сон', 'Вика из Ставрополя получила комп сразу с двумя ипостасями своей любимой героини Изеры: эльфийской и драконьей.\nНаш самый волшебный приз.'],
            ['Хранилище сфер', 'Руслан из Москвы даже не знал, что корпус будет кастомным.\nМы изучили его вкусы по покупкам на FunPay, чтобы заточить дизайн под личность.'],
        ],
        prizes: [
            'Сетап для GTA 6',
            'Премиум-кресло',
            'iPhone 18 Pro Max',
            'PS5 Pro + GTA 6 Ultimate',
            'Xbox Series X + GTA 6 Ultimate',
            'Steam Deck OLED',
            'Игровой монитор',
            'Nintendo Switch 2',
            '20 000 ₽\nна покупку игр',
            '15 000 ₽\nна покупку игр',
        ],
        prizeCount: ['приз', 'приза', 'призов'],
    },
    en: {
        title: 'The Lootery of the Year',
        openChest: 'Open the loot chest',
        date: '15 December – 15 January',
        enter: 'Join the raffle',
        intro: 'Buy and sell on FunPay, loot tickets and enter the raffle',
        joinIntro: 'Click the\u00a0button, buy\u00a0and\u00a0sell on\u00a0FunPay, collect\u00a0tickets and\u00a0wait for\u00a0the\u00a0results on\u00a016\u00a0January',
        subtitle: 'Grand prize — a PC with a built-in PS5',
        mainPrize: ['Grand', 'prize'],
        pastPrizes: ['Past', 'prizes'],
        extraPrizes: ['Plus', '182\u00a0prizes', 'in\u00a0this\u00a0Lootery'],
        seePrizes: 'See prizes',
        myTickets: { one: 'my ticket', few: 'my tickets', other: 'my tickets' },
        countdown: 'The promotion ends in',
        time: ['days', 'hours', 'minutes', 'seconds'],
        wait: 'Spot the references in the snowflakes\nwhile you wait',
        contest: 'Available to win',
        gifted: 'Already awarded',
        prizeEvents: ['Robux Fest', 'Winter Loot Raffle', 'First Loot Raffle'],
        pcLight: 'PC lighting',
        pcSpecs: ['RTX 5090\nGAMEROCK', 'AMD RYZEN 9\n9950X3D2', '96 GB DDR5', 'BUILT-IN PS5'],
        morePc: 'More about the PC',
        tip: 'Select a point to find out more',
        point: 'PC detail',
        video: 'Video',
        videoTitle: 'How we built the PC',
        enlargePhoto: 'Enlarge photo',
        openYouTube: 'Open on YouTube',
        prizeVideoTitle: 'How we presented the prize',
        close: 'Close',
        previous: 'Previous',
        next: 'Next',
        buy: 'Buy and sell',
        prizeCta: 'Want to get some loot?',
        pcs: [
            ['PS5-GTA6-WTF-PC', 'A HYPERPC gift for a console fan to mark the launch of GTA\u00a0VI. The PS5 sits right inside the case.'],
            ['A many-sided personality', 'A full PC desk for Tikhon from Kaluga, with nods to his hobbies, family and refined taste.'],
            ['System Blox', 'We fit all of Roblox into a single PC for Maksim from Saratov. Familiar experiences, iconic memes and a suspicious lizard maid figurine…'],
            ['Emerald dream', 'Vika from Stavropol got a PC with both forms of her favorite character, Ysera: elf and dragon. Our most magical prize.'],
            ['Orb storage', 'Ruslan from Moscow didn’t even know the case would be custom. We looked at his FunPay purchases and tailored the design to his personality.'],
        ],
        prizes: [
            'GTA 6 setup',
            'Premium chair',
            'iPhone 18 Pro Max',
            'PS5 Pro + GTA 6 Ultimate',
            'Xbox Series X + GTA 6 Ultimate',
            'Steam Deck OLED',
            'Gaming monitor',
            'Nintendo Switch 2',
            '€200 to spend on games',
            '€150 to spend on games',
        ],
        prizeCount: ['prize', 'prizes', 'prizes'],
    },
    uk: {
        title: 'Головна Лутерея року',
        openChest: 'Відкрити скриню з лутом',
        date: '15 грудня — 15 січня',
        enter: 'Взяти участь',
        intro: 'Купуй і продавай на FunPay, збирай квитки та бери участь у розіграші',
        joinIntro: 'Натисни кнопку, купуй\u00a0і\u00a0продавай на\u00a0FunPay, збирай\u00a0квитки й\u00a0чекай на\u00a0результати 16\u00a0січня',
        subtitle: 'Головний приз — ПК із вбудованою PS5',
        mainPrize: ['Головний', 'приз'],
        pastPrizes: ['Минулі', 'призи'],
        extraPrizes: ['Ще', '182\u00a0призи', 'цієї\u00a0Лутереї'],
        seePrizes: 'Дивитися призи',
        myTickets: { one: 'мій квиток', few: 'мої квитки', other: 'моїх квитків' },
        countdown: 'До кінця акції залишилося',
        time: ['днів', 'годин', 'хвилин', 'секунд'],
        wait: 'Вгадуйте відсилки у сніжинках,\nпоки чекаєте',
        contest: 'Можна виграти',
        gifted: 'Уже подарували',
        prizeEvents: ['Робуксфест', 'Зимова Лутерея', 'Перша Лутерея'],
        pcLight: 'Підсвічування ПК',
        pcSpecs: ['RTX 5090\nGAMEROCK', 'AMD RYZEN 9\n9950X3D2', '96 GB DDR5', 'ВБУДОВАНА PS5'],
        morePc: 'Більше про ПК',
        tip: 'Натисніть на точки, щоб дізнатися більше',
        point: 'Особливість ПК',
        video: 'Відео',
        videoTitle: 'Як збирали ПК',
        enlargePhoto: 'Збільшити фото',
        openYouTube: 'Відкрити на YouTube',
        prizeVideoTitle: 'Як вручали приз',
        close: 'Закрити',
        previous: 'Назад',
        next: 'Уперед',
        buy: 'Купуй і\u00a0продавай',
        prizeCta: 'Хочеш залутати?',
        pcs: [
            ['PS5-GTA6-WTF-PC', 'ПК від HYPERPC для шанувальника консолей до виходу GTA\u00a0VI. PS5 стоїть просто всередині корпусу.'],
            ['Різнобічна особистість', 'Цілий ПК-стіл для Тихона з Калуги з відсиланнями до його захоплень, родини й витонченого смаку.'],
            ['Системний блокс', 'Умістили весь Roblox в один ПК для Максима із Саратова. Знайомі плейси, культові меми й підозріла фігурка ящірки-покоївки…'],
            ['Смарагдовий сон', 'Віка зі Ставрополя отримала ПК з обома подобами улюбленої героїні Ізери: ельфійською і драконячою. Наш найчарівніший приз.'],
            ['Сховище сфер', 'Руслан із Москви навіть не знав, що корпус буде кастомним. Ми вивчили його покупки на FunPay, щоб оформити ПК під його смаки.'],
        ],
        prizes: [
            'Сетап для GTA 6',
            'Преміумкрісло',
            'iPhone 18 Pro Max',
            'PS5 Pro + GTA 6 Ultimate',
            'Xbox Series X + GTA 6 Ultimate',
            'Steam Deck OLED',
            'Ігровий монітор',
            'Nintendo Switch 2',
            '200 €\nна купівлю ігор',
            '150 €\nна купівлю ігор',
        ],
        prizeCount: ['приз', 'призи', 'призів'],
    },
};

export function prizeCountLabel(count: number, locale: Locale) {
    const variant = new Intl.PluralRules(locale).select(count);
    const word = translations[locale].prizeCount[variant === 'one' ? 0 : variant === 'few' ? 1 : 2];
    return `${count} ${word}`;
}

export const snowCopy = {
    ru: {
        open: 'Меню снега',
        close: 'Закрыть меню снега',
        heading: 'Какой снег показать?',
        description: 'Снег падает по всей странице. Можно выключить.',
        options: [
            ['Буря новинок', 'Снежинки из отсылок к играм 2026 года'],
            ['Вечная классика', 'Снежинки из главных игр FunPay'],
            ['Только фан', 'Снежинки из стрелочек логотипа FunPay'],
            ['Ничего лишнего', 'Выключить снег'],
        ],
    },
    en: {
        open: 'Snow menu',
        close: 'Close snow menu',
        heading: 'Which snow should we show?',
        description: 'Snow falls across the whole page. You can turn it off.',
        options: [
            ['New releases', 'Snowflakes inspired by games from 2026'],
            ['Timeless classics', 'Snowflakes inspired by FunPay’s top games'],
            ['Just FunPay', 'Snowflakes made from the FunPay logo arrows'],
            ['No extras', 'Turn off the snow'],
        ],
    },
    uk: {
        open: 'Меню снігу',
        close: 'Закрити меню снігу',
        heading: 'Який сніг показати?',
        description: 'Сніг падає по всій сторінці. Його можна вимкнути.',
        options: [
            ['Буря новинок', 'Сніжинки за мотивами ігор 2026 року'],
            ['Вічна класика', 'Сніжинки за мотивами головних ігор FunPay'],
            ['Тільки фан', 'Сніжинки зі стрілочок логотипу FunPay'],
            ['Нічого зайвого', 'Вимкнути сніг'],
        ],
    },
} satisfies Record<Locale, { open: string; close: string; heading: string; description: string; options: string[][] }>;

export const campaignTabsCopy = {
    ru: {
        label: 'Меню акции',
        tabs: { overview: 'Главное', tickets: 'Билеты', rules: 'Условия', faq: 'Вопросы' },
        overview: [
            { title: '100 ₽ в чеке = 1 билет', text: 'За каждые 100 ₽ в чеке билет получают и покупатель, и продавец.' },
            { title: 'Больше билетов — выше шанс', text: 'Каждый билет участвует в розыгрыше. Накопить можно до 100 билетов.' },
        ],
        rules: [
            { title: 'Покупай и продавай', text: 'За каждые 100 ₽ в чеке билет получают и покупатель, и продавец. Накопить можно до 100 билетов.' },
            { title: 'Жди 16 января', text: 'Победителей объявим в прямом эфире или пришлём уведомление на сайте.', note: 'Подпишись, чтобы не пропустить' },
            { title: 'Выиграй весь лут', text: 'Итоги подведёт сайт-рандомайзер. Один билет выигрывает один раз, но один участник может выиграть несколько раз.' },
        ],
        stats: { you: 'У тебя', allParticipants: 'Всего участников', participants: 'Участников', totalTickets: 'Всего билетов', join: 'Участвовать' },
        tickets: { one: 'билет', few: 'билета', many: 'билетов', other: 'билетов', emptyTitle: 'Здесь появятся твои билеты', emptyText: 'Покупай или продавай на FunPay — за каждые 100 ₽ в чеке придёт билет. Он появится здесь, когда заказ подтвердят.', list: 'Заказы с билетами' },
        actions: { buy: 'Иду покупать', sell: 'Иду продавать', vk: 'ВК' },
        faq: [
            { question: 'Где посмотреть полные правила розыгрыша?', answer: 'Полные правила розыгрыша можно ', rulesLink: 'прочитать здесь' },
            { question: 'После покупки не пришли билеты. Что делать?', answer: 'Если вы выполнили все условия акции, билеты должны были начислиться. Проверьте, нажали\u00a0ли вы кнопку «Участвовать» и\u00a0соответствует\u00a0ли ваш заказ условиям акции.' },
            { question: 'В\u00a0какой валюте учитываются покупки?', answer: 'Покупки учитываются в\u00a0любой валюте.' },
            { question: 'Я покупал на FunPay, но не знал об акции. Билеты придут?', answer: 'Да. В\u00a0розыгрыше учитываются все покупки, совершенные с\u00a015\u00a0декабря по 15\u00a0января. Пожалуйста, нажмите «Участвовать» на главной странице Лутереи, и\u00a0мы начислим билеты за покупки.' },
            { question: 'Из какой страны можно участвовать?', answer: 'Можно участвовать из любой страны.' },
            { question: 'Я выиграл. Кому написать, чтобы получить приз?', answer: 'Поздравляем. Если вы выиграли, мы свяжемся с\u00a0вами в\u00a0личных сообщениях на FunPay, чтобы обсудить доставку приза. Самостоятельно никому писать не нужно.' },
            { question: 'Мой заказ отменили. Билеты за него останутся у\u00a0меня?', answer: 'Нет, билеты, полученные за обнуленный заказ, отзовут. Они не будут участвовать в\u00a0розыгрыше.' },
        ],
    },
    en: {
        label: 'Promotion menu',
        tabs: { overview: 'Overview', tickets: 'Tickets', rules: 'Rules', faq: 'FAQ' },
        overview: [
            { title: '₽100 per order = 1 ticket', text: 'For every ₽100 in an order, both the buyer and the seller receive a ticket.' },
            { title: 'More tickets, better odds', text: 'Every ticket enters the draw. You can earn up to 100 tickets.' },
        ],
        rules: [
            { title: 'Buy and sell', text: 'For every ₽100 in an order, both the buyer and the seller receive a ticket. You can earn up to 100 tickets.' },
            { title: 'Wait until January 16', text: 'We’ll announce the winners live or send a notification on the site.', note: 'Follow us for updates' },
            { title: 'Win all the loot', text: 'Winners will be picked at random. Each ticket can win once, and each participant can win multiple times.' },
        ],
        stats: { you: 'You have', allParticipants: 'Total participants', participants: 'Participants', totalTickets: 'Total tickets', join: 'Enter the draw' },
        tickets: { one: 'ticket', few: 'tickets', many: 'tickets', other: 'tickets', emptyTitle: 'Your tickets will appear here', emptyText: 'Buy or sell on FunPay and earn a ticket for every ₽100 in an order. It will appear here once the order is confirmed.', list: 'Orders with tickets' },
        actions: { buy: 'Shop now', sell: 'Start selling', vk: 'VK' },
        faq: [
            { question: 'Where can I read the full giveaway rules?', answer: 'You can read the full giveaway rules ', rulesLink: 'here' },
            { question: 'I didn’t get tickets after making a purchase. What should I do?', answer: 'If you met all the promotion requirements, you should have received tickets. Check whether you clicked “Enter the draw” and whether your order meets the promotion requirements.' },
            { question: 'Which currencies count toward the draw?', answer: 'Purchases in any currency count.' },
            { question: 'I bought something on FunPay without knowing about the promotion. Will I get tickets?', answer: 'Yes. All purchases made from 15\u00a0December through 15\u00a0January count toward the draw. Please click “Enter the draw” on the Lootery homepage, and we’ll credit you with tickets for your purchases.' },
            { question: 'Which countries can I enter the draw from?', answer: 'You can enter from any country.' },
            { question: 'I won. Who should I contact to claim my prize?', answer: 'Congratulations! If you’ve won, we’ll send you a private message on FunPay to discuss delivery of your prize. You don’t need to contact anyone first.' },
            { question: 'My order was canceled. Do I keep its tickets?', answer: 'No. Tickets issued for the canceled order will be revoked. They won’t be entered in the draw.' },
        ],
    },
    uk: {
        label: 'Меню акції',
        tabs: { overview: 'Головне', tickets: 'Квитки', rules: 'Умови', faq: 'Запитання' },
        overview: [
            { title: '100 ₽ у чеку = 1 квиток', text: 'За кожні 100 ₽ у чеку квиток отримують і покупець, і продавець.' },
            { title: 'Більше квитків — вищий шанс', text: 'Кожен квиток бере участь у розіграші. Можна накопичити до 100 квитків.' },
        ],
        rules: [
            { title: 'Купуй і продавай', text: 'За кожні 100 ₽ у чеку квиток отримують і покупець, і продавець. Можна накопичити до 100 квитків.' },
            { title: 'Чекай 16 січня', text: 'Переможців оголосимо в прямому ефірі або надішлемо сповіщення на сайті.', note: 'Підпишись, щоб не пропустити' },
            { title: 'Виграй увесь лут', text: 'Підсумки визначить генератор випадкових чисел. Один квиток виграє один раз, а один учасник може виграти кілька разів.' },
        ],
        stats: { you: 'У тебе', allParticipants: 'Усього учасників', participants: 'Учасників', totalTickets: 'Усього квитків', join: 'Взяти участь' },
        tickets: { one: 'квиток', few: 'квитки', many: 'квитків', other: 'квитків', emptyTitle: 'Тут з’являться твої квитки', emptyText: 'Купуй або продавай на FunPay — за кожні 100 ₽ у чеку отримаєш квиток. Він з’явиться тут, коли замовлення підтвердять.', list: 'Замовлення з квитками' },
        actions: { buy: 'Іду купувати', sell: 'Іду продавати', vk: 'VK' },
        faq: [
            { question: 'Де переглянути повні правила розіграшу?', answer: 'Повні правила розіграшу можна ', rulesLink: 'прочитати тут' },
            { question: 'Після покупки не надійшли квитки. Що робити?', answer: 'Якщо ви виконали всі умови акції, квитки мали нарахуватися. Перевірте, чи\u00a0натиснули ви кнопку «Взяти участь» і\u00a0чи відповідає ваше замовлення умовам акції.' },
            { question: 'У\u00a0якій валюті враховуються покупки?', answer: 'Покупки враховуються в\u00a0будь-якій валюті.' },
            { question: 'Я купував на FunPay, але не знав про акцію. Чи отримаю квитки?', answer: 'Так. У\u00a0розіграші враховуються всі покупки, здійснені з\u00a015\u00a0грудня до 15\u00a0січня включно. Будь ласка, натисніть «Взяти участь» на головній сторінці Лутереї, і\u00a0ми нарахуємо квитки за покупки.' },
            { question: 'З\u00a0якої країни можна взяти участь?', answer: 'Можна взяти участь із будь-якої країни.' },
            { question: 'Я виграв. Кому написати, щоб отримати приз?', answer: 'Вітаємо. Якщо ви виграли, ми зв’яжемося з\u00a0вами в\u00a0особистих повідомленнях на FunPay, щоб обговорити доставку призу. Самостійно нікому писати не потрібно.' },
            { question: 'Моє замовлення скасували. Чи залишаться в\u00a0мене квитки за нього?', answer: 'Ні, квитки, отримані за анульоване замовлення, відкличуть. Вони не братимуть участі в\u00a0розіграші.' },
        ],
    },
};
