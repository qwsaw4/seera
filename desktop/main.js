const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path');

/* Seera desktop — the same app, in its own window, with no browser around it. */
const APP_FILE = path.join(__dirname, 'app', 'gym', 'index.html');

function createWindow() {
  const win = new BrowserWindow({
    width: 1500,
    height: 940,
    minWidth: 1100,
    minHeight: 700,
    title: 'سيرة — إدارة الجيم',
    backgroundColor: '#f4f6f8',
    icon: path.join(__dirname, 'icon.ico'),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, spellcheck: false }
  });
  win.setMenuBarVisibility(false);
  win.loadFile(APP_FILE);
  win.webContents.on('did-finish-load', () => {
    /* this is the paid program, not the demo: drop the demo strip */
    win.webContents.insertCSS('.demo-strip{display:none!important}');
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  return win;
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
process.on('uncaughtException', (e) => {
  try { dialog.showErrorBox('سيرة', 'حصل خطأ في التشغيل: ' + e.message); } catch (_) {}
});
