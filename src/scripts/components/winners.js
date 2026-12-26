const timing = { duration: 250, easing: 'ease-out' };

export default function initWinners(root) {
    const winners = root.querySelector('.winners');
    if (!winners) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const animations = new WeakMap();

    function animateRow(row, expand) {
        const panel = row.querySelector('.winners__panel');
        const height = row.getBoundingClientRect().height;
        const opacity = row.open ? getComputedStyle(panel).opacity : 0;
        for (const animation of animations.get(row) ?? []) animation.cancel();

        // Keep the content rendered while the next prize opens in the same group.
        row.open = true;
        if (expand) row.setAttribute('name', 'draw');
        else row.removeAttribute('name');
        row.classList.toggle('is-closing', !expand);
        row.classList.add('is-animating');
        panel.inert = !expand;

        const target = expand ? row.offsetHeight : row.querySelector('summary').offsetHeight;
        const slide = row.animate({ height: [height + 'px', target + 'px'] }, timing);
        const fade = panel.animate({ opacity: [opacity, expand ? 1 : 0] }, timing);
        animations.set(row, [slide, fade]);
        slide.onfinish = () => {
            if (animations.get(row)?.[0] !== slide) return;
            animations.delete(row);
            row.classList.remove('is-animating', 'is-closing');
            if (!expand) {
                row.open = false;
                row.setAttribute('name', 'draw');
                panel.inert = false;
            } else {
                const top = row.getBoundingClientRect().top;
                if (top < 0) window.scrollBy({ top: top - 16, behavior: 'smooth' });
            }
        };
    }

    winners.addEventListener('click', event => {
        const header = event.target.closest('summary');
        if (!header || reduced.matches) return;
        event.preventDefault();
        const row = header.parentElement;
        const current = winners.querySelector('details[open][name="draw"]');
        if (current) animateRow(current, false);
        if (current !== row) animateRow(row, true);
    });
}
