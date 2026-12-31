// Bridge between the UI and the main process (see src/main/ipc.js)
const { contextBridge, ipcRenderer } = require('electron');

// Returns a function that removes the listener again
function on(channel, callback) {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on(channel, listener);
    return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('khid', {
    getAppInfo: () => ipcRenderer.invoke('app:info'),
    openExternal: (url) => ipcRenderer.invoke('app:open-external', url),

    getSettings: () => ipcRenderer.invoke('settings:get-all'),
    setSetting: (key, value) => ipcRenderer.invoke('settings:set', key, value),
    selectOutputPath: (currentPath) => ipcRenderer.invoke('dialog:select-output-path', currentPath),

    getSoundtrack: (urlOrSlug) => ipcRenderer.invoke('soundtrack:get', urlOrSlug),
    onSoundtrackVerification: (callback) => on('soundtrack:verification', callback),

    getQueue: () => ipcRenderer.invoke('queue:get'),
    addToQueue: (request) => ipcRenderer.invoke('queue:add', request),
    clearDoneFromQueue: () => ipcRenderer.invoke('queue:clear-done'),
    retryFailedInQueue: () => ipcRenderer.invoke('queue:retry-failed'),
    onQueueUpdated: (callback) => on('queue:updated', callback),
    onQueueItemChanged: (callback) => on('queue:item', callback),
});
