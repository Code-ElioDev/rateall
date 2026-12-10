// Dice alla pagina che gira nell'app per Windows.
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('rateallDesktop', { platform: process.platform });
