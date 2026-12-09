import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import { format } from 'prettier';

const funpayAssets = {
    target: 'https://funpay.com',
    changeOrigin: true,
    configure(proxy) {
        proxy.on('proxyReq', (request) => {
            request.removeHeader('cookie');
            request.removeHeader('authorization');
        });
    },
};

export default defineConfig({
    server: { port: 3000 },
    devToolbar: { enabled: false },
    compressHTML: false,
    integrations: [{
        name: 'readable-html',
        hooks: {
            async 'astro:build:done'({ assets }) {
                const files = [...assets.values()].flat().filter(file => file.pathname.endsWith('.html'));
                await Promise.all(files.map(async (file) => {
                    const html = await readFile(file, 'utf8');
                    const formatted = await format(html, { parser: 'html', tabWidth: 4, printWidth: 110 });
                    await writeFile(file, formatted.replaceAll('\u00a0', '&nbsp;'));
                }));
            },
        },
    }],
    build: {
        format: 'file',
        inlineStylesheets: 'never',
    },
    vite: {
        server: {
            proxy: {
                '^/\\d+/css/main\\.css$': funpayAssets,
                '^/\\d+/fonts/': funpayAssets,
                '/fonts/fa-5.15.4/': funpayAssets,
                '^/(?:\\d+/)?img/layout/': funpayAssets,
            },
        },
        build: {
            assetsInlineLimit: 0,
            cssCodeSplit: false,
            rolldownOptions: {
                output: {
                    assetFileNames: ({ names }) => names.some((name) => name.endsWith('.css'))
                        ? 'css/style.css'
                        : 'assets/[name].[hash][extname]',
                },
            },
        },
        environments: {
            client: {
                build: {
                    rolldownOptions: {
                        output: {
                            codeSplitting: false,
                            entryFileNames: 'js/main.js',
                        },
                    },
                },
            },
        },
    },
});
