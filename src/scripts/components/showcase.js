import { compactLayoutMedia } from '@data/site';

function arrowClip(box, tip, radius) {
    const left = Math.round(tip.left - box.left);
    const top = Math.round(tip.top - box.top);
    const right = Math.round(tip.right - box.left);
    const bottom = Math.round(tip.bottom - box.top);
    // Keep the arrow shadow around the tooltip-shaped cutout.
    const shadowMargin = 48;
    const edge = -shadowMargin;
    const outline = `M ${edge} ${edge} H ${Math.round(box.width) + shadowMargin} V ${Math.round(box.height) + shadowMargin} H ${edge} Z`;
    const arc = `A ${radius} ${radius} 0 0 1`;
    const cutout = `M ${left + radius} ${top} H ${right - radius} ${arc} ${right} ${top + radius} ` +
        `V ${bottom - radius} ${arc} ${right - radius} ${bottom} H ${left + radius} ${arc} ${left} ${bottom - radius} ` +
        `V ${top + radius} ${arc} ${left + radius} ${top} Z`;
    return `path(evenodd, "${outline} ${cutout}")`;
}

export default function initShowcase(root) {
    const hover = matchMedia('(hover: hover)');
    const compact = matchMedia(compactLayoutMedia);
    const power = root.querySelector('[data-pc-power]');
    const litShowcase = power?.closest('[data-pc-showcase]');
    const controls = root.querySelectorAll('.promo-feature__navigation button, .promo-feature__count, [data-snow-toggle]');
    let openHotspot;
    let hideTimer;
    let controlsFrame = 0;

    function syncCoveredControls() {
        const tooltip = compact.matches && openHotspot?.querySelector('[data-hotspot-tip]');
        const tip = tooltip && tooltip.getBoundingClientRect();
        const radius = tooltip && Math.round(parseFloat(getComputedStyle(tooltip).borderTopLeftRadius));
        for (const control of controls) {
            const box = tip && control.getBoundingClientRect();
            const covered = tip && box.left < tip.right && box.right > tip.left && box.top < tip.bottom && box.bottom > tip.top;
            if (control.hasAttribute('data-slide-step')) {
                control.style.clipPath = covered ? arrowClip(box, tip, radius) : '';
                continue;
            }
            control.toggleAttribute('data-hotspot-covered', Boolean(covered));
        }
    }

    function requestControlsSync() {
        if (!openHotspot || controlsFrame) return;
        controlsFrame = requestAnimationFrame(() => {
            controlsFrame = 0;
            syncCoveredControls();
        });
    }

    function show(hotspot) {
        clearTimeout(hideTimer);
        if (openHotspot === hotspot) return;
        const previous = openHotspot;
        openHotspot = hotspot;
        if (previous) setExpanded(previous, false);
        if (hotspot) setExpanded(hotspot, true);
        syncCoveredControls();
    }

    function setExpanded(hotspot, expanded) {
        hotspot.querySelector('[data-hotspot-tip]').inert = !expanded;
        hotspot.querySelector('[data-hotspot-toggle]').setAttribute('aria-expanded', String(expanded));
        hotspot.classList.toggle('is-open', expanded);
    }

    for (const hotspot of root.querySelectorAll('[data-hotspot]')) {
        const button = hotspot.querySelector('[data-hotspot-toggle]');

        hotspot.addEventListener('pointerenter', (event) => {
            if (event.pointerType !== 'touch') show(hotspot);
        });
        hotspot.addEventListener('pointerleave', (event) => {
            if (event.pointerType !== 'touch' && openHotspot === hotspot && !hotspot.querySelector(':focus-visible')) {
                hideTimer = setTimeout(() => show(undefined), 250);
            }
        });
        button.addEventListener('focus', () => {
            if (button.matches(':focus-visible')) show(hotspot);
        });
        button.addEventListener('click', () => show(openHotspot === hotspot ? undefined : hotspot));
        hotspot.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && openHotspot === hotspot) {
                event.stopPropagation();
                button.focus();
                show(undefined);
            }
        });
        hotspot.addEventListener('focusout', (event) => {
            if (openHotspot === hotspot && !power?.contains(event.relatedTarget) && !hotspot.contains(event.relatedTarget) && !(hover.matches && hotspot.matches(':hover'))) {
                show(undefined);
            }
        });
    }

    root.addEventListener('pointerdown', (event) => {
        if (openHotspot && !openHotspot.contains(event.target) && !power?.contains(event.target)) show(undefined);
    });
    root.addEventListener('lng26:slide-change', () => {
        show(undefined);
        if (litShowcase?.closest('[data-slide-item]').inert) setPowered(false);
    });
    root.addEventListener('transitionend', (event) => {
        if (event.propertyName === 'transform' && event.target.matches('[data-hotspot-tip], [data-slide-step]')) requestControlsSync();
    });
    window.addEventListener('resize', requestControlsSync);
    document.addEventListener('scroll', () => {
        if (compact.matches) requestControlsSync();
    }, { passive: true });

    function setPowered(powered) {
        power.setAttribute('aria-pressed', String(powered));
        litShowcase.classList.toggle('is-powered', powered);
    }

    power?.addEventListener('click', () => setPowered(power.getAttribute('aria-pressed') !== 'true'));
}
