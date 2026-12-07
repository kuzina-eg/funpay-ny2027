import type { Locale, PrizeKey } from './site';

interface PrizeDialogCopy {
    title: string;
    description: string[];
    mobileDescription?: string[];
}

// Bracketed phrases in the descriptions link to these categories in order.
export const prizeDialogLinks: Record<PrizeKey, readonly string[]> = {
    setup: ["https://funpay.com/lots/935/"],
    chair: ["https://funpay.com/lots/3559/"],
    iphone: ["https://funpay.com/lots/1316/"],
    ps5: ["https://funpay.com/lots/1217/"],
    xbox: ["https://funpay.com/lots/1015/", "https://funpay.com/lots/940/"],
    steam: ["https://funpay.com/lots/1086/"],
    monitor: ["https://funpay.com/lots/502/", "https://funpay.com/lots/1908/"],
    switch: ["https://funpay.com/lots/1417/"],
    code20: ["https://funpay.com/lots/1264/"],
    code15: ["https://funpay.com/chips/209/"],
};

export const prizeDialogCopy: Record<Locale, Record<PrizeKey, PrizeDialogCopy>> = {
    ru: {
        setup: {
            title: "5 устройств для GTA 6",
            description: [
                "Мечта консольщика.",
                "PS5 Pro с\u00a0геймпадом DualSense Edge, телевизор Samsung QE65S95HAUXPY 65″ OLED S95H (какие же у\u00a0ТВ названия мудрёные), наушники Sony INZONE H9 и\u00a0саундбар Samsung Q990H Q-Series 11.1.4 Soundbar with Subwoofer & Rear Speakers. И\u00a0GTA VI Ultimate Edition, разумеется.",
                "Захочешь ещё игр\u00a0— [пополнишь баланс PS Store]\u2028на FunPay.",
            ],
            mobileDescription: [
                "Мечта консольщика.",
                "PS5 Pro с\u00a0геймпадом DualSense Edge, телевизор Samsung QE65S95HAUXPY 65″ OLED S95H (какие же у\u00a0ТВ названия мудрёные), наушники Sony INZONE H9 и\u00a0саундбар Samsung Q990H Q-Series 11.1.4 Soundbar with Subwoofer & Rear Speakers.\u2028И GTA VI Ultimate Edition, разумеется.",
                "Захочешь ещё игр\u00a0— [пополнишь баланс PS Store] на FunPay.",
            ],
        },
        chair: {
            title: "Herman Miller x Logitech G Embody Gaming Chair",
            description: [
                "Мечта твоей поясницы.",
                "Идеальное эргономичное геймерское кресло за 250\u00a0тысяч рублей.",
                "Спроси чат GPT, чтобы убедиться, что оно тупо топ. Подписку у\u00a0нас [можешь купить].",
            ],
        },
        iphone: {
            title: "iPhone 18 Pro Max",
            description: [
                "Мечта твоей… руки? Наверное. Не знаю. Текст пишет юзер андройда.",
                "Но слышал, что у\u00a0Apple крутая экосистема,\u2028а на FunPay можно [купить карты пополнения App Store]. И\u00a0это точно самый мощный iPhone.",
                "Duo-версию может разыграем в\u00a0следующем году, когда дополируют конструкцию.",
            ],
            mobileDescription: [
                "Мечта твоей… руки? Наверное. Не знаю.\u2028Текст пишет юзер андройда.",
                "Но слышал, что у\u00a0Apple крутая экосистема,\u2028а на FunPay можно [купить карты пополнения App Store]. И\u00a0это точно самый мощный iPhone.",
                "Duo-версию может разыграем в\u00a0следующем году, когда дополируют конструкцию.",
            ],
        },
        ps5: {
            title: "PS5 Pro + GTA 6 Ultimate",
            description: [
                "Мечта сонибоя внутри тебя.",
                "Самая мощная консоль поколения в\u00a0бандле с\u00a0игрой, которая заставит её потеть каждым терафлопсом.",
                "А\u00a0ещё музыка в\u00a0игре\u00a0— отвал всего, можешь [оформить Spotify на FunPay] и\u00a0послушать, убедиться.",
            ],
            mobileDescription: [
                "Мечта сонибоя внутри тебя.",
                "Самая мощная консоль поколения в\u00a0бандле\u2028с игрой, которая заставит её потеть каждым терафлопсом.",
                "А\u00a0ещё музыка в\u00a0игре\u00a0— отвал всего, можешь [оформить Spotify на FunPay] и\u00a0послушать, убедиться.",
            ],
        },
        xbox: {
            title: "Xbox Series X + GTA 6 Ultimate",
            description: [
                "Мечта фаната прямых углов.",
                "Самая прямоугольная консоль поколения в\u00a0бандле\u2028с игрой, о\u00a0которой прямо трубят на каждом углу.",
                "Если решишь добыть к\u00a0ней самую кубическую игру всех времён\u00a0— [купи ключ Minecraft на FunPay].\u2028И куда без [Game Pass]?",
            ],
            mobileDescription: [
                "Мечта фаната прямых углов.",
                "Самая прямоугольная консоль поколения\u2028в бандле с\u00a0игрой, о\u00a0которой прямо трубят\u2028на каждом углу.",
                "Если решишь добыть к\u00a0ней самую кубическую игру всех времён\u00a0— [купи ключ Minecraft на FunPay]. И\u00a0куда без [Game Pass]?",
            ],
        },
        steam: {
            title: "Steam Deck OLED",
            description: [
                "Мечта трогателей травы, потому что консоль портативная, а\u00a0значит и\u00a0ты с\u00a0ней портативный.",
                "Если ты не из таких\u00a0— не проблема. Закрывать бэклог из накупленных по скидкам индюх удобно и\u00a0лёжа на диване.",
                "Нет накупленных индюх? [Пополни Steam через FunPay] и\u00a0го на распродажу, если она ещё не закончилась.",
            ],
        },
        monitor: {
            title: "ASUS ROG Strix OLED XG27ACDNG",
            description: [
                "Мечта киберспортсмена.",
                "Низкая задержка в\u00a00,03\u00a0мс, высокая герцовка в\u00a0360\u00a0Гц\u00a0— то, что надо для победных каток. При условии, что у\u00a0тебя есть скилл.",
                "Если нет, купи услуги тренера на FunPay, у\u00a0нас\u2028и [по дотке есть], и\u00a0[по CS2 найдётся], и\u00a0по всему остальному. Есть скилл? Супер, значит продай услуги тренера на FunPay!",
            ],
            mobileDescription: [
                "Мечта киберспортсмена.",
                "Низкая задержка в\u00a00,03\u00a0мс, высокая герцовка в\u00a0360\u00a0Гц\u00a0— то, что надо для победных каток. При условии, что у\u00a0тебя есть скилл.",
                "Если нет, купи услуги тренера на FunPay,\u2028у нас и\u00a0[по дотке есть], и\u00a0[по CS2 найдётся],\u2028и по всему остальному. Есть скилл? Супер, значит продай услуги тренера на FunPay!",
            ],
        },
        switch: {
            title: "Nintendo Switch 2",
            description: [
                "Мечта ребёнка. Даже если ребёнку уже за 30.",
                "Консоль, на которой эксклюзивы не стесняются быть наивными и\u00a0нереалистичными, а\u00a0изобретательность разработчиков задаёт стандарты индустрии. Только на ней можно поиграть в\u00a0ремейк лучшей игры всех времён (по версии журналистов), Ocarina of Time.",
                "А\u00a0[пополнить eShop легко через FunPay].",
            ],
            mobileDescription: [
                "Мечта ребёнка. Даже если ребёнку уже за 30.",
                "Консоль, на которой эксклюзивы\u2028не стесняются быть наивными\u2028и нереалистичными, а\u00a0изобретательность разработчиков задаёт стандарты индустрии.",
                "Только на ней можно поиграть в\u00a0ремейк лучшей игры всех времён (по версии журналистов), Ocarina of Time.",
                "А\u00a0[пополнить eShop легко через FunPay].",
            ],
        },
        code20: {
            title: "20\u00a0000\u00a0₽ на игры",
            description: [
                "Мечта геймера.",
                "Просто бюджет на покупку игр, услуг, предметов\u2028и прочих товаров с\u00a0нашего сайта.",
                "[Купить робуксов на FunPay] на них тоже сможешь.",
            ],
            mobileDescription: [
                "Мечта геймера.",
                "Просто бюджет на покупку игр, услуг, предметов и\u00a0прочих товаров с\u00a0нашего сайта.",
                "[Купить робуксов на FunPay] на них тоже сможешь.",
            ],
        },
        code15: {
            title: "15\u00a0000\u00a0₽ на игры",
            description: [
                "Тоже мечта геймера.",
                "Тоже бюджет на покупку всякого разного геймерского на нашем сайте, просто немного меньше, чем в\u00a0соседнем призе.",
                "От себя советуем вложиться в\u00a0[покупку сфер для Path of Exile 2 на FunPay].",
            ],
        },
    },
    en: {
        setup: {
            title: '5 devices for GTA 6',
            description: [
                'A console gamer’s dream.',
                'A PS5 Pro with a DualSense Edge controller, a Samsung QE65S95HAUXPY 65″ OLED S95H TV (who comes up with these TV names?), Sony INZONE H9 headphones, and a Samsung Q990H Q-Series 11.1.4 soundbar with subwoofer and rear speakers. And GTA VI Ultimate Edition, of course.',
                'Want more games? [Top up your PS Store balance] on FunPay.',
            ],
        },
        chair: {
            title: 'Herman Miller x Logitech G Embody Gaming Chair',
            description: [
                'Your lower back’s dream.',
                'The perfect ergonomic gaming chair, worth 250,000 rubles.',
                'Ask ChatGPT if you need convincing. You can [buy a subscription] from us.',
            ],
        },
        iphone: {
            title: 'iPhone 18 Pro Max',
            description: [
                'Your hand’s dream? Probably. I wouldn’t know. An Android user wrote this.',
                'I hear Apple has a great ecosystem, though, and you can [buy App Store gift cards] on FunPay. It’s definitely the most powerful iPhone.',
                'Maybe we’ll give away the Duo next year once they’ve refined the design.',
            ],
        },
        ps5: {
            title: 'PS5 Pro + GTA 6 Ultimate',
            description: [
                'A dream for the PlayStation fan in you.',
                'The most powerful console of its generation, bundled with a game that’ll make it sweat through every teraflop.',
                'The in-game music is incredible, too. [Get Spotify on FunPay] and hear for yourself.',
            ],
        },
        xbox: {
            title: 'Xbox Series X + GTA 6 Ultimate',
            description: [
                'A dream for fans of right angles.',
                'The most rectangular console of its generation comes with the game everyone’s talking about.',
                'For the blockiest game of all time, [get a Minecraft key on FunPay]. And where would you be without [Game Pass]?',
            ],
        },
        steam: {
            title: 'Steam Deck OLED',
            description: [
                'A dream for anyone who likes touching grass. It’s a portable console, so you can be portable too.',
                'Prefer the couch? It’s just as good for working through the indie games you bought on sale.',
                'No indie backlog? [Top up Steam through FunPay] and hit the sale if it’s still on.',
            ],
        },
        monitor: {
            title: 'ASUS ROG Strix OLED XG27ACDNG',
            description: [
                'An esports player’s dream.',
                'A 0.03\u00a0ms response time and a 360\u00a0Hz refresh rate are just what you need to win rounds, assuming you have the skills.',
                'Need practice? Get coaching on FunPay for [Dota 2], [CS2], and more. Already have the skills? Great, you can sell your coaching services on FunPay!',
            ],
        },
        switch: {
            title: 'Nintendo Switch 2',
            description: [
                'A kid’s dream, even if the kid is already over 30.',
                'A console where exclusives can be as whimsical as they like and inventive developers set the industry standard. It’s the only place to play the remake of Ocarina of Time, the best game ever according to reviewers.',
                'And it’s easy to [top up the eShop through FunPay].',
            ],
        },
        code20: {
            title: '€200 to spend on games',
            description: [
                'A gamer’s dream.',
                'A budget for games, services, items, and other products on our site.',
                'You can [buy Robux on FunPay] with it, too.',
            ],
        },
        code15: {
            title: '€150 to spend on games',
            description: [
                'Another gamer’s dream.',
                'A budget to spend on gaming goods on our site, a little smaller than the prize next to it.',
                'Our pick? [Get some Path of Exile 2 orbs on FunPay].',
            ],
        },
    },
    uk: {
        setup: {
            title: '5 пристроїв для GTA 6',
            description: [
                'Мрія консольного гравця.',
                'PS5 Pro з\u00a0геймпадом DualSense Edge, телевізор Samsung QE65S95HAUXPY 65″ OLED S95H (ну й\u00a0назви в\u00a0цих телевізорів), навушники Sony INZONE H9 і\u00a0саундбар Samsung Q990H Q-Series 11.1.4 із сабвуфером і\u00a0тиловими колонками. І\u00a0GTA VI Ultimate Edition, звісно.',
                'Захочеш ще ігор\u00a0— [поповниш баланс PS Store] на FunPay.',
            ],
        },
        chair: {
            title: 'Herman Miller x Logitech G Embody Gaming Chair',
            description: [
                'Мрія твого попереку.',
                'Ідеальне ергономічне геймерське крісло за 250\u00a0тисяч рублів.',
                'Спитай ChatGPT, щоб переконатися, що воно просто топ. Підписку в\u00a0нас [можеш купити].',
            ],
        },
        iphone: {
            title: 'iPhone 18 Pro Max',
            description: [
                'Мрія твоєї… руки? Мабуть. Не знаю. Текст пише користувач Android.',
                'Але чув, що в\u00a0Apple крута екосистема, а\u00a0на FunPay можна [купити картки поповнення App Store]. І\u00a0це точно найпотужніший iPhone.',
                'Duo-версію, може, розіграємо наступного року, коли допрацюють конструкцію.',
            ],
        },
        ps5: {
            title: 'PS5 Pro + GTA 6 Ultimate',
            description: [
                'Мрія фаната PlayStation у\u00a0тобі.',
                'Найпотужніша консоль покоління в\u00a0комплекті з\u00a0грою, яка змусить її пітніти кожним терафлопсом.',
                'А\u00a0ще в\u00a0грі неймовірна музика. Можеш [оформити Spotify на FunPay] і\u00a0переконатися.',
            ],
        },
        xbox: {
            title: 'Xbox Series X + GTA 6 Ultimate',
            description: [
                'Мрія шанувальника прямих кутів.',
                'Найпрямокутніша консоль покоління в\u00a0комплекті з\u00a0грою, про яку говорять на кожному розі.',
                'Якщо захочеш роздобути до неї найкубічнішу гру всіх часів, [купи ключ Minecraft на FunPay]. І\u00a0куди без [Game Pass]?',
            ],
        },
        steam: {
            title: 'Steam Deck OLED',
            description: [
                'Мрія тих, хто любить виходити на свіже повітря. Консоль портативна, а\u00a0отже, і\u00a0ти разом із нею.',
                'Якщо це не про тебе, теж добре. Проходити інді-ігри, накуплені зі знижками, зручно і\u00a0лежачи на дивані.',
                'Ще не накупив інді-ігор? [Поповни Steam через FunPay] і\u00a0гайда на розпродаж, якщо він іще триває.',
            ],
        },
        monitor: {
            title: 'ASUS ROG Strix OLED XG27ACDNG',
            description: [
                'Мрія кіберспортсмена.',
                'Затримка 0,03\u00a0мс і\u00a0частота оновлення 360\u00a0Гц\u00a0— саме те, що треба для переможних матчів. За умови, що в\u00a0тебе є скіл.',
                'Якщо ні, замов тренування на FunPay. У\u00a0нас є тренери і\u00a0з\u00a0[Dota 2], і\u00a0з\u00a0[CS2], і\u00a0з\u00a0інших ігор. Уже маєш скіл? Супер, продавай свої послуги тренера на FunPay!',
            ],
        },
        switch: {
            title: 'Nintendo Switch 2',
            description: [
                'Мрія дитини. Навіть якщо дитині вже за 30.',
                'Консоль, на якій ексклюзиви не соромляться бути наївними й\u00a0нереалістичними, а\u00a0винахідливі розробники задають стандарти індустрії. Тільки на ній можна зіграти в\u00a0ремейк найкращої гри всіх часів за версією журналістів, Ocarina of Time.',
                'А\u00a0[поповнити eShop легко через FunPay].',
            ],
        },
        code20: {
            title: '200 € на ігри',
            description: [
                'Мрія геймера.',
                'Просто бюджет на купівлю ігор, послуг, предметів та інших товарів із нашого сайту.',
                '[Купити робукси на FunPay] за них теж зможеш.',
            ],
        },
        code15: {
            title: '150 € на ігри',
            description: [
                'Теж мрія геймера.',
                'Теж бюджет на різні ігрові товари на нашому сайті, просто трохи менший, ніж у\u00a0сусідньому призі.',
                'Від себе радимо витратити його на [сфери для Path of Exile 2 на FunPay].',
            ],
        },
    },
};
