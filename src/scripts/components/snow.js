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
// On the results page only arrows and classic flakes appear in the blurred layers.
const RESULT_FLAKES = ['arrows', 'classic'];
const RESULT_SPRITES = [...RESULT_FLAKES, 'ticket', 'dot'];
const CELL = 2;
const FRAME = 1000 / 60;
const BACK_FRAME = 1000 / 30;
const MAX_FRAME_DELTA = 50;
const BACK_SPAWN_LEAD = 0.2;
const MAX_CANVAS_PIXELS = 4_000_000;
const MAX_SNOW_DPR = 1.5;
const BACK_SNOW_DPR = 0.5;
const FADE = 400;
const POINTER_RADIUS = 80;
const MELT = 500;
const CAP_BOTTOM_THICKNESS = 3;
// Match the calm snowfall on the live Lootery. Fall speeds are in CSS pixels per second.
const SNOW_PLANES = {
    far: { size: [8, 14], speed: [20, 34], narrowScale: 0.75, opacity: [0.86, 0.94] },
    mid: { size: [21, 32], speed: [24, 50], narrowScale: 0.75, opacity: [0.85, 1] },
    near: { size: [45, 72], speed: [38, 58], narrowScale: 0.5, opacity: [0.7, 0.9] },
};
const RESULT_PLANES = {
    far: SNOW_PLANES.far,
    mid: { ...SNOW_PLANES.mid, size: [24, 36], opacity: [0.98, 1] },
    near: { ...SNOW_PLANES.near, opacity: [0.85, 1] },
};
const SWAY_SPEED = 13;
// Left inset, right inset, Figma layer height and lower edge relative to the tile.
const DESKTOP_CAPS = {
    'ticket-main': [40, 54, 18, 3],
    'ticket-stub': [54, 40, 18, 1],
    'results-video': [30, 61, 18, 3],
    'results-winners': [30, 51, 18, 9],
    '': [28, 28, 18, 7],
    'desktop-section': [30, 30, 18, 7],
    section: [37, 23, 18, 8],
    prize: [12, 12, 14, 4],
    'desktop-action': [15, 9, 14, 6],
};
const MOBILE_CAPS = {
    'ticket-mobile': [30, 30, 18, 9],
    'results-video': [30, 30, 18, 3],
    'results-winners': [30, 30, 18, 7],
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
    const results = mode === 'results';
    const names = results ? RESULT_SPRITES : SNOW_SPRITES[mode];
    const softCount = results ? RESULT_FLAKES.length : names.length;
    const [sheet, ...images] = await Promise.all([
        loadImage(`${assetBase}snow-${mode}-soft.webp`),
        ...names.map((name) => loadImage(`${assetBase}snow-${name}.png`)),
    ]);
    // The atlas has a 64px far row and a 128px near row with a softer edge than the original sprite.
    const farCell = 64;
    const nearCell = 128;
    const hasNear = sheet?.naturalHeight === farCell + nearCell && sheet.naturalWidth === softCount * nearCell;
    const hasFar = hasNear || (sheet?.naturalHeight === farCell && sheet.naturalWidth === softCount * farCell);
    const sprites = images.flatMap((image, index) => {
        if (!image) return [];
        const name = names[index];
        const mid = { image, x: 0, y: 0, size: image.naturalWidth };
        const far = hasFar ? { image: sheet, x: index * farCell, y: 0, size: farCell } : mid;
        const near = hasNear ? { image: sheet, x: index * nearCell, y: farCell, size: nearCell } : mid;
        return [{ name, mid, far, near, opacity: name === 'storm-06' ? 0.45 : 1 }];
    });
    const blurred = results ? sprites.filter(sprite => RESULT_FLAKES.includes(sprite.name)) : sprites;
    return { mid: sprites, far: blurred, near: blurred };
}

function loadCapOutline(assetBase) {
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
            resolve(outline);
        };
        image.onerror = () => resolve(null);
        image.src = assetBase + 'snow-cap.webp';
    });
}

function makeCap(length, outline, height) {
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
    if (outline) {
        for (let i = 0; i < size; i++) {
            const index = Math.round(i / (size - 1) * (outline.length - 1));
            base[i] = Math.max(0, outline[index] * height - CAP_BOTTOM_THICKNESS);
        }
    }
    return { base, profile, bumps, height, path: null, dirty: true };
}

function deposit(cap, x, amount) {
    cap.dirty = true;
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

    cap.path = null;
    if (!profile.some(Boolean)) return;
    const length = cap.right - cap.left;
    const path = new Path2D();
    path.moveTo(0, 0);
    for (let i = 1; i < profile.length; i++) {
        const height = profile[i];
        const nextHeight = profile[i + 1] ?? 0;
        path.quadraticCurveTo(i * CELL, -height, (i + 0.5) * CELL, -(height + nextHeight) / 2);
    }
    path.quadraticCurveTo(length, 0, length, 0);
    for (let i = profile.length - 1; i > 0; i--) {
        const thickness = Math.min(profile[i], CAP_BOTTOM_THICKNESS);
        const previousThickness = Math.min(profile[i - 1], CAP_BOTTOM_THICKNESS);
        path.quadraticCurveTo(i * CELL, thickness, (i - 0.5) * CELL, (thickness + previousThickness) / 2);
    }
    path.quadraticCurveTo(0, 0, 0, 0);
    path.closePath();
    cap.path = path;
}

function drawCap(context, cap, opacity, dpr) {
    if (!cap.path || !opacity) return;
    context.save();
    context.translate(cap.left, cap.top);
    context.scale(1, opacity);
    context.globalAlpha = opacity;
    context.shadowColor = 'rgba(37,95,228,.2)';
    context.shadowBlur = 4 * dpr;
    context.shadowOffsetY = 2 * dpr;

    const color = context.createLinearGradient(0, CAP_BOTTOM_THICKNESS - cap.height * .66, 0, CAP_BOTTOM_THICKNESS);
    color.addColorStop(0, '#fff');
    color.addColorStop(.7, '#fafbff');
    color.addColorStop(1, '#e1e9fa');
    context.fillStyle = color;
    context.fill(cap.path);
    context.restore();
}

function createSnow(root, layer, reducedMotion, mobile) {
    const surface = layer.parentElement;
    const front = layer.querySelector('.promo-snow__front')?.getContext('2d');
    const back = layer.querySelector('.promo-snow__back')?.getContext('2d');
    if (!front || !back) return;
    const narrowFlakes = matchMedia('(width < 600px)');
    const planes = layer.dataset.snowPalette === 'results' ? RESULT_PLANES : SNOW_PLANES;

    const tiles = [...root.querySelectorAll('[data-snow-cap]')];
    const caps = new Map();
    const spriteLoads = new Map();
    const puffs = [];
    let flakes = [];
    let visibleCaps = [];
    let mode = 'off';
    let sprites;
    let frame = 0;
    let previous = 0;
    let lastBackFrame = -Infinity;
    let generation = 0;
    let collected = 0;
    let meltStart = null;
    let measuring = true;
    let seedCaps = true;
    let capOutline;
    let height = 0;
    let bounds;
    let paint = { left: 0, top: 0, width: 0, height: 0, frontDpr: 1, backDpr: BACK_SNOW_DPR };
    let pointer;
    let viewport = { left: 0, right: 0, top: 0, bottom: 0 };

    loadCapOutline(layer.dataset.snowAssets).then((outline) => {
        capOutline = outline;
        if (!seedCaps || !outline) return;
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
        const pixelBudget = MAX_CANVAS_PIXELS / (paintWidth * paintHeight);
        const dpr = Math.min(window.devicePixelRatio || 1, MAX_SNOW_DPR, Math.sqrt(pixelBudget));
        // The soft rear sprites need fewer pixels. Keep both canvases within the existing budget.
        const backDpr = Math.min(BACK_SNOW_DPR, dpr / Math.sqrt(8));
        const frontDpr = Math.sqrt(dpr ** 2 - backDpr ** 2);
        layer.style.setProperty('--snow-window-left', `${left}px`);
        layer.style.setProperty('--snow-window-top', `${top}px`);
        layer.style.setProperty('--snow-window-width', `${paintWidth}px`);
        layer.style.setProperty('--snow-window-height', `${paintHeight}px`);
        paint = { left: rect.left + left, top: rect.top + top, width: paintWidth, height: paintHeight, frontDpr, backDpr };
        for (const [canvas, layerDpr] of [[front.canvas, frontDpr], [back.canvas, backDpr]]) {
            const pixelWidth = Math.max(1, Math.floor(paintWidth * layerDpr));
            const pixelHeight = Math.max(1, Math.floor(paintHeight * layerDpr));
            if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
                canvas.width = pixelWidth;
                canvas.height = pixelHeight;
            }
        }
        viewport = {
            left: clamp(rect.left, 0, width),
            right: clamp(rect.right, 0, width),
            top: clamp(rect.top, 0, height),
            bottom: clamp(rect.bottom, 0, height),
        };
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
                cap = makeCap(length, seedCaps && mode !== 'off' ? capOutline : null, capHeight);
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
        const far = flake.kind === 'far';
        const plane = planes[flake.kind];
        const reduced = reducedMotion.matches;
        const backEntry = viewport.top - height * BACK_SPAWN_LEAD;
        const entryY = far ? (reduced ? viewport.top : backEntry) : viewport.top - height * (reduced ? 0.65 : 2.15);
        const restartY = far ? backEntry : viewport.top - height * 0.8;
        const scale = narrowFlakes.matches ? plane.narrowScale : 1;
        const pool = sprites[flake.kind];
        const sprite = pool[Math.floor(random(0, pool.length))];
        const size = sprite.name === 'dot' ? random(10, 21) : random(...plane.size);
        Object.assign(flake, {
            sprite,
            size: size * scale,
            x: random(viewport.left - 20, viewport.right + 20),
            y: initial ? random(entryY, viewport.bottom) : random(restartY, viewport.top - 25),
            velocity: random(...plane.speed),
            pushX: 0,
            pushY: 0,
            phase: random(0, Math.PI * 2),
            drift: random(-3, 3),
            frequency: random(0.21, 1.26),
            opacity: random(...plane.opacity),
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

    function clearLayer(context, dpr) {
        context.setTransform(dpr, 0, 0, dpr, -paint.left * dpr, -paint.top * dpr);
        context.clearRect(paint.left, paint.top, paint.width, paint.height);
    }

    function drawFlake(context, flake, time) {
        // The dot PNG already ends at the edge of its 40px symbol.
        const size = flake.size * (flake.sprite.name === 'dot' ? 1 : SNOW_SPRITE_SCALE);
        const sprite = flake.sprite[flake.kind];
        context.save();
        context.translate(flake.x, flake.y);
        context.rotate(Math.sin(time + flake.phase) * 0.1);
        context.globalAlpha = flake.opacity * flake.sprite.opacity * flake.age / FADE;
        context.drawImage(sprite.image, sprite.x, sprite.y, sprite.size, sprite.size, -size / 2, -size / 2, size, size);
        context.restore();
    }

    function draw(now) {
        frame = 0;
        const reduced = reducedMotion.matches;
        if (!reduced && !measuring && previous && now - previous < FRAME - 1) {
            requestFrame();
            return;
        }
        const paintBack = measuring || reduced || now - lastBackFrame >= BACK_FRAME - 1;
        if (measuring) measure();
        const elapsed = reduced ? 0 : previous ? Math.min(MAX_FRAME_DELTA, now - previous) : FRAME;
        const dt = elapsed / FRAME;
        const seconds = elapsed / 1000;
        previous = now;
        const time = now / 1000;
        const cursor = reduced ? undefined : pointer;
        const damping = 0.82 ** dt;
        const capOpacity = meltStart === null ? 1 : Math.max(0, 1 - (now - meltStart) / MELT);

        clearLayer(front, paint.frontDpr);
        if (paintBack) {
            clearLayer(back, paint.backDpr);
            lastBackFrame = now;
        }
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
        if (sprites) {
            const counts = mobile.matches ? { far: 33, mid: 39, near: 6 } : { far: 71, mid: 85, near: 9 };
            const active = { far: 0, mid: 0, near: 0 };
            for (const flake of flakes) {
                if (flake.generation === generation) active[flake.kind]++;
            }
            for (const kind of Object.keys(counts)) {
                if (!sprites[kind].length) continue;
                const target = Math.round(counts[kind] * (reduced ? 0.3 : 1));
                for (let count = active[kind]; count < target; count++) {
                    const flake = { kind };
                    spawn(flake, true);
                    flakes.push(flake);
                }
            }
        }

        const rotationTime = reduced ? 0 : time * 0.4;
        front.save();
        for (const cap of visibleCaps) {
            updateProfile(cap);
            drawCap(front, cap, capOpacity, paint.frontDpr);
        }
        flakes = flakes.filter((flake) => {
            const current = flake.generation === generation;
            const far = flake.kind === 'far';
            const mid = flake.kind === 'mid';
            flake.age = clamp(flake.age + (current ? elapsed : -elapsed), 0, FADE);
            if (!current && flake.age === 0) return false;
            const previousY = flake.y;
            if (cursor) {
                const dx = flake.x - cursor.x;
                const dy = flake.y - cursor.y;
                const distanceSquared = dx * dx + dy * dy;
                if (distanceSquared > 1 && distanceSquared < POINTER_RADIUS ** 2) {
                    const distance = Math.sqrt(distanceSquared);
                    const force = (1 - distance / POINTER_RADIUS) * (far ? 0.32 : 0.58) * dt;
                    flake.pushX += dx / distance * force;
                    flake.pushY += dy / distance * force;
                }
            }
            flake.pushX *= damping;
            flake.pushY *= damping;
            flake.y += flake.velocity * seconds + flake.pushY * dt;
            const sway = Math.sin(time * flake.frequency + flake.phase) * SWAY_SPEED;
            flake.x += (flake.drift + sway) * seconds + flake.pushX * dt;
            if (flake.x < viewport.left - 32) flake.x = viewport.right + 32;
            if (flake.x > viewport.right + 32) flake.x = viewport.left - 32;
            const aboveField = flake.y < viewport.top - height * (far ? BACK_SPAWN_LEAD : reduced ? 0.65 : 2.15) - 32;
            const belowField = flake.y > paint.top + paint.height + 35;
            if (aboveField || belowField || (!reduced && current && mid && land(flake, previousY))) {
                if (current) spawn(flake, aboveField || reduced);
                return current;
            }
            const radius = flake.size * SNOW_SPRITE_SCALE * Math.SQRT1_2;
            if (!flake.age || flake.y + radius < paint.top || flake.y - radius > paint.top + paint.height ||
                flake.x + radius < paint.left || flake.x - radius > paint.left + paint.width) return true;
            if (!far || paintBack) drawFlake(far ? back : front, flake, rotationTime);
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

    surface.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        if (event.target.closest('dialog[open]')) {
            pointer = undefined;
            return;
        }
        pointer = { x: event.clientX, y: event.clientY };
        sweep(pointer.x, pointer.y);
    }, { passive: true });
    surface.addEventListener('pointerleave', () => { pointer = undefined; }, { passive: true });
    root.addEventListener('touchmove', (event) => {
        for (const touch of event.touches) sweep(touch.clientX, touch.clientY);
    }, { passive: true });
    document.addEventListener('scroll', invalidateLayout, { passive: true });
    window.addEventListener('resize', invalidateLayout, { passive: true });
    narrowFlakes.addEventListener('change', ({ matches }) => {
        for (const flake of flakes) {
            const scale = planes[flake.kind].narrowScale;
            flake.size *= matches ? scale : 1 / scale;
        }
        invalidateLayout();
    });
    mobile.addEventListener('change', () => {
        flakes = [];
        invalidateLayout();
    });
    root.addEventListener('lng26:prize-layout', invalidateLayout);
    document.addEventListener('visibilitychange', () => {
        pointer = undefined;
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
        sprites = null;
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
    const layer = root.querySelector('[data-snow-layer]');
    if (!layer || layer.dataset.snowReady) return;
    const mobile = matchMedia(compactLayoutMedia);
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const setSnowMode = createSnow(root, layer, reducedMotion, mobile);
    if (!setSnowMode) return;
    layer.dataset.snowReady = 'true';

    let mode = 'storm';
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (MODES.includes(stored)) mode = stored;
    } catch { /* The active choice still works if storage is unavailable. */ }
    if (mode !== 'off' && layer.dataset.snowPalette === 'results') mode = 'results';
    reducedMotion.addEventListener('change', () => setSnowMode(mode, true));
    setSnowMode(mode);

    const menu = root.querySelector('[data-snow-menu]');
    if (!menu) return;
    const trigger = menu.querySelector('[data-snow-toggle]');
    const panel = menu.querySelector('[data-snow-panel]');
    const backdrop = menu.querySelector('[data-snow-backdrop]');
    const options = [...menu.querySelectorAll('[data-snow-mode]')];
    const dock = menu.closest('[data-snow-dock]');
    let positionFrame = 0;
    let open = false;
    if (dock) new ResizeObserver(requestMobilePosition).observe(dock);

    function syncMobilePosition() {
        if (!open || !mobile.matches || !dock) return;

        const bounds = dock.getBoundingClientRect();
        const anchor = menu.getBoundingClientRect();
        const visibleTop = anchor.top - 12;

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
        if (!open || !mobile.matches || positionFrame) return;
        positionFrame = requestAnimationFrame(() => {
            positionFrame = 0;
            syncMobilePosition();
        });
    }

    function syncDialog() {
        const modal = open && mobile.matches;
        menu.toggleAttribute('data-snow-open', open);
        trigger.setAttribute('aria-expanded', String(open));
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

    function show() {
        open = true;
        syncDialog();
        syncMobilePosition();
        if (open) options.find((option) => option.checked)?.focus({ preventScroll: true });
    }

    function close(restoreFocus = false) {
        open = false;
        syncDialog();
        if (restoreFocus) {
            trigger.focus({ preventScroll: true });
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
            setSnowMode(mode);
        });
    }
    trigger.addEventListener('click', () => {
        if (open) close(true);
        else show();
    });
    backdrop.addEventListener('click', () => close(true));
    document.addEventListener('click', (event) => {
        if (open && !menu.contains(event.target)) close();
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
    syncDialog();
}
