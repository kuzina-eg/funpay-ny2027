import { compactLayoutMedia } from '@data/site';

const PHASE_DURATION = 2200;
const ROW_INTERVAL = 120;

export default function initPrizeThaw(root, reducedMotion) {
    const cards = [...root.querySelectorAll('[data-prize-card]')];
    if (!cards.length || !('IntersectionObserver' in window)) return;

    const mobile = matchMedia(compactLayoutMedia);
    const revealed = new Set();
    const timers = new Set();
    let observer;
    let updateRowBoundary;

    function schedule(delay, action) {
        const timer = setTimeout(() => {
            timers.delete(timer);
            action();
        }, delay);
        timers.add(timer);
    }

    function thaw(card, delay) {
        schedule(delay, () => { card.dataset.prizeThaw = 'thawing'; });
        schedule(delay + PHASE_DURATION, () => { card.dataset.prizeThaw = 'settling'; });
        schedule(delay + 2 * PHASE_DURATION, () => { delete card.dataset.prizeThaw; });
    }

    function updateSnow() {
        root.dispatchEvent(new Event('lng26:prize-layout'));
    }

    function observe() {
        observer?.disconnect();
        timers.forEach(clearTimeout);
        timers.clear();
        const narrow = mobile.matches;
        const reduced = reducedMotion.matches;
        const groups = new Map();
        const viewportBottom = window.innerHeight;
        const visibleRows = new Set(narrow ? cards.filter((card, index) => (
            index % 2 === 0 && card.getBoundingClientRect().top < viewportBottom
        )) : []);
        let nextRowAt = 0;

        cards.forEach((card, index) => {
            delete card.dataset.prizeEntering;
            const pending = !revealed.has(card);
            card.toggleAttribute('data-prize-waiting', narrow && pending && !visibleRows.has(cards[index - index % 2]));
            if (pending && !reduced) card.dataset.prizeThaw = 'frozen';
            else delete card.dataset.prizeThaw;
            if (narrow && index % 2 === 0) groups.set(card, cards.slice(index, index + 2).filter(item => !revealed.has(item)));
            if (!narrow && pending && !reduced) groups.set(card, [card]);
        });
        updateSnow();

        function onIntersection(entries, activeObserver) {
            if (observer !== activeObserver) return;
            for (const entry of entries) {
                const batch = groups.get(entry.target);
                if (!batch?.length) continue;
                const aboveViewport = entry.boundingClientRect.bottom <= 0;
                const visible = entry.isIntersecting && (narrow || entry.intersectionRatio >= .45);
                if (!aboveViewport && !visible) continue;

                observer.unobserve(entry.target);
                groups.delete(entry.target);
                if (aboveViewport) {
                    for (const card of batch) {
                        revealed.add(card);
                        delete card.dataset.prizeWaiting;
                        delete card.dataset.prizeThaw;
                    }
                    updateSnow();
                    continue;
                }

                if (!narrow) {
                    revealed.add(entry.target);
                    thaw(entry.target, 800 + (cards.indexOf(entry.target) % 5) * 500);
                    continue;
                }

                const now = performance.now();
                const start = Math.max(now, nextRowAt);
                nextRowAt = start + ROW_INTERVAL;
                schedule(start - now, () => {
                    const entering = batch[0].hasAttribute('data-prize-waiting');
                    batch.forEach((card, column) => {
                        revealed.add(card);
                        card.toggleAttribute('data-prize-entering', entering);
                        delete card.dataset.prizeWaiting;
                        if (!reduced) thaw(card, 250 + column * 150);
                    });
                    if (entering) {
                        schedule(reduced ? 200 : 450, () => {
                            batch.forEach(card => { delete card.dataset.prizeEntering; });
                            updateSnow();
                        });
                    }
                });
            }
        }

        function watch(options) {
            observer?.disconnect();
            observer = new IntersectionObserver(onIntersection, options);
            for (const [card, batch] of groups) if (batch.length) observer.observe(card);
        }

        updateRowBoundary = undefined;
        if (narrow) {
            let bottomInset;
            updateRowBoundary = () => {
                const inset = Math.round(window.innerHeight * .1);
                if (inset === bottomInset) return;
                bottomInset = inset;
                watch({ rootMargin: `0px 0px -${inset}px 0px` });
            };
            updateRowBoundary();
        } else {
            watch({ threshold: .45 });
        }
    }

    mobile.addEventListener('change', observe);
    reducedMotion.addEventListener('change', observe);
    window.addEventListener('resize', () => updateRowBoundary?.());
    observe();
}
