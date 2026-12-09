// Align the rotation axis with the diagonal lower rim of the lid artwork.
const rotateLid = (angle) => `perspective(var(--loot-lid-depth)) rotateZ(-8deg) rotateX(${angle}deg) rotateZ(8deg)`;
const lootPaths = [
    { sprite: 'coin.webp', spread: -.94, height: .56 },
    { sprite: 'robux.png', spread: -.72, height: 1.04 },
    { sprite: 'coin-frosted.png', spread: .97, height: .54 },
    { sprite: 'primogem.png', spread: .03, height: 1.55 },
    { sprite: 'coin-tilted.webp', spread: -.5, height: .64 },
    { sprite: 'fcpoints.png', spread: .47, height: 1.30 },
    { sprite: 'gem.png', spread: .95, height: 1.26 },
    { sprite: 'minecoin.png', spread: -.44, height: 1.43 },
    { sprite: 'coin-frosted.png', spread: .67, height: .88 },
    { sprite: 'divine.png', spread: .14, height: 1.09 },
    { sprite: 'coin.webp', spread: .28, height: .55 },
];
const spriteNames = new Set(lootPaths.map(({ sprite }) => sprite));
const frostedPaths = lootPaths.filter(({ sprite }) => sprite.endsWith('.png'));
const burstPaths = [
    ...lootPaths,
    ...Array.from({ length: 30 - lootPaths.length }, (_, index) => frostedPaths[index % frostedPaths.length]),
];
const flightOffsets = [0, .08, .2, .34, .48, .62, .76, .9, 1];
const randomBetween = (min, max) => min + Math.random() * (max - min);
const transform = (x, y, angle, scale) => (
    `translate(${Math.round(x)}px, ${Math.round(y)}px) rotate(${angle}deg) scale(${scale})`
);

function launch(image, distance) {
    const direction = randomBetween(-Math.PI * .3, Math.PI * .3);
    const power = distance * randomBetween(.75, 1.25);
    const drift = power * Math.sin(direction) * 5.2;
    const rise = power * Math.cos(direction) * 1.45;
    const peak = randomBetween(.34, .44);
    const spin = randomBetween(-230, 230);
    const scale = randomBetween(.78, 1.14);
    const frames = flightOffsets.map((offset) => {
        const time = offset / peak;
        const x = drift * offset * (1.14 - .14 * offset);
        const y = rise * time * (time - 2);
        return {
            offset,
            transform: transform(x, y, spin * offset, scale),
            opacity: Math.min(1, offset / .08, (1 - offset) / .22),
        };
    });
    return image.animate(frames, {
        duration: randomBetween(760, 1130),
        delay: randomBetween(0, 40),
        fill: 'both',
    });
}

function fadeLoot(image, path, distance) {
    const position = transform(
        distance * path.spread * .77, -distance * path.height * .8, Math.sign(path.spread) * 14, .8,
    );
    return image.animate([
        { transform: position, opacity: 0 },
        { transform: position, opacity: 1, offset: .18 },
        { transform: position, opacity: 1, offset: .7 },
        { transform: position, opacity: 0 },
    ], { duration: 500, fill: 'both' });
}

export default function initLootChest(root, reducedMotion) {
    const chest = root.querySelector('[data-loot-chest]');
    const lid = root.querySelector('[data-loot-lid]');
    const glow = root.querySelector('[data-loot-glow]');
    const layer = root.querySelector('[data-loot-burst]');
    if (!chest || !lid || !glow || !layer) return;

    const sprites = {};
    for (const name of spriteNames) {
        const image = new Image();
        image.src = `${layer.dataset.lootBurst}loot-${name}`;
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
                { transform: rotateLid(0) },
                { transform: rotateLid(-20), offset: .28 },
                { transform: rotateLid(5), offset: .62 },
                { transform: rotateLid(-2), offset: .82 },
                { transform: rotateLid(0) },
            ], { duration: 640, easing: 'cubic-bezier(.2,.7,.3,1)' });
            glow.animate([
                { filter: 'brightness(1)' },
                { filter: 'brightness(1.9)', offset: .25 },
                { filter: 'brightness(1.35)', offset: .5 },
                { filter: 'brightness(1)' },
            ], { duration: 600, easing: 'ease-out' });
        }

        const distance = Math.min(layer.clientWidth, layer.clientHeight) * .32;
        for (const path of reduced ? lootPaths : burstPaths) {
            const image = sprites[path.sprite].cloneNode();
            layer.append(image);
            const flight = reduced ? fadeLoot(image, path, distance) : launch(image, distance);
            const remove = () => image.remove();
            flight.finished.then(remove, remove);
        }
    });
}
