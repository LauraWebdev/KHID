import { execFile } from 'node:child_process';

const BUTTONS = ['minimize', 'maximize', 'close'];
const GNOME_DEFAULT = 'appmenu:close';
const SETTING = ['org.gnome.desktop.wm.preferences', 'button-layout'];
const TIMEOUT = 2000;

// Get GNOME button layout
function parseButtonLayout(layout) {
    const [start = '', end = ''] = String(layout ?? '').split(':');
    const read = (side) => [...new Set(side.split(',').map((name) => name.trim()))].filter((name) => BUTTONS.includes(name));
    return { start: read(start), end: read(end) };
}

function run(command, args) {
    return new Promise((resolve) => {
        execFile(command, args, { timeout: TIMEOUT }, (error, stdout) => resolve(error ? null : stdout));
    });
}

async function readGnomeButtonLayout() {
    const outputs = [await run('gdbus', ['call', '--session', '--dest', 'org.freedesktop.portal.Desktop', '--object-path', '/org/freedesktop/portal/desktop', '--method', 'org.freedesktop.portal.Settings.Read', ...SETTING]), await run('gsettings', ['get', ...SETTING])];
    for (const output of outputs) {
        const layout = output?.match(/'([^']*)'/)?.[1];
        if (layout?.includes(':')) return layout;
    }
    return GNOME_DEFAULT;
}

async function getWindowControls(platform = process.platform) {
    if (platform !== 'linux') {
        return { start: [], end: BUTTONS };
    }
    const controls = parseButtonLayout(await readGnomeButtonLayout());
    
    return controls.start.includes('close') || controls.end.includes('close') ? controls : { ...controls, end: [...controls.end, 'close'] };
}

export { getWindowControls, parseButtonLayout };
