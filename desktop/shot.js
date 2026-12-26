const path = require('path');
const { app, BrowserWindow } = require('electron');

/* Screenshot harness: runs the packaged app in a real window and saves what is on screen. */
app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 1500, height: 940, show: true, title: 'سيرة — إدارة الجيم',
    backgroundColor: '#f4f6f8', webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, 'app', 'gym', 'index.html'));
  win.webContents.on('did-finish-load', () => {
    win.webContents.insertCSS('.demo-strip{display:none!important}');
    setTimeout(async () => {
      const img = await win.webContents.capturePage();
      require('fs').writeFileSync(process.env.SEERA_SHOT, img.toPNG());
      app.quit();
    }, 2500);
  });
});
