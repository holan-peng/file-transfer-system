import { app, ipcMain, dialog, BrowserWindow, Menu } from 'electron'
import Server from '../server/index'
import { winURL } from '../config/StaticPath'

export default {
  Mainfunc (mainWindow, IsUseSysTitle) {
    ipcMain.handle('IsUseSysTitle', async () => {
      return IsUseSysTitle
    })
    ipcMain.handle('windows-mini', (event, args) => {
      BrowserWindow.fromWebContents(event.sender)?.minimize()
    })
    ipcMain.handle('window-max', async (event, args) => {
      if (BrowserWindow.fromWebContents(event.sender)?.isMaximized()) {
        BrowserWindow.fromWebContents(event.sender)?.restore()
        return { status: false }
      } else {
        BrowserWindow.fromWebContents(event.sender)?.maximize()
        return { status: true }
      }
    })
    ipcMain.handle('window-close', (event, args) => {
      BrowserWindow.fromWebContents(event.sender)?.close()
    })
    ipcMain.handle('open-messagebox', async (event, arg) => {
      const res = await dialog.showMessageBox(mainWindow, {
        type: arg.type || 'info',
        title: arg.title || '',
        buttons: arg.buttons || [],
        message: arg.message || '',
        noLink: arg.noLink || true
      })
      return res
    })
    ipcMain.handle('open-errorbox', (event, arg) => {
      dialog.showErrorBox(
        arg.title,
        arg.message
      )
    })
    ipcMain.handle('statr-server', async () => {
      try {
        const serveStatus = await Server.StatrServer()
        console.log(serveStatus)
        return serveStatus
      } catch (error) {
        dialog.showErrorBox(
          '错误',
          error
        )
      }
    })
    ipcMain.handle('stop-server', async (event, arg) => {
      try {
        const serveStatus = await Server.StopServer()
        return serveStatus
      } catch (error) {
        dialog.showErrorBox(
          '错误',
          error
        )
      }
    })
    ipcMain.handle('open-win', (event, arg) => {
      const ChildWin = new BrowserWindow({
        // height: 915,
        useContentSize: true,
        // width: 1600,
        autoHideMenuBar: true,
        // minWidth: 1600,
        show: false,
        frame: IsUseSysTitle,
        webPreferences: {
          contextIsolation: false,
          nodeIntegration: true,
          webSecurity: true,
          // 如果是开发模式可以使用devTools
          devTools: process.env.NODE_ENV === 'development',
          // devTools: true,
          // 在macos中启用橡皮动画
          scrollBounce: process.platform === 'darwin'
        },
        fullscreen: true,
      })
      ChildWin.loadURL(winURL + `#${arg.url}`)
      ChildWin.webContents.once('dom-ready', () => {
        ChildWin.show()
        ChildWin.webContents.send('send-data', arg.sendData)
        if (arg.IsPay) {
          // 检查支付时候自动关闭小窗口
          const testUrl = setInterval(() => {
            const Url = ChildWin.webContents.getURL()
            if (Url.includes(arg.PayUrl)) {
              ChildWin.close()
            }
          }, 1200)
          ChildWin.on('close', () => {
            clearInterval(testUrl)
          })
        }
      })
    })
    if (process.platform === "darwin") {
      const template = [
        {
          label: "Application",
          submenu: [
            {
              label: "Quit",
              accelerator: "Command+Q",
              click: function() {
                app.quit();
              },
            },
          ],
        },
        {
          label: "Edit",
          submenu: [
            { label: "Undo", accelerator: "CommandOrControl+Z", selector: "undo:" },
            { label: "Redo", accelerator: "Shift+CommandOrControl+Z", selector: "redo:" },
            { label: "Quit", accelerator: "Command+Q", click: function() { app.quit(); }},
            { type: "separator" },
            { label: "Cut", accelerator: "CommandOrControl+X", selector: "cut:" },
            { label: "Copy", accelerator: "CommandOrControl+C", selector: "copy:" },
            { label: "Paste", accelerator: "CommandOrControl+V", selector: "paste:" },
            { label: "Select All", accelerator: "CommandOrControl+A", selector: "selectAll:" },
          ],
        },
      ];
      Menu.setApplicationMenu(Menu.buildFromTemplate(template));
    } else {
      Menu.setApplicationMenu(null);
    }
  }
}
