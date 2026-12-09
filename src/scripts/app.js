import initCampaignTabs from './components/campaignTabs.js';
import initLootChest from './components/lootChest.js';
import initPromoDialog from './components/promoDialog.js';
import initPrizeSlider from './components/prizeSlider.js';
import initPrizeThaw from './components/prizeThaw.js';
import initShowcase from './components/showcase.js';
import initSnow from './components/snow.js';

function initCountdown(clock) {
    const end = Date.parse(clock.dataset.countdown);
    const values = [...clock.querySelectorAll('[data-unit]')];
    let tick;

    function update() {
        const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        const counts = [
            Math.floor(remaining / 86400),
            Math.floor(remaining / 3600) % 24,
            Math.floor(remaining / 60) % 60,
            remaining % 60,
        ];
        values.forEach((element, index) => {
            const value = String(counts[index]).padStart(2, '0');
            if (element.textContent !== value) element.textContent = value;
        });
        if (remaining > 0) tick = setTimeout(update, 1000 - Date.now() % 1000);
    }

    document.addEventListener('visibilitychange', () => {
        clearTimeout(tick);
        if (!document.hidden) update();
    });
    update();
}

for (const root of document.querySelectorAll('.funpay-ny2027')) {
    const tabs = root.querySelector('[data-campaign-tabs]');
    const slider = root.querySelector('[data-promo-slider]');
    const clock = root.querySelector('[data-countdown]');
    if (!tabs || !slider || !clock) continue;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    initCampaignTabs(tabs);
    initLootChest(root, reduced);
    initPromoDialog(root);
    initPrizeSlider(slider);
    initShowcase(root);
    initCountdown(clock);
    initSnow(root);
    initPrizeThaw(root, reduced);

    const ticketBalance = root.querySelector('[data-campaign-overview-tickets]');
    const heroTickets = root.querySelector('[data-promo-ticket-count]');
    if (ticketBalance && heroTickets) heroTickets.textContent = ticketBalance.textContent;

    if (['overview', 'tickets', 'rules', 'faq'].includes(location.hash.slice(1))) {
        requestAnimationFrame(() => tabs.scrollIntoView());
    }

    root.addEventListener('click', (event) => {
        const prizeLink = event.target.closest('a[href="#grand-prize"]');
        if (prizeLink) {
            if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            if (location.hash !== prizeLink.hash) history.pushState(history.state, '', prizeLink.hash);
            slider.focus({ preventScroll: true });
            slider.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
            return;
        }

        const tab = event.target.closest('[data-promo-tab]');
        if (!tab) return;
        event.preventDefault();
        tabs.dispatchEvent(new CustomEvent('promo:tab', { detail: tab.dataset.promoTab }));
        tabs.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
        tabs.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
    });
}
