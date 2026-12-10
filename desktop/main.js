// Rateall per Windows – Copyright 2026 Elio – Apache License 2.0
const { app, BrowserWindow, Menu, shell, session } = require('electron');
const path = require('path');

if (!app.requestSingleInstanceLock()) app.quit();
let win;

function openExternal(u) {
  try { const p = new URL(u); if (p.protocol === 'https:' || p.protocol === 'http:') shell.openExternal(u); } catch (_) {}
}

function createWindow() {
  win = new BrowserWindow({
    width: 1100, height: 820, minWidth: 380, minHeight: 520,
    backgroundColor: '#04070b', title: 'Rateall', autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false
    }
  });
  win.loadFile(path.join(__dirname, 'web', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) { e.preventDefault(); openExternal(url); } });
}

app.whenReady().then(() => {
  // microfono (dettatura) e notifiche solo per le pagine locali dell'app
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) =>
    cb(wc.getURL().startsWith('file://') && (perm === 'media' || perm === 'notifications')));
  session.defaultSession.setPermissionCheckHandler((wc, perm) => perm === 'media' || perm === 'notifications');
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'editMenu' }, { role: 'windowMenu' }]));
  createWindow();
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
