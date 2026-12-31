import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const rendererRoot = fileURLToPath(new URL('./src/renderer', import.meta.url));

const allowDevServerConnection = {
    name: 'khid-dev-csp',
    apply: 'serve',
    transformIndexHtml: (html) => html.replace("default-src 'self';", "default-src 'self'; connect-src 'self' ws://localhost:*;"),
};

// https://vite.dev/config/
export default defineConfig({
    root: rendererRoot,
    base: './',
    plugins: [vue(), allowDevServerConnection],
    resolve: {
        alias: {
            '@': rendererRoot,
        },
    },
    build: {
        outDir: fileURLToPath(new URL('./dist', import.meta.url)),
        emptyOutDir: true,
    },
    server: {
        port: 5173,
        strictPort: true,
        fs: {
            allow: [fileURLToPath(new URL('.', import.meta.url))],
        },
    },
});
