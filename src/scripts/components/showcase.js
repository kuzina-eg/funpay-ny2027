export default function initShowcase(root) {
    const hover = matchMedia('(hover: hover)');
    const power = root.querySelector('[data-pc-power]');
    const litShowcase = power?.closest('[data-pc-showcase]');
    let openHotspot;
    let hideTimer;

    function show(hotspot) {
        clearTimeout(hideTimer);
        if (openHotspot === hotspot) return;
        const previous = openHotspot;
        openHotspot = hotspot;
        if (previous) setExpanded(previous, false);
        if (hotspot) setExpanded(hotspot, true);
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

    function setPowered(powered) {
        power.setAttribute('aria-pressed', String(powered));
        litShowcase.classList.toggle('is-powered', powered);
    }

    power?.addEventListener('click', () => setPowered(power.getAttribute('aria-pressed') !== 'true'));
}
