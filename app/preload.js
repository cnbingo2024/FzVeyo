const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // 主进程收到网页的新窗口请求 → 交给界面新开标签页
  onOpenTab: (cb) => ipcRenderer.on('open-tab', (_e, payload) => cb(payload)),
  // 托盘菜单「关于我们」→ 切到关于标签页
  onOpenAbout: (cb) => ipcRenderer.on('open-about', () => cb()),

  // 清空登录态（cookies / localStorage / 缓存）
  clearLogin: () => ipcRenderer.invoke('clear-login'),

  // 视频软件中心
  detectSoftware: (items) => ipcRenderer.invoke('sw:detect', items),
  onDetectUpdate: (cb) => ipcRenderer.on('sw:detect-update', (_e, m) => cb(m)),
  getVersions: (list) => ipcRenderer.invoke('sw:versions', list),
  getFeed: (feeds) => ipcRenderer.invoke('sw:feed', feeds),
  launchSoftware: (exePath, args) => ipcRenderer.invoke('sw:launch', exePath, args || []),
  installSoftware: (item) => ipcRenderer.invoke('sw:install', item),
  onInstallProgress: (cb) => ipcRenderer.on('sw:progress', (_e, p) => cb(p)),
  cleanInstallers: () => ipcRenderer.invoke('sw:cleanup'),
  onCleaned: (cb) => ipcRenderer.on('sw:cleaned', (_e, p) => cb(p)),

  // 下载提示
  onDownloads: (cb) => ipcRenderer.on('dl:update', (_e, list) => cb(list)),
  listDownloads: () => ipcRenderer.invoke('dl:list'),
  openDownload: (id) => ipcRenderer.invoke('dl:open', id),
  revealDownload: (id) => ipcRenderer.invoke('dl:reveal', id),
  clearDownloads: () => ipcRenderer.invoke('dl:clear'),

  // 版本 / 在线更新
  getAppInfo: () => ipcRenderer.invoke('app:info'),
  checkUpdate: () => ipcRenderer.invoke('update:check'),
  applyUpdate: (payload) => ipcRenderer.invoke('update:apply', payload),
  applyLocalUpdate: () => ipcRenderer.invoke('update:apply-local'),
  onUpdateProgress: (cb) => ipcRenderer.on('update:progress', (_e, p) => cb(p)),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),

  // 使用统计（功能埋点）
  trackEvent: (name) => ipcRenderer.invoke('track:event', name),
});
