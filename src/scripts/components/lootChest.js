const spriteNames = [
    'robux', 'primogem', 'fcpoints', 'minecoin', 'divine', 'coin-frosted', 'gem', 'mcdiamond',
];
const burstCount = 30;
const gravity = 1500;
const horizontalDrag = .5;
const randomBetween = (min, max) => min + Math.random() * (max - min);

// The painted bottom edge of the lid slopes across the banner.
const rotateLid = (angle) => `perspective(var(--loot-lid-depth)) rotateZ(-7deg) rotateX(${angle}deg) rotateZ(7deg)`;
const transform = (x, y, angle, size) => (
    `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${angle.toFixed(4)}rad) scale(${size / 54})`
);

function launch(image, origin, viewportHeight) {
    const direction = randomBetween(-55, 55) * Math.PI / 180;
    const speed = randomBetween(650, 1150) * Math.min(1.2, Math.max(.7, Math.sqrt(viewportHeight / 900)));
    const horizontalSpeed = Math.sin(direction) * speed;
    const upwardSpeed = Math.cos(direction) * speed;
    const size = Math.round(randomBetween(36, 54));
    const angle = randomBetween(-.5, .5);
    const spin = randomBetween(-5, 5);
    const fall = Math.max(0, viewportHeight - origin.top) + size;
    const duration = (upwardSpeed + Math.sqrt(upwardSpeed ** 2 + 2 * gravity * fall)) / gravity;
    const segments = Math.ceil(duration * 24);
    const frames = Array.from({ length: segments + 1 }, (_, index) => {
        const time = duration * index / segments;
        const x = origin.x + horizontalSpeed * (1 - Math.exp(-horizontalDrag * time)) / horizontalDrag;
        const y = origin.y - upwardSpeed * time + gravity * time ** 2 / 2;
        return { transform: transform(x, y, angle + spin * time, size), opacity: 1 };
    });

    return image.animate(frames, { duration: duration * 1000, fill: 'both' });
}

function fadeLoot(image, origin, index) {
    const direction = (index / (spriteNames.length - 1) - .5) * Math.PI * .75;
    const position = transform(
        origin.x + Math.sin(direction) * 86,
        origin.y - Math.cos(direction) * 66,
        direction * .3,
        38,
    );
    return image.animate([
        { transform: position, opacity: 0 },
        { transform: position, opacity: 1, offset: .24 },
        { transform: position, opacity: 1, offset: .68 },
        { transform: position, opacity: 0 },
    ], { duration: 480, fill: 'both' });
}

async function revealLetters(scene, reducedMotion) {
    if (reducedMotion.matches) {
        scene.dataset.lootIntro = 'skip';
        return;
    }

    const paint = scene.querySelector('.promo-landing__letter .promo-landing__letter-paint');
    try {
        if (paint) {
            const atlas = new Image();
            atlas.src = getComputedStyle(paint).backgroundImage.slice(4, -1).replace(/^["']|["']$/g, '');
            await atlas.decode();
        } else {
            await document.fonts.ready;
        }

        const letter = scene.querySelector('[data-loot-letter]');
        const waiting = letter?.getAnimations().some((animation) => animation.animationName === 'lng26-loot-letter-wait');
        scene.dataset.lootIntro = waiting && !reducedMotion.matches ? 'play' : 'skip';
    } catch {
        scene.dataset.lootIntro = 'skip';
    }
}

export default function initLootChest(root, reducedMotion) {
    const scene = root.querySelector('[data-loot-scene]');
    const chest = root.querySelector('[data-loot-chest]');
    const lid = root.querySelector('[data-loot-lid]');
    const glow = root.querySelector('[data-loot-glow]');
    const anchor = root.querySelector('[data-loot-origin]');
    const layer = root.querySelector('[data-loot-burst]');
    if (!scene || !chest || !lid || !glow || !anchor || !layer) return;
    const movingParts = scene.querySelectorAll('[data-loot-motion]');
    const goldLetters = [...scene.querySelectorAll('[data-loot-gold]')];
    revealLetters(scene, reducedMotion);

    let visible = !('IntersectionObserver' in window);
    const syncAmbientMotion = () => scene.toggleAttribute('data-loot-active', visible && !document.hidden);
    if (!visible) {
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncAmbientMotion();
        }).observe(scene);
    }
    document.addEventListener('visibilitychange', syncAmbientMotion);
    syncAmbientMotion();

    const sprites = spriteNames.map((name) => {
        const image = new Image();
        image.src = `${layer.dataset.lootBurst}loot-${name}.png`;
        image.alt = '';
        image.className = 'promo-loot-burst__particle';
        return image;
    });

    chest.hidden = false;
    chest.addEventListener('click', () => {
        const reduced = reducedMotion.matches;
        const count = reduced ? sprites.length : burstCount;
        if (layer.childElementCount > (reduced ? 0 : burstCount * 2)) return;

        const nextLetter = goldLetters.find((letter) => !letter.hasAttribute('data-loot-gilded'));
        if (nextLetter) {
            nextLetter.setAttribute('data-loot-gilded', '');
            if (!reduced) {
                nextLetter.firstElementChild.animate(
                    [{ scale: 1 }, { scale: 1.25 }, { scale: 1 }],
                    { duration: 320, easing: 'ease-out' },
                );
            }
        } else {
            goldLetters.forEach((letter) => letter.removeAttribute('data-loot-gilded'));
        }

        if (!reduced && !lid.getAnimations().length) {
            lid.animate([
                { transform: rotateLid(0) },
                { transform: rotateLid(-26), offset: .28, easing: 'cubic-bezier(.3,0,.6,1)' },
                { transform: rotateLid(7), offset: .62 },
                { transform: rotateLid(-2), offset: .82 },
                { transform: rotateLid(0) },
            ], { duration: 640, easing: 'cubic-bezier(.2,.7,.3,1)' });
            glow.animate([
                { filter: 'brightness(1)' },
                { filter: 'brightness(1.9)', offset: .3 },
                { filter: 'brightness(1)' },
            ], { duration: 600 });
            for (const part of movingParts) {
                part.animate([
                    { scale: '1' },
                    { scale: '1.03 .96', offset: .2 },
                    { scale: '1' },
                ], { duration: 300 });
            }
        }

        const source = anchor.getBoundingClientRect();
        const bounds = layer.getBoundingClientRect();
        const origin = { x: source.x - bounds.x, y: source.y - bounds.y, top: source.y };
        const viewportHeight = document.documentElement.clientHeight;
        const particles = Array.from({ length: count }, (_, index) => {
            const sprite = sprites[index] ?? sprites[Math.floor(Math.random() * sprites.length)];
            return sprite.cloneNode();
        });
        layer.append(...particles);
        for (const [index, image] of particles.entries()) {
            const flight = reduced ? fadeLoot(image, origin, index) : launch(image, origin, viewportHeight);
            const remove = () => image.remove();
            flight.finished.then(remove, remove);
        }
    });
}
