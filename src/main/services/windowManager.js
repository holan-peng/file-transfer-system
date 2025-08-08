import { BrowserWindow, Menu } from 'electron'
import menuconfig from '../config/menu'
import config from '@config'
import setIpc from './ipcMain'
import upload from './checkupdate'
import DownloadUpdate from './downloadFile'
import { winURL, loadingURL } from '../config/StaticPath'

var loadWindow = null
var mainWindow = null

function createMainWindow () {
  /**
   * Initial window options
   */
  mainWindow = new BrowserWindow({
    height: 915,
    useContentSize: true,
    width: 1600,
    minWidth: 1600,
    show: false,
    frame: config.IsUseSysTitle,
    titleBarStyle: 'hidden',
    webPreferences: {
      contextIsolation: false,
      nodeIntegration: true,
      enableRemoteModule:true,
      webSecurity: true,
      // 如果是开发模式可以使用devTools
      // devTools: process.env.NODE_ENV === 'production',
      devTools: process.env.NODE_ENV === 'development',
      // devTools: true,
      // 在macos中启用橡皮动画
      scrollBounce: process.platform === 'darwin'
    }
  })
  // 这里设置只有开发环境才注入显示开发者模式
  if (process.env.NODE_ENV === 'development') {
    menuconfig.push({
      label: '开发者设置',
      submenu: [{
        label: '切换到开发者模式',
        accelerator: 'CmdOrCtrl+I',
        role: 'toggledevtools'
      }]
    })
  }
  // 载入菜单
  const menu = Menu.buildFromTemplate(menuconfig)
  Menu.setApplicationMenu(menu)
  mainWindow.loadURL(winURL)

  setIpc.Mainfunc(mainWindow, config.IsUseSysTitle)
  upload.Update(mainWindow)
  DownloadUpdate.download(mainWindow)

  // mainWindow.webContents.once('dom-ready', () => {
  //   mainWindow.show()
  // })
  mainWindow.webContents.on('ready-to-show', () => {
    mainWindow.show()
  })
  if (config.UseStartupChart) loadWindow.destroy()
  
  if (process.env.NODE_ENV === 'development') mainWindow.webContents.openDevTools(true)
  // if (process.env.NODE_ENV === 'production') mainWindow.webContents.openDevTools(true)
  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function loadingWindow () {
  loadWindow = new BrowserWindow({
    width: 1600,
    height: 915,
    frame: true,
    backgroundColor: '#222',
    skipTaskbar: true,
    transparent: true,
    resizable: false,
    webPreferences: {
      contextIsolation: false,
      experimentalFeatures: true,
      enableRemoteModule:true,
    },
    webContents: {
      openDevTools: true   //不想要控制台直接把这段删除
    },
  })
  loadWindow.webContents.openDevTools({mode:'right'})
  loadWindow.loadURL(loadingURL)

  loadWindow.show()

  createMainWindow()

  loadWindow.on('closed', () => {
    loadWindow = null
  })
}

function initWindow () {
  if (config.UseStartupChart) {
    return loadingWindow()
  } else {
    return createMainWindow()
  }
}
export default initWindow
