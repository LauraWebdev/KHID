import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const rendererRoot = fileURLToPath(new URL('./src/renderer', import.meta.url));

// The dev server needs a websocket connection, which the CSP of the built app doesn't allow
const allowDevServerConnection = {
    name: 'khid-dev-csp',
    apply: 'serve',
    transformIndexHtml: (html) => html.replace("default-src 'self';", "default-src 'self'; connect-src 'self' ws://localhost:*;"),
};

// https://vite.dev/config/
export default defineConfig({
    root: rendererRoot,
    // The built app is loaded from the file system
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
    },
});
