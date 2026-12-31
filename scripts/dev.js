// Starts the Vite dev server and opens the app on it
import { spawn } from 'node:child_process';
import electronPath from 'electron';
import { createServer } from 'vite';

const server = await createServer();
await server.listen();
const devServerUrl = server.resolvedUrls.local[0];
console.log(`[dev] UI served at ${devServerUrl}`);

// Pass extra arguments on to Electron, e.g. npm run dev -- --remote-debugging-port=9222
const electron = spawn(electronPath, ['.', ...process.argv.slice(2)], {
    stdio: 'inherit',
    env: { ...process.env, KHID_DEV_SERVER_URL: devServerUrl },
});

electron.on('close', async (code) => {
    await server.close();
    process.exit(code ?? 0);
});
