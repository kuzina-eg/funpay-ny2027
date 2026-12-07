// Align the rotation axis with the diagonal lower rim of the lid artwork.
const rotateLid = (angle) => `perspective(var(--loot-lid-depth)) rotateZ(-8deg) rotateX(${angle}deg) rotateZ(8deg)`;
const lootPaths = [
    { sprite: 'coin', spread: -.64, height: .83 },
    { sprite: 'coin-tilted', spread: .52, height: .87 },
    { sprite: 'coin', spread: -.96, height: .58 },
    { sprite: 'crystals', spread: -.14, height: 1.18 },
    { sprite: 'coin-tilted', spread: .9, height: .64 },
    { sprite: 'coin', spread: .24, height: 1.03 },
];

export default function initLootChest(root, reducedMotion) {
    const chest = root.querySelector('[data-loot-chest]');
    const lid = root.querySelector('[data-loot-lid]');
    const glow = root.querySelector('[data-loot-glow]');
    const layer = root.querySelector('[data-loot-burst]');
    if (!chest || !lid || !glow || !layer) return;

    const sprites = {};
    for (const name of ['coin', 'coin-tilted', 'crystals']) {
        const image = new Image();
        image.src = `${layer.dataset.lootBurst}loot-${name}.webp`;
        image.alt = '';
        image.className = 'promo-landing__particle';
        sprites[name] = image;
    }

    chest.hidden = false;
    chest.addEventListener('click', () => {
        if (layer.firstElementChild) return;

        const reduced = reducedMotion.matches;
        if (!reduced) {
            lid.animate([
                { transform: rotateLid(0), easing: 'cubic-bezier(.18,.7,.25,1)' },
                { transform: rotateLid(-20), offset: .28, easing: 'ease-in-out' },
                { transform: rotateLid(4), offset: .68, easing: 'ease-out' },
                { transform: rotateLid(0) },
            ], 580);
            glow.animate([
                { filter: 'brightness(1)', easing: 'ease-out' },
                { filter: 'brightness(1.65)', offset: .27, easing: 'ease-in-out' },
                { filter: 'brightness(1)' },
            ], 560);
        }

        const distance = Math.min(layer.clientWidth, layer.clientHeight) * .32;
        const transform = (x, y, angle, scale) => (
            `translate(${Math.round(x)}px, ${Math.round(y)}px) rotate(${angle}deg) scale(${scale})`
        );
        for (const [index, { sprite, spread, height }] of lootPaths.entries()) {
            const image = sprites[sprite].cloneNode();
            const drift = distance * spread;
            const rise = distance * height;
            const spin = Math.sign(spread) * (sprite === 'coin-tilted' ? 65 : 35);
            const restingPosition = transform(drift * .77, -rise * .8, spin * .4, .8);
            const frames = reduced ? [
                { transform: restingPosition, opacity: 0 },
                { transform: restingPosition, opacity: 1, offset: .18 },
                { transform: restingPosition, opacity: 1, offset: .7 },
                { transform: restingPosition, opacity: 0 },
            ] : [
                { transform: transform(0, 0, 0, .55), opacity: 0, easing: 'ease-out' },
                { transform: transform(drift * .31, -rise * .48, spin * .3, .81), opacity: 1, offset: .19, easing: 'ease-out' },
                { transform: transform(drift * .78, -rise, spin * .72, .9), opacity: 1, offset: .58, easing: 'ease-in' },
                { transform: transform(drift, -rise * .72, spin, .74), opacity: 0 },
            ];
            layer.append(image);
            const flight = image.animate(frames, {
                duration: reduced ? 500 : 665,
                delay: reduced ? 0 : 100 + index * 26,
                fill: 'both',
            });
            const remove = () => image.remove();
            flight.finished.then(remove, remove);
        }
    });
}
