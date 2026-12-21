// Electron shell for Comet Garden: opens the built single-file game in a desktop window.
const { app, BrowserWindow, Menu } = require('electron')
const path = require('node:path')

function createWindow () {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 520,
    backgroundColor: '#080e20',
    title: 'Comet Garden',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true }
  })
  win.loadFile(path.join(__dirname, 'game', 'index.html'))
  // F11 toggles fullscreen, F12 opens dev tools for bug reports.
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); event.preventDefault() }
    if (input.key === 'F12') { win.webContents.toggleDevTools(); event.preventDefault() }
  })
}

Menu.setApplicationMenu(null)
app.whenReady().then(createWindow)
app.on('window-all-closed', () => app.quit())
