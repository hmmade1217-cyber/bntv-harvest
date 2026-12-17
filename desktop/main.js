// القصة الكاملة — شاشة العرض (Windows). Opens the published display full-screen on the studio screen.
const { app, BrowserWindow, screen, powerSaveBlocker, globalShortcut } = require('electron');
const path = require('path');
// Same exe for both screens: a copy whose name contains "1080" (or run with --size=1080) shows the 1920x1080 version.
const EXE = String(process.env.PORTABLE_EXECUTABLE_FILE || process.execPath);
const HD = /1080/.test(path.basename(EXE)) || process.argv.includes('--size=1080');
const REMOTE = 'https://hmmade1217-cyber.github.io/bntv-harvest/?app=1' + (HD ? '&size=1080' : '');
const LOCAL = path.join(__dirname, 'site', 'index.html');
let win, dispIndex = -1;

if (!app.requestSingleInstanceLock()) { app.quit(); }
app.on('second-instance', () => { if (win) { win.show(); win.focus(); } });

function displays() { return screen.getAllDisplays(); }
// Prefer the wide studio screen (2304x960 ≈ 2.4:1), then any secondary screen, then the main one.
function pickDisplay() {
  const all = displays(), prim = screen.getPrimaryDisplay();
  const wide = all.find(d => HD ? Math.abs(d.size.width / d.size.height - 16 / 9) < .05 && d.id !== prim.id : d.size.width / d.size.height > 2);
  if (wide) return all.indexOf(wide);
  const other = all.find(d => d.id !== prim.id);
  return all.indexOf(other || prim);
}
function placeOn(i) {
  const all = displays(); dispIndex = ((i % all.length) + all.length) % all.length;
  const b = all[dispIndex].bounds;
  win.setFullScreen(false); win.setBounds(b); win.setFullScreen(true);
}
function load() {
  win.loadURL(REMOTE, { extraHeaders: 'pragma: no-cache\ncache-control: no-cache\n' }).catch(() => win.loadFile(LOCAL, HD ? { query: { size: '1080' } } : {}));
}

app.whenReady().then(() => {
  win = new BrowserWindow({
    show: false, frame: false, backgroundColor: '#2A1019', autoHideMenuBar: true,
    title: 'القصة الكاملة', icon: path.join(__dirname, 'site', 'img', 'logo.png'),
    webPreferences: { contextIsolation: true, backgroundThrottling: false }
  });
  win.setMenu(null);
  placeOn(pickDisplay());
  // No internet → fall back to the copy bundled in the app (shows the last content cached on this PC).
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => {
    if (isMain && !String(url).startsWith('file:')) win.loadFile(LOCAL, HD ? { query: { size: '1080' } } : {});
  });
  win.webContents.on('did-finish-load', () => win.webContents.insertCSS('html,body,*{cursor:none!important}'));
  win.webContents.on('before-input-event', (e, inp) => {
    if (inp.type !== 'keyDown') return;
    if (inp.key === 'F11') { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
    else if (inp.key === 'F5' || (inp.control && inp.key.toLowerCase() === 'r')) { e.preventDefault(); load(); }
    else if (inp.control && inp.shift && inp.key.toLowerCase() === 'd') { e.preventDefault(); placeOn(dispIndex + 1); }
    else if (inp.control && inp.key.toLowerCase() === 'q') { e.preventDefault(); app.quit(); }
  });
  win.once('ready-to-show', () => { win.show(); win.focus(); });
  load();
  powerSaveBlocker.start('prevent-display-sleep');
  screen.on('display-added', () => placeOn(pickDisplay()));
  screen.on('display-removed', () => placeOn(pickDisplay()));
});
app.on('window-all-closed', () => app.quit());
