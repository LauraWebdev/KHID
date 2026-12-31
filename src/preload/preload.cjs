const { contextBridge, ipcRenderer } = require('electron');

function on(channel, callback) {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on(channel, listener);
    return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('khid', {
    getAppInfo: () => ipcRenderer.invoke('app:info'),
    openExternal: (url) => ipcRenderer.invoke('app:open-external', url),

    getWindowState: () => ipcRenderer.invoke('window:get-state'),
    minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
    toggleMaximizeWindow: () => ipcRenderer.invoke('window:toggle-maximize'),
    closeWindow: () => ipcRenderer.invoke('window:close'),
    onWindowStateChanged: (callback) => on('window:state', callback),

    getSettings: () => ipcRenderer.invoke('settings:get-all'),
    setSetting: (key, value) => ipcRenderer.invoke('settings:set', key, value),
    selectOutputPath: (currentPath) => ipcRenderer.invoke('dialog:select-output-path', currentPath),

    getSoundtrack: (urlOrSlug) => ipcRenderer.invoke('soundtrack:get', urlOrSlug),
    onSoundtrackVerification: (callback) => on('soundtrack:verification', callback),

    getQueue: () => ipcRenderer.invoke('queue:get'),
    addToQueue: (request) => ipcRenderer.invoke('queue:add', request),
    clearDoneFromQueue: () => ipcRenderer.invoke('queue:clear-done'),
    retryFailedInQueue: () => ipcRenderer.invoke('queue:retry-failed'),
    retryInQueue: (id) => ipcRenderer.invoke('queue:retry', id),
    onQueueUpdated: (callback) => on('queue:updated', callback),
    onQueueItemChanged: (callback) => on('queue:item', callback),
});
