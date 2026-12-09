import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import postcss from 'postcss';
import config from '../astro.config.mjs';

const dist = new URL('../dist/', import.meta.url);
const scope = '.funpay-ny2027';
const base = (config.base ?? '/').replace(/\/?$/, '/');

test('all locales render with the same external CSS and JavaScript files', async () => {
    const expectedPages = {
        'index.html': 'ru',
        'home.html': 'ru',
        'home-eng.html': 'en',
        'home-ua.html': 'uk',
        'participant.html': 'ru',
        'participant-eng.html': 'en',
        'participant-ua.html': 'uk',
        'rules.html': 'ru',
        'rules-eng.html': 'en',
        'rules-ua.html': 'uk',
    };

    const files = await readdir(dist, { recursive: true });
    const pages = new Set(files.filter((file) => file.endsWith('.html')));
    for (const file of Object.keys(expectedPages)) {
        assert.ok(pages.has(file), `Missing page: ${file}`);
    }

    for (const file of pages) {
        const html = await readFile(new URL(file, dist), 'utf8');

        const lang = html.match(/<html lang="([^"]+)"/)?.[1];
        assert.ok(['ru', 'en', 'uk'].includes(lang), file);
        if (file in expectedPages) assert.equal(lang, expectedPages[file], file);

        assert.match(html, /<main class="funpay-ny2027"(?=[\s>])/, file);
        assert.match(html, /\n    <head>\n/, file);
        assert.doesNotMatch(html, /\u00a0/, file);
        if (file.startsWith('home')) assert.match(html, /&nbsp;/, file);
        assert.doesNotMatch(html, /<style\b|\sstyle=/i, file);
        const stylesheets = html.match(/<link\b[^>]*\brel="stylesheet"[^>]*>/g) ?? [];
        assert.equal(stylesheets.length, 1, file);
        assert.equal(stylesheets[0].match(/\bhref="([^"]+)"/)?.[1], `${base}css/style.css`, file);
        const scripts = html.match(/<script\b[^>]*>[\s\S]*?<\/script>/g) ?? [];
        assert.equal(scripts.length, 1, file);
        assert.equal(scripts[0].match(/\bsrc="([^"]+)"[^>]*><\/script>$/)?.[1], `${base}js/main.js`, file);

        for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="(\/[^"]+\.html)"/g)) {
            assert.ok(href.startsWith(base) && pages.has(href.slice(base.length)), `${file} links to ${href}`);
        }
    }

    assert.deepEqual(files.filter((file) => /\.(css|m?js)$/.test(file)).sort(), [
        'css/style.css',
        'js/main.js',
    ]);
});

test('the index links to every campaign page in a new tab', async () => {
    const files = await readdir(dist);
    const pages = files.filter((file) => file.endsWith('.html') && file !== 'index.html');
    const html = await readFile(new URL('index.html', dist), 'utf8');
    const links = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/g)];
    const targets = links.map(([tag, href]) => {
        assert.match(tag, /\btarget="_blank"/, href);
        assert.match(tag, /\brel="noopener"/, href);
        assert.ok(href.startsWith(base), href);
        return href.slice(base.length).split('#', 1)[0];
    });

    assert.deepEqual(targets.sort(), pages.sort());
});

test('participant pages open with the ticket list and guest pages open with the rules', async () => {
    for (const suffix of ['', '-eng', '-ua']) {
        const participantFile = `participant${suffix}.html`;
        const guestFile = `home${suffix}.html`;
        const participant = await readFile(new URL(participantFile, dist), 'utf8');
        const guest = await readFile(new URL(guestFile, dist), 'utf8');

        assert.match(participant, /<button[^>]*data-campaign-tab="tickets"[^>]*aria-selected="true"/, participantFile);
        assert.match(participant, /<div[^>]*data-campaign-panel="tickets"(?![^>]*\shidden\b)[^>]*>/, participantFile);
        assert.match(participant, /<div[^>]*data-campaign-ticket-list(?![^>]*\shidden\b)[^>]*>/, participantFile);
        assert.match(participant, /data-campaign-ticket-number>24</, participantFile);
        assert.match(participant, /data-promo-ticket-count>24</, participantFile);
        assert.doesNotMatch(participant, /campaign-tabs__action--join/, participantFile);
        assert.match(guest, /<button[^>]*data-campaign-tab="rules"[^>]*aria-selected="true"/, guestFile);
        assert.match(guest, /<div[^>]*data-campaign-ticket-list[^>]*\shidden\b/, guestFile);
        assert.equal((guest.match(/<button[^>]*\bdata-campaign-join(?=[\s>])/g) ?? []).length, 2, guestFile);
        assert.doesNotMatch(guest, /<a\b[^>]*\bhref="\.\/participant(?:-eng|-ua)?\.html"/, guestFile);
    }
});

test('the stylesheet stays scoped and uses whole pixels for fixed lengths', async () => {
    const css = await readFile(new URL('css/style.css', dist), 'utf8');
    const stylesheet = postcss.parse(css);
    stylesheet.walkAtRules('import', () => assert.fail('Unexpected CSS import'));
    stylesheet.walkDecls((declaration) => {
        assert.doesNotMatch(declaration.value, /\.\d+px\b/i, declaration.toString());
    });
    stylesheet.walkRules((rule) => {
        if (rule.parent.type === 'atrule' && rule.parent.name.endsWith('keyframes')) {
            assert.match(rule.parent.params, /^lng26-/, 'Animation names must be scoped to the promotion');
            return;
        }
        for (const selector of rule.selectors) {
            const descendant = selector.slice(scope.length).trimStart();
            assert.ok(
                selector === scope || (
                    selector.startsWith(`${scope} `) && !/^[+~]/.test(descendant)
                ) || selector.startsWith(`${scope}>`),
                `Selector escapes promo root: ${selector}`,
            );
        }
    });
});

test('mobile grand-prize slides share content-sized rows', async () => {
    const css = await readFile(new URL('css/style.css', dist), 'utf8');
    const stylesheet = postcss.parse(css);
    const styles = { track: {}, slide: {}, viewport: {} };

    stylesheet.walkAtRules('media', (media) => {
        if (media.params.replace(/\s/g, '') !== '(width<992px)') return;
        media.walkRules((rule) => {
            for (const [part, declarations] of Object.entries(styles)) {
                if (!rule.selectors.includes(`${scope} .promo-feature__${part}`)) continue;
                rule.walkDecls(({ prop, value }) => { declarations[prop] = value; });
            }
        });
    });

    assert.equal(styles.track.display, 'grid');
    assert.equal(styles.track['grid-template-rows'], 'auto auto auto');
    assert.match(styles.slide['grid-row'] ?? '', /^1\s*\/\s*-1$/);
    assert.equal(styles.slide['grid-template-rows'], 'subgrid');
    assert.equal(styles.viewport.height ?? 'auto', 'auto', 'The viewport height must follow the shared rows');
});
