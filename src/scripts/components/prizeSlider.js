export default function initPrizeSlider(slider) {
    const viewport = slider.querySelector('[data-slide-viewport]');
    const track = slider.querySelector('[data-slide-track]');
    const items = [...slider.querySelectorAll('[data-slide-item]')];
    const pages = [...slider.querySelectorAll('[data-slide-to]')];
    const steps = [...slider.querySelectorAll('[data-slide-step]')];
    const counter = slider.querySelector('[data-slide-count]');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = !('IntersectionObserver' in window);
    let index = 0;
    let drag;
    let suppressClickUntil = 0;

    const limit = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    const position = () => -Math.min(items[index].offsetLeft - items[0].offsetLeft, limit());
    const updateSnow = () => track.dispatchEvent(new Event('lng26:prize-layout', { bubbles: true }));
    const shift = (value) => {
        track.style.transform = `translateX(${Math.round(value)}px)`;
        updateSnow();
    };
    let fade;
    let fadeTimer;
    let counterFade;
    let outgoingCount;

    function syncAmbientMotion() {
        slider.toggleAttribute('data-slide-motion', visible && !document.hidden);
    }

    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncAmbientMotion();
        }).observe(viewport);
    }
    document.addEventListener('visibilitychange', syncAmbientMotion);
    syncAmbientMotion();

    function updateCounter() {
        const value = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
        if (counter.textContent === value) return;

        counterFade?.cancel();
        outgoingCount?.remove();
        if (!reduced.matches) {
            const previous = document.createElement('span');
            previous.textContent = counter.textContent;
            previous.setAttribute('aria-hidden', 'true');
            counter.before(previous);
            outgoingCount = previous;

            const duration = Number.parseFloat(getComputedStyle(slider).getPropertyValue('--d-slide'));
            const easing = getComputedStyle(slider).getPropertyValue('--ease-slide').trim();
            const timing = { duration, easing };
            counterFade = counter.animate([{ opacity: 0 }, { opacity: 1 }], timing);
            const fadeOut = previous.animate([{ opacity: 1 }, { opacity: 0 }], timing);
            fadeOut.finished.then(() => previous.remove(), () => previous.remove());
        }
        counter.textContent = value;
    }

    function syncControls() {
        const item = items[index];
        const card = item.querySelector('.promo-feature__showcase');
        const height = `${item.offsetHeight}px`;
        if (viewport.style.getPropertyValue('--slide-viewport-height') !== height) {
            viewport.style.setProperty('--slide-viewport-height', height);
        }
        if (card) {
            const y = card.getBoundingClientRect().top - slider.getBoundingClientRect().top;
            slider.style.setProperty('--slide-controls-top', `${Math.round(y + 86)}px`);
        }
    }

    function select(requested, fromSwipe = false) {
        const next = Math.min(items.length - 1, Math.max(0, requested));
        const changed = index !== next;
        const moveFocus = changed && items[index].contains(document.activeElement);
        index = next;
        track.classList.remove('is-dragging');
        track.classList.toggle('is-swiping', fromSwipe);
        items.forEach((card, cardIndex) => {
            const active = cardIndex === index;
            card.classList.toggle('is-active', active);
            card.inert = !active;
        });
        pages.forEach((page, pageIndex) => {
            if (pageIndex === index) page.setAttribute('aria-current', 'true');
            else page.removeAttribute('aria-current');
            page.classList.toggle('is-seen', pageIndex < index);
        });
        for (const step of steps) step.disabled = index + Number(step.dataset.slideStep) < 0 || index + Number(step.dataset.slideStep) >= items.length;
        updateCounter();
        if (changed) slider.dispatchEvent(new Event('lng26:slide-change', { bubbles: true }));

        fade?.cancel();
        clearTimeout(fadeTimer);
        fadeTimer = undefined;
        if (changed && reduced.matches) {
            fade = track.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 200 });
            fadeTimer = window.setTimeout(() => {
                fadeTimer = undefined;
                shift(position());
            }, 100);
        } else {
            shift(position());
        }
        if (moveFocus) {
            const focusTarget = pages[index].offsetWidth ? pages[index] : steps.find((step) => !step.disabled);
            focusTarget?.focus({ preventScroll: true });
        }
        if (changed) syncControls();
    }

    slider.addEventListener('click', (event) => {
        if (event.detail && viewport.contains(event.target) && performance.now() < suppressClickUntil) {
            event.preventDefault();
            event.stopImmediatePropagation();
            suppressClickUntil = 0;
            return;
        }
        const nav = event.target.closest('[data-slide-to], [data-slide-step]');
        if (!nav) return;
        select(nav.hasAttribute('data-slide-to') ? Number(nav.dataset.slideTo) : index + Number(nav.dataset.slideStep));
    }, true);

    slider.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        select(index + (event.key === 'ArrowLeft' ? -1 : 1));
    });

    viewport.addEventListener('pointerdown', (event) => {
        suppressClickUntil = 0;
        if (event.button !== 0 || !event.isPrimary || event.target.closest('button, a, [data-hotspot-tip]')) return;
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, startTime: performance.now(), active: false };
    });
    viewport.addEventListener('dragstart', (event) => {
        if (event.target.matches('img')) event.preventDefault();
    });

    viewport.addEventListener('pointermove', (event) => {
        if (!drag || drag.id !== event.pointerId) return;
        const delta = event.clientX - drag.x;
        if (!drag.active && Math.abs(delta) > 8 && Math.abs(delta) > Math.abs(event.clientY - drag.y)) {
            drag.active = true;
            const transform = getComputedStyle(track).transform;
            drag.offset = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m41;
            viewport.setPointerCapture(event.pointerId);
            track.classList.add('is-dragging');
        }
        if (!drag.active || reduced.matches) return;
        const destination = drag.offset + delta;
        const end = -limit();
        shift(destination > 0 ? destination * .35 : destination < end ? end + (destination - end) * .35 : destination);
    });

    function stopDrag(event) {
        if (!drag || drag.id !== event.pointerId) return;
        const finished = drag;
        drag = undefined;
        if (!finished.active) return;
        const delta = event.clientX - finished.x;
        const instant = Math.abs(delta) / Math.max(1, performance.now() - finished.startTime);
        const advances = event.type === 'pointerup' && (Math.abs(delta) > items[index].clientWidth * .2 || instant > .45);
        suppressClickUntil = performance.now() + 250;
        select(index + (advances ? delta < 0 ? 1 : -1 : 0), true);
    }
    viewport.addEventListener('pointerup', stopDrag);
    viewport.addEventListener('pointercancel', stopDrag);
    track.addEventListener('transitionend', (event) => {
        if (event.target === track && event.propertyName === 'transform') updateSnow();
    });

    let resizeFrame = 0;
    const resize = new ResizeObserver(() => {
        if (resizeFrame) return;
        resizeFrame = requestAnimationFrame(() => {
            resizeFrame = 0;
            if (!drag && !fadeTimer) shift(position());
            syncControls();
        });
    });
    items.forEach((item) => resize.observe(item));
    select(0);
    syncControls();
}
