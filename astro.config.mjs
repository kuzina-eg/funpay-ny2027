import { defineConfig } from 'astro/config';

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
