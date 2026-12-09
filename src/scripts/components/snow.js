import { compactLayoutMedia } from '@data/site';

const STORAGE_KEY = 'lng26-snow';
// Match the desktop mode palettes using the snowflakes published in the UI Kit.
const SNOW_SPRITES = {
    storm: ['storm-01', 'storm-02', 'storm-03', 'storm-04', 'storm-05', 'storm-06', 'storm-09', 'storm-10', 'storm-11', 'storm-12', 'storm-13'],
    classic: ['classic-01', 'classic-02', 'classic-03', 'classic-04', 'classic-05', 'classic-06', 'classic-07', 'classic-08'],
    fun: ['arrows', 'pair', 'up', 'burst'],
    off: [],
};
const MODES = Object.keys(SNOW_SPRITES);
const CELL = 2;
const FRAME = 1000 / 60;
const MAX_CANVAS_PIXELS = 4_000_000;
const MAX_SNOW_DPR = 1.5;
const FADE = 400;
const MELT = 500;
const CAP_BOTTOM_THICKNESS = 3;
// Left inset, right inset, Figma layer height and lower edge relative to the tile.
const DESKTOP_CAPS = {
    '': [28, 28, 18, 7],
    hero: [28, 28, 18, 5],
    'desktop-section': [30, 30, 18, 7],
    section: [37, 23, 18, 8],
    prize: [12, 12, 14, 4],
    'desktop-action': [15, 9, 14, 6],
};
const MOBILE_CAPS = {
    '': [14, 14, 16, 7],
    'mobile-section': [14, 14, 16, 2],
    section: [15, 13, 16, 7],
    prize: [8, 8, 12, 4],
    'mobile-tip': [2, 2, 16, 4],
    'mobile-rule': [8, 8, 12, 0],
};
// The 40px Figma symbols were exported with 28px of shadow space on each side.
const SNOW_SPRITE_SCALE = (40 + 2 * 28) / 40;
const random = (min, max) => min + Math.random() * (max - min);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function loadImage(src) {
    return new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = src;
    });
}

async function loadSprites(assetBase, mode) {
    const names = SNOW_SPRITES[mode];
    const [sheet, ...images] = await Promise.all([
        loadImage(`${assetBase}snow-${mode}-soft.webp`),
        ...names.map((name) => loadImage(`${assetBase}snow-${name}.png`)),
    ]);
    // The pre-blurred sheet has one square cell per sprite, in palette order.
    const cell = sheet?.naturalHeight ?? 0;
    const hasSoftSprites = cell > 0 && sheet.naturalWidth === cell * names.length;
    return images.flatMap((image, index) => {
        if (!image) return [];
        const regular = { image, x: 0, size: image.naturalWidth };
        const small = hasSoftSprites ? { image: sheet, x: index * cell, size: cell } : regular;
        return [{ regular, small, opacity: names[index] === 'storm-06' ? 0.45 : 1 }];
    });
}

function loadCapArtwork(assetBase) {
    return new Promise((resolve) => {
        const image = new Image();
        image.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            const context = canvas.getContext('2d');
            if (!context) { resolve(null); return; }
            context.drawImage(image, 0, 0);
            const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
            const outline = new Float32Array(canvas.width);
            for (let x = 0; x < canvas.width; x++) {
                for (let y = 0; y < canvas.height; y++) {
                    if (data[(y * canvas.width + x) * 4 + 3] < 128) continue;
                    outline[x] = 1 - y / canvas.height;
                    break;
                }
            }
            resolve({ image, outline });
        };
        image.onerror = () => resolve(null);
        image.src = assetBase + 'snow-cap.webp';
    });
}

function makeCap(length, artwork, height) {
    const size = Math.max(2, Math.floor(length / CELL));
    const base = new Float32Array(size);
    const profile = new Float32Array(size);
    const bumps = [];
    let x = 0;
    while (x < length) {
        const width = random(14, 44);
        bumps.push({ x: x + width / 2, width, fill: 0 });
        x += width;
    }
    for (const bump of bumps) {
        bump.x *= length / x;
        bump.width *= length / x;
    }
    if (artwork) {
        const { outline } = artwork;
        for (let i = 0; i < size; i++) {
            const index = Math.round(i / (size - 1) * (outline.length - 1));
            base[i] = Math.max(0, outline[index] * height - CAP_BOTTOM_THICKNESS);
        }
    }
    return { base, profile, bumps, artwork, height, dirty: true };
}

function deposit(cap, x, amount) {
    cap.dirty = true;
    cap.artwork = null;
    const offset = x - cap.left;
    const nearest = cap.bumps.reduce((a, b) => Math.abs(a.x - offset) < Math.abs(b.x - offset) ? a : b);
    nearest.fill = Math.min(1, nearest.fill + amount * 0.23);
    const center = offset / CELL;
    const radius = 16 / CELL;
    for (let i = Math.max(0, Math.ceil(center - radius)); i <= Math.min(cap.base.length - 1, Math.floor(center + radius)); i++) {
        const growth = (1 - Math.abs(i - center) / radius) * amount * 0.55;
        cap.base[i] = Math.min(cap.maxBase, cap.base[i] + growth);
    }
}

function updateProfile(cap) {
    if (!cap.dirty) return;
    cap.dirty = false;
    const { base, profile, bumps, maxBump } = cap;
    profile.fill(0);
    for (const bump of bumps) {
        if (bump.fill < 0.01) continue;
        const half = bump.width / 2;
        const start = Math.max(0, Math.ceil((bump.x - half) / CELL));
        const end = Math.min(base.length - 1, Math.floor((bump.x + half) / CELL));
        for (let i = start; i <= end; i++) {
            const distance = (i * CELL - bump.x) / half;
            profile[i] = Math.max(profile[i], Math.sqrt(Math.max(0, 1 - distance * distance)) * bump.fill * maxBump);
        }
    }
    for (let i = 0; i < base.length; i++) {
        const edge = Math.min(i * CELL, cap.right - cap.left - i * CELL);
        const rounding = Math.min(1, Math.sqrt(edge / 10));
        const smooth = (base[i] * 2 + (base[i - 1] ?? base[i]) + (base[i + 1] ?? base[i])) / 4;
        const height = (smooth + profile[i] * Math.min(1, smooth / 1.2)) * rounding;
        profile[i] = height > 0.3 ? height : 0;
    }
}

function drawCap(context, cap, opacity, dpr) {
    if (!cap.artwork && !cap.profile.some(Boolean)) return;
    const { left, right, top, profile, artwork, height } = cap;
    const bottom = top + CAP_BOTTOM_THICKNESS * opacity;
    context.save();
    context.globalAlpha = opacity;
    context.shadowColor = 'rgba(37,95,228,.18)';
    context.shadowBlur = 3 * dpr;
    context.shadowOffsetY = dpr;
    if (artwork) {
        const depth = height * opacity;
        context.drawImage(artwork.image, left, bottom - depth, right - left, depth);
        context.restore();
        return;
    }

    const color = context.createLinearGradient(0, bottom - height * .66, 0, bottom);
    color.addColorStop(0, '#fff');
    color.addColorStop(1, '#f5f6fb');
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(left, top);
    for (let i = 1; i < profile.length; i++) {
        context.lineTo(left + i * CELL, top - profile[i] * opacity);
    }
    context.lineTo(right, top);
    for (let i = profile.length - 1; i > 0; i--) {
        const thickness = Math.min(profile[i], CAP_BOTTOM_THICKNESS) * opacity;
        context.lineTo(left + i * CELL, top + thickness);
    }
    context.closePath();
    context.fill();
    context.restore();
}

function createSnow(root, reducedMotion, mobile) {
    const layer = root.querySelector('[data-snow-layer]');
    if (!layer) return;
    const surface = layer.parentElement;
    const canvas = layer.querySelector('.promo-snow__front');
    const front = canvas?.getContext('2d');
    if (!front) return;

    const tiles = [...root.querySelectorAll('[data-snow-cap]')];
    const cutouts = [...root.querySelectorAll('img[data-snow-cutout]')];
    const caps = new Map();
    const spriteLoads = new Map();
    const puffs = [];
    let flakes = [];
    let visibleCaps = [];
    let visibleCutouts = [];
    let mode = 'off';
    let sprites = [];
    let frame = 0;
    let previous = 0;
    let generation = 0;
    let collected = 0;
    let meltStart = null;
    let measuring = true;
    let seedCaps = true;
    let capArtwork;
    let height = 0;
    let bounds;
    let paint = { left: 0, top: 0, width: 0, height: 0, dpr: 1 };
    let viewport = { left: 0, right: 0, top: 0, bottom: 0 };

    loadCapArtwork(layer.dataset.snowAssets).then((artwork) => {
        capArtwork = artwork;
        if (!seedCaps || !artwork) return;
        caps.clear();
        invalidateLayout();
    });

    function requestFrame() {
        if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
    }

    function invalidateLayout() {
        measuring = true;
        if (mode !== 'off' || meltStart !== null) requestFrame();
    }

    function clearCaps() {
        caps.clear();
        visibleCaps = [];
        meltStart = null;
        seedCaps = false;
    }

    function measure() {
        measuring = false;
        const width = document.documentElement.clientWidth;
        height = window.innerHeight;
        const rect = surface.getBoundingClientRect();
        if (bounds) {
            const dx = rect.left - bounds.left;
            const dy = rect.top - bounds.top;
            if (Math.abs(dy) > height * 0.75) {
                flakes = [];
                puffs.length = 0;
            } else if (dx || dy) {
                for (const particle of [...flakes, ...puffs]) {
                    particle.x += dx;
                    particle.y += dy;
                }
            }
        }
        bounds = rect;

        // Keep a strip of the page painted on either side of the viewport.
        // The absolute canvas scrolls with the tiles even between animation frames.
        const overscan = Math.ceil(height / 4);
        const left = Math.max(0, Math.floor(-rect.left));
        const paintWidth = Math.max(1, Math.min(width, Math.ceil(rect.width - left)));
        const paintHeight = Math.max(1, Math.min(Math.ceil(rect.height), height + 2 * overscan));
        const top = clamp(Math.floor(-rect.top) - overscan, 0, Math.max(0, Math.ceil(rect.height) - paintHeight));
        const dpr = Math.min(window.devicePixelRatio || 1, MAX_SNOW_DPR, Math.sqrt(MAX_CANVAS_PIXELS / (paintWidth * paintHeight)));
        const pixelWidth = Math.max(1, Math.round(paintWidth * dpr));
        const pixelHeight = Math.max(1, Math.round(paintHeight * dpr));
        layer.style.setProperty('--snow-window-left', `${left}px`);
        layer.style.setProperty('--snow-window-top', `${top}px`);
        layer.style.setProperty('--snow-window-width', `${paintWidth}px`);
        layer.style.setProperty('--snow-window-height', `${paintHeight}px`);
        paint = { left: rect.left + left, top: rect.top + top, width: paintWidth, height: paintHeight, dpr };
        if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
            canvas.width = pixelWidth;
            canvas.height = pixelHeight;
        }
        viewport = {
            left: clamp(rect.left, 0, width),
            right: clamp(rect.right, 0, width),
            top: clamp(rect.top, 0, height),
            bottom: clamp(rect.bottom, 0, height),
        };
        visibleCutouts = cutouts.map((image) => ({ image, rect: image.getBoundingClientRect() }))
            .filter(({ rect: cutout }) => cutout.bottom > paint.top && cutout.top < paint.top + paint.height);
        visibleCaps = [];
        const narrow = mobile.matches;
        const capLayouts = narrow ? MOBILE_CAPS : DESKTOP_CAPS;
        for (const tile of tiles) {
            const kind = tile.dataset.snowCap;
            const layout = capLayouts[kind];
            if (!layout) continue;
            let [leftInset, rightInset, capHeight, lowerEdge] = layout;
            if (kind === 'prize') {
                const index = Number(tile.dataset.openPrize);
                if (tile.hasAttribute('data-prize-waiting') || tile.hasAttribute('data-prize-entering')) continue;
                if (narrow ? ![0, 2, 3, 5, 6, 8, 9].includes(index) : index % 2 === 0) continue;
                if (!narrow && index >= 5) lowerEdge += 2;
            }
            const rect = tile.getBoundingClientRect();
            if (rect.width < 20 || rect.height === 0 || rect.top < paint.top - 5 || rect.top > paint.top + paint.height + 16) continue;
            if (kind === 'mobile-tip') {
                const slider = tile.closest('[data-slide-viewport]').getBoundingClientRect();
                if (tile.closest('[inert]') || rect.left < slider.left || rect.right > slider.right) continue;
            }
            const left = rect.left + Math.min(leftInset, rect.width / 4);
            const right = rect.right - Math.min(rightInset, rect.width / 4);
            const length = right - left;
            let cap = caps.get(tile);
            if (!cap || cap.height !== capHeight || cap.base.length !== Math.max(2, Math.floor(length / CELL))) {
                cap = makeCap(length, seedCaps && mode !== 'off' ? capArtwork : null, capHeight);
                caps.set(tile, cap);
            }
            Object.assign(cap, {
                left,
                right,
                top: rect.top + lowerEdge - CAP_BOTTOM_THICKNESS,
                maxBase: capHeight * .74,
                maxBump: narrow ? 5 : 7,
                dirty: true,
            });
            visibleCaps.push(cap);
        }
    }

    function spawn(flake, initial) {
        const small = flake.kind === 'small';
        const reduced = reducedMotion.matches;
        const entryY = viewport.top - height * (reduced ? 0.65 : 2.15);
        const size = small ? random(8, 16) : mode === 'fun' ? random(14, 26) : random(18, 32);
        Object.assign(flake, {
            sprite: sprites[Math.floor(random(0, sprites.length))],
            size: size * (mobile.matches ? 0.85 : 1),
            x: random(viewport.left - 20, viewport.right + 20),
            y: initial ? random(entryY, viewport.bottom) : random(viewport.top - height * 0.8, viewport.top - 25),
            velocity: small ? random(0.25, 0.55) : random(0.55, 1.1),
            sway: random(0.25, 0.7),
            phase: random(0, Math.PI * 2),
            drift: random(-0.25, 0.25),
            frequency: random(0.6, 1.4),
            opacity: small ? random(0.5, 0.8) * 0.75 : random(0.85, 1),
            age: reduced ? FADE : 0,
            generation,
        });
    }

    function land(flake, previousY) {
        const foot = flake.size * 0.35;
        for (const cap of visibleCaps) {
            if (flake.x < cap.left || flake.x >= cap.right) continue;
            const index = clamp(Math.floor((flake.x - cap.left) / CELL), 0, cap.profile.length - 1);
            const top = cap.top - cap.profile[index];
            if (previousY + foot <= top && flake.y + foot >= top) {
                deposit(cap, flake.x, flake.size / 24);
                return true;
            }
        }
        return false;
    }

    function draw(now) {
        frame = 0;
        const reduced = reducedMotion.matches;
        if (!reduced && !measuring && previous && now - previous < FRAME - 1) {
            requestFrame();
            return;
        }
        if (measuring) measure();
        const elapsed = reduced ? 0 : previous ? Math.min(34, now - previous) : FRAME;
        const dt = elapsed / FRAME;
        previous = now;
        const time = now / 1000;
        const wind = reduced ? 0 : Math.sin(time * 0.17) * 0.22 + Math.sin(time * 0.41 + 1.3) * 0.12;
        const capOpacity = meltStart === null ? 1 : Math.max(0, 1 - (now - meltStart) / MELT);

        front.setTransform(paint.dpr, 0, 0, paint.dpr, -paint.left * paint.dpr, -paint.top * paint.dpr);
        front.clearRect(paint.left, paint.top, paint.width, paint.height);
        if (viewport.right <= viewport.left || viewport.bottom <= viewport.top) {
            previous = 0;
            if (mode === 'off') {
                flakes = [];
                puffs.length = 0;
                clearCaps();
                layer.hidden = true;
            }
            return;
        }
        if (sprites.length) {
            const counts = mobile.matches ? { small: 28, regular: 38 } : { small: 60, regular: 80 };
            const active = { small: 0, regular: 0 };
            for (const flake of flakes) {
                if (flake.generation === generation) active[flake.kind]++;
            }
            for (const kind of ['small', 'regular']) {
                const target = Math.round(counts[kind] * (reduced ? 0.3 : 1));
                for (let count = active[kind]; count < target; count++) {
                    const flake = { kind };
                    spawn(flake, true);
                    flakes.push(flake);
                }
            }
        }

        front.save();
        for (const cap of visibleCaps) {
            updateProfile(cap);
            drawCap(front, cap, capOpacity, paint.dpr);
        }
        front.save();
        front.globalCompositeOperation = 'destination-out';
        for (const { image, rect: { x, y, width, height } } of visibleCutouts) {
            if (image.complete && image.naturalWidth && width && height) front.drawImage(image, x, y, width, height);
        }
        front.restore();
        flakes = flakes.filter((flake) => {
            const current = flake.generation === generation;
            const small = flake.kind === 'small';
            flake.age = clamp(flake.age + (current ? elapsed : -elapsed), 0, FADE);
            if (!current && flake.age === 0) return false;
            const previousY = flake.y;
            flake.y += flake.velocity * dt;
            flake.x += (wind + flake.drift + Math.sin(time * flake.frequency + flake.phase) * flake.sway) * dt * (small ? 0.45 : 1);
            if (flake.x < viewport.left - 32) flake.x = viewport.right + 32;
            if (flake.x > viewport.right + 32) flake.x = viewport.left - 32;
            const aboveField = flake.y < viewport.top - height * (reduced ? 0.65 : 2.15) - 32;
            const belowField = flake.y > paint.top + paint.height + 35;
            if (aboveField || belowField || (!reduced && current && !small && land(flake, previousY))) {
                if (current) spawn(flake, aboveField || reduced);
                return current;
            }
            const size = flake.size * SNOW_SPRITE_SCALE;
            if (flake.y + size < paint.top || flake.y - size > paint.top + paint.height) return true;
            front.save();
            front.translate(flake.x, flake.y);
            front.rotate(Math.sin((reduced ? 0 : time * 0.55) + flake.phase) * 0.35);
            front.globalAlpha = flake.opacity * flake.sprite.opacity * flake.age / FADE;
            const sprite = flake.sprite[flake.kind];
            front.drawImage(sprite.image, sprite.x, 0, sprite.size, sprite.size, -size / 2, -size / 2, size, size);
            front.restore();
            return true;
        });
        for (let i = puffs.length - 1; i >= 0; i--) {
            const puff = puffs[i];
            puff.life -= elapsed / 500;
            if (puff.life <= 0) {
                puffs.splice(i, 1);
                continue;
            }
            puff.x += puff.vx * dt;
            puff.y += puff.vy * dt;
            puff.vy += 0.12 * dt;
            front.globalAlpha = puff.life;
            front.fillStyle = '#fff';
            front.beginPath();
            front.arc(puff.x, puff.y, puff.radius, 0, Math.PI * 2);
            front.fill();
        }
        front.restore();

        if (meltStart !== null && capOpacity === 0) clearCaps();
        if (mode !== 'off' || flakes.length || meltStart !== null || puffs.length) {
            if (!reduced) requestFrame();
        }
        else layer.hidden = true;
    }

    function sweep(x, y) {
        if (mode === 'off' || reducedMotion.matches || measuring) return;
        const radius = mobile.matches ? 26 : 22;
        let removed = 0;
        for (const cap of visibleCaps) {
            if (y < cap.top - 12 - radius || y > cap.top + radius) continue;
            const center = x - cap.left;
            if (center < -radius || x > cap.right + radius) continue;
            cap.dirty = true;
            const start = Math.max(0, Math.ceil((center - radius) / CELL));
            const end = Math.min(cap.base.length - 1, Math.floor((center + radius) / CELL));
            for (let i = start; i <= end; i++) {
                const strength = Math.max(0, 1 - Math.abs(i * CELL - center) / radius);
                const amount = cap.base[i] * 0.7 * strength;
                if (amount > 0) cap.artwork = null;
                cap.base[i] -= amount;
                removed += amount * 0.3;
                if (puffs.length < 150 && cap.profile[i] > 0.8 && Math.random() < 0.2 * strength) {
                    puffs.push({ x: cap.left + i * CELL, y: cap.top - cap.profile[i], vx: random(-1.5, 1.5), vy: random(-2.6, -0.8), life: 1, radius: random(1, 2.6) });
                }
            }
            for (const bump of cap.bumps) {
                const strength = Math.max(0, 1 - Math.abs(bump.x - center) / (radius + bump.width / 2));
                const amount = bump.fill * 0.7 * strength;
                bump.fill -= amount;
                removed += amount * bump.width * 0.12;
            }
        }
        if (removed > 0.05) {
            collected += removed;
            root.dispatchEvent(new CustomEvent('lng26:snow-collected', { detail: { total: collected, amount: removed } }));
        }
    }

    root.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'touch') sweep(event.clientX, event.clientY);
    }, { passive: true });
    root.addEventListener('touchmove', (event) => {
        for (const touch of event.touches) sweep(touch.clientX, touch.clientY);
    }, { passive: true });
    document.addEventListener('scroll', invalidateLayout, { passive: true });
    window.addEventListener('resize', invalidateLayout, { passive: true });
    mobile.addEventListener('change', () => {
        flakes = [];
        invalidateLayout();
    });
    root.addEventListener('lng26:prize-layout', invalidateLayout);
    document.addEventListener('visibilitychange', () => {
        previous = 0;
        if (document.hidden) {
            cancelAnimationFrame(frame);
            frame = 0;
            return;
        }
        invalidateLayout();
    });
    const observer = new ResizeObserver(invalidateLayout);
    for (const element of [root, ...tiles]) observer.observe(element);

    return function setSnowMode(nextMode, refresh = false) {
        if (nextMode === mode && !refresh) return;
        const reduced = reducedMotion.matches;
        mode = nextMode;
        generation++;
        const currentGeneration = generation;
        sprites = [];
        if (reduced || refresh) {
            previous = 0;
            flakes = [];
            puffs.length = 0;
            if (meltStart !== null) clearCaps();
        }
        if (reduced && mode === 'off') {
            cancelAnimationFrame(frame);
            frame = 0;
            clearCaps();
            layer.hidden = true;
            return;
        }
        if (mode === 'off') {
            meltStart = performance.now();
        } else {
            meltStart = null;
            measuring = true;
            layer.hidden = false;
            if (!spriteLoads.has(mode)) spriteLoads.set(mode, loadSprites(layer.dataset.snowAssets, mode));
            spriteLoads.get(mode).then((loaded) => {
                if (generation === currentGeneration) {
                    sprites = loaded;
                    requestFrame();
                }
            });
        }
        requestFrame();
    };
}

export default function initSnow(root) {
    const menu = root.querySelector('[data-snow-menu]');
    if (!menu || menu.dataset.snowReady) return;
    const trigger = menu.querySelector('[data-snow-toggle]');
    const inlineTrigger = root.querySelector('[data-snow-inline-toggle]');
    const panel = menu.querySelector('[data-snow-panel]');
    const backdrop = menu.querySelector('[data-snow-backdrop]');
    const options = [...menu.querySelectorAll('[data-snow-mode]')];
    const mobile = matchMedia(compactLayoutMedia);
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const setSnowMode = createSnow(root, reducedMotion, mobile);
    const dock = menu.closest('[data-snow-dock]');
    const date = root.querySelector('.promo-toolbar__date');
    let positionFrame = 0;
    let open = false;
    let opener = trigger;
    if (dock && date) {
        const align = () => dock.style.setProperty('--snow-date-offset', `${date.offsetWidth + 8}px`);
        new ResizeObserver(align).observe(date);
        align();
        new ResizeObserver(requestMobilePosition).observe(dock);
    }
    let mode = 'storm';
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (MODES.includes(stored)) mode = stored;
    } catch { /* The active choice still works if storage is unavailable. */ }

    function activeTrigger() {
        return mobile.matches && !open && !menu.hasAttribute('data-snow-pinned') ? inlineTrigger : trigger;
    }

    function syncMobilePosition() {
        if (!mobile.matches || !dock) return;

        const bounds = dock.getBoundingClientRect();
        const anchor = menu.getBoundingClientRect();
        const visibleTop = anchor.top - 12;
        const pinned = inlineTrigger.getBoundingClientRect().bottom <= visibleTop;
        menu.toggleAttribute('data-snow-pinned', pinned);
        trigger.inert = activeTrigger() !== trigger;
        if (!open) return;

        const top = Math.max(bounds.top, visibleTop);
        const bottom = Math.min(bounds.bottom, document.documentElement.clientHeight);
        const panelHeight = Math.floor(bottom - anchor.bottom - 22);
        if (panelHeight < 20) {
            close();
            return;
        }

        menu.style.setProperty('--snow-panel-max-height', `${panelHeight}px`);
        menu.style.setProperty('--snow-backdrop-top', `${Math.ceil(top - anchor.top)}px`);
        menu.style.setProperty('--snow-backdrop-height', `${Math.floor(bottom - top)}px`);
    }

    function requestMobilePosition() {
        if (!mobile.matches || positionFrame) return;
        positionFrame = requestAnimationFrame(() => {
            positionFrame = 0;
            syncMobilePosition();
        });
    }

    function syncDialog() {
        const modal = open && mobile.matches;
        menu.toggleAttribute('data-snow-open', open);
        trigger.inert = activeTrigger() !== trigger;
        trigger.setAttribute('aria-expanded', String(open));
        inlineTrigger.setAttribute('aria-expanded', String(open));
        trigger.setAttribute('aria-label', open ? trigger.dataset.snowCloseLabel : trigger.dataset.snowLabel);
        panel.inert = !open;
        if (modal) {
            menu.setAttribute('role', 'dialog');
            menu.setAttribute('aria-modal', 'true');
            menu.setAttribute('aria-labelledby', 'promo-snow-title');
            panel.removeAttribute('role');
        } else {
            menu.removeAttribute('role');
            menu.removeAttribute('aria-modal');
            menu.removeAttribute('aria-labelledby');
            panel.setAttribute('role', 'dialog');
        }
    }

    function show(from) {
        opener = from;
        open = true;
        syncDialog();
        syncMobilePosition();
        if (open) options.find((option) => option.checked)?.focus({ preventScroll: true });
    }

    function close(restoreFocus = false) {
        open = false;
        syncDialog();
        if (restoreFocus) {
            const target = opener === trigger || opener === inlineTrigger ? activeTrigger() : opener;
            target.focus({ preventScroll: true });
        }
    }

    menu.dataset.snowReady = 'true';
    for (const option of options) {
        option.checked = option.value === mode;
        option.addEventListener('change', () => {
            if (!option.checked) return;
            mode = option.value;
            try {
                localStorage.setItem(STORAGE_KEY, mode);
            } catch { /* Keep the choice for this visit. */ }
            setSnowMode?.(mode);
        });
    }
    for (const toggle of [inlineTrigger, trigger]) {
        toggle.addEventListener('click', () => {
            if (open) close(true);
            else show(toggle);
        });
    }
    root.addEventListener('click', (event) => {
        const from = event.target.closest('[data-promo-snow]');
        if (!from) return;
        event.preventDefault();
        show(from);
    });
    backdrop.addEventListener('click', () => close(true));
    document.addEventListener('click', (event) => {
        if (open && !menu.contains(event.target) && !opener.contains(event.target)) close();
    });
    document.addEventListener('keydown', (event) => {
        if (!open) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            close(true);
        } else if (event.key === 'Tab' && mobile.matches) {
            event.preventDefault();
            const next = document.activeElement === trigger ? options.find((option) => option.checked) : trigger;
            next?.focus({ preventScroll: true });
        }
    });
    window.addEventListener('scroll', requestMobilePosition, { passive: true });
    window.addEventListener('resize', requestMobilePosition);
    mobile.addEventListener('change', () => {
        syncDialog();
        requestMobilePosition();
    });
    reducedMotion.addEventListener('change', () => setSnowMode?.(mode, true));
    syncDialog();
    requestMobilePosition();
    setSnowMode?.(mode);
}
