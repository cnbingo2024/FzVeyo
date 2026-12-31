const {
  app,
  BrowserWindow,
  session,
  ipcMain,
  net,
  dialog,
  shell,
  Menu,
  Tray,
  nativeImage,
} = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');

const PKG = require('./package.json');
const APP_NAME = 'FzVeyo';
const APP_TITLE = '视频发布工具 FzVeyo';
const VERSION = PKG.version || '1.0.0';

/* ---------- 用户数据目录：改名后仍沿用旧的登录状态 ---------- */
const ROAM = app.getPath('appData');
const NEW_UD = path.join(ROAM, APP_NAME);
const OLD_UDS = [path.join(ROAM, 'Fz' + 'VideoPlayer'), path.join(ROAM, '快捷发布视频')];
try {
  if (!fs.existsSync(NEW_UD)) {
    const from = OLD_UDS.find((p) => fs.existsSync(p));
    if (from) fs.cpSync(from, NEW_UD, { recursive: true });
  }
} catch (e) {
  /* 迁移失败就继续用默认目录 */
}
try {
  app.setPath('userData', NEW_UD);
} catch (e) {}

// 用真实 Chrome UA，避免各平台识别为客户端/自动化环境
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36';
app.userAgentFallback = UA;

const PARTITION = 'persist:pub';

/* ---------- 同一套图标：桌面快捷方式 / 任务栏 / 通知 / 托盘 ---------- */
const ICONS = {
  ico: path.join(__dirname, 'assets', 'icon.ico'),
  png: path.join(__dirname, 'assets', 'icon.png'),
  png32: path.join(__dirname, 'assets', 'icon-32.png'),
};

// 开发态（app 目录里带 node_modules\electron）与安装版各用一个 AUMID：
// explorer 会按 AUMID 缓存图标，沿用旧 ID 改图标常常「看起来没生效」
const DEV_DIR = fs.existsSync(path.join(__dirname, 'node_modules', 'electron'));
const AUMID = DEV_DIR ? 'com.feizhuo.fzveyo.dev' : 'com.feizhuo.fzveyo';
try {
  app.setAppUserModelId(AUMID);
} catch (e) {}

// 注册表读写统一走系统自带 reg.exe：Electron 里 detached 起 powershell 偶发不生效，
// reg.exe 同步执行只要几十毫秒，只在启动时跑一次，不会卡界面
function reg(args) {
  try {
    // 不传 encoding：拿 Buffer 自己按 GBK 解，否则中文路径会变乱码
    return spawnSync('reg.exe', args, { windowsHide: true, timeout: 4000 });
  } catch (e) {
    return null;
  }
}

// 通知（toast）头像是按 AUMID 取的：把 DisplayName / IconUri 幂等写进 HKCU
function registerAumid() {
  const base = 'HKCU\\Software\\Classes\\AppUserModelId\\' + AUMID;
  reg(['add', base, '/v', 'DisplayName', '/t', 'REG_SZ', '/d', APP_TITLE, '/f']);
  reg(['add', base, '/v', 'IconUri', '/t', 'REG_SZ', '/d', ICONS.png, '/f']);
  reg(['add', base, '/v', 'IconBackgroundColor', '/t', 'REG_SZ', '/d', '0', '/f']);
}

// Win11 默认把新托盘图标塞进「^」折叠区：把自己那一条 IsPromoted 打开，常显在任务栏
function promoteTrayIcon() {
  const r = reg(['query', 'HKCU\\Control Panel\\NotifyIconSettings', '/s', '/v', 'ExecutablePath']);
  if (!r || !r.stdout) return;
  // reg.exe 输出是 GBK，Node 按 UTF-8 解会把中文路径变成乱码，比对就永远失败
  let text = '';
  try {
    text = new (require('util').TextDecoder)('gbk').decode(
      Buffer.isBuffer(r.stdout) ? r.stdout : Buffer.from(String(r.stdout), 'utf8')
    );
  } catch (e) {
    text = String(r.stdout);
  }
  let key = '';
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();
    if (/^HKEY_CURRENT_USER\\/i.test(t) || /^HKCU\\/i.test(t)) {
      key = t;
      continue;
    }
    if (!key || !/^ExecutablePath\s+REG_/i.test(t)) continue;
    const val = (t.split(/\s{2,}/).pop() || '').trim();
    if (val.toLowerCase() !== process.execPath.toLowerCase()) continue;
    reg(['add', key, '/v', 'IsPromoted', '/t', 'REG_DWORD', '/d', '1', '/f']);
    key = '';
  }
}

// 内部自检用参数（正常启动时为空）
const SHOT_ARG = process.argv.find((a) => a.startsWith('--shot='));
const ACT_ARG = process.argv.find((a) => a.startsWith('--action='));

let win = null;
let tray = null;
let quitting = false;
let trayHintShown = false;

function showWindow() {
  if (!win || win.isDestroyed()) {
    createWindow();
    return;
  }
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function hideWindow() {
  if (win && !win.isDestroyed()) win.hide();
}

/* ---------- 托盘：图标与桌面快捷方式同一套，单击显示/收起 ---------- */
function createTray() {
  try {
    let img = nativeImage.createFromPath(ICONS.png32);
    if (img.isEmpty()) img = ICONS.ico;
    tray = new Tray(img);
  } catch (e) {
    tray = null;
    return;
  }
  tray.setToolTip(APP_TITLE);
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: '显示主窗口', click: showWindow },
      {
        label: '关于我们 / 检查更新',
        click: () => {
          showWindow();
          if (win && !win.isDestroyed()) win.webContents.send('open-about');
        },
      },
      { type: 'separator' },
      {
        label: '退出 FzVeyo',
        click: () => {
          quitting = true;
          app.quit();
        },
      },
    ])
  );
  tray.on('click', () => {
    if (!win || win.isDestroyed()) return showWindow();
    if (win.isVisible() && !win.isMinimized()) hideWindow();
    else showWindow();
  });

  // Win11 默认把新托盘图标塞进「^」折叠区：把本条目的 IsPromoted 打开，让它常显在任务栏
  setTimeout(() => promoteTrayIcon(), 4000);
}

/* ---------- 单实例：同一时间只允许运行一个 ---------- */
const gotLock = SHOT_ARG ? true : app.requestSingleInstanceLock();
if (!gotLock) {
  // 已有实例在跑：把那个窗口叫到前面，然后自己退出
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win && !win.isDestroyed()) {
      if (win.isMinimized()) win.restore();
      win.show();
      win.focus();
    } else {
      createWindow();
    }
  });
}

/* ---------- 使用统计：只报「有没有人在用」，不采集内容 ---------- */
const TRACK_URL = 'https://tools.80pm.com/api/track.php';
const TRACK_KEY = 'fz_72ebd94f8de433bd0ba349b3df6dfdfe'; // 工具站后台「使用统计 → FzVeyo」可重置

function deviceId() {
  try {
    const p = path.join(NEW_UD, 'device.id');
    if (fs.existsSync(p)) {
      const t = fs.readFileSync(p, 'utf8').trim();
      if (t) return t;
    }
    const raw = [
      os.hostname(),
      os.platform(),
      os.arch(),
      (os.cpus()[0] && os.cpus()[0].model) || '',
      os.homedir(),
    ].join('|');
    const id = crypto.createHash('md5').update(raw).digest('hex');
    fs.writeFileSync(p, id);
    return id;
  } catch (e) {
    return '';
  }
}

// 失败静默、3 秒超时、不重试：统计不能影响使用
function track(event = 'start', extra = {}) {
  try {
    const body = new URLSearchParams(
      Object.assign({ key: TRACK_KEY, event, ver: VERSION, os: 'windows', uid: deviceId() }, extra)
    ).toString();
    const req = net.request({ method: 'POST', url: TRACK_URL });
    req.setHeader('Content-Type', 'application/x-www-form-urlencoded');
    const timer = setTimeout(() => {
      try {
        req.abort();
      } catch (e) {}
    }, 3000);
    req.on('response', (res) => {
      clearTimeout(timer);
      res.on('data', () => {});
      res.on('end', () => {});
    });
    req.on('error', () => clearTimeout(timer));
    req.write(body);
    req.end();
  } catch (e) {
    /* 统计失败不影响使用 */
  }
}

ipcMain.handle('track:event', (_e, name) => {
  const ok = /^(feature_[a-z0-9_]{1,32}|launch|update)$/i.test(String(name || ''));
  if (ok) track(String(name));
  return ok;
});

function createWindow() {  win = new BrowserWindow({
    width: 1340,
    height: 900,
    minWidth: 1000,
    minHeight: 660,
    backgroundColor: '#0E1116',
    title: APP_TITLE,
    icon: ICONS.ico,
    autoHideMenuBar: true,
    show: !SHOT_ARG,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true,
      spellcheck: false,
      backgroundThrottling: !SHOT_ARG,
    },
  });

  win.loadFile('index.html');

  // 点关闭 → 收进托盘（托盘菜单里有「退出 FzVeyo」），避免误以为程序还开着
  win.on('close', (e) => {
    if (quitting || SHOT_ARG) return;
    e.preventDefault();
    hideWindow();
    if (tray && !trayHintShown) {
      trayHintShown = true;
      try {
        tray.displayBalloon({
          title: APP_TITLE,
          content: '已收进托盘，单击托盘图标可以再打开；要彻底退出请用托盘菜单里的「退出 FzVeyo」。',
          iconType: 'info',
        });
      } catch (err) {}
    }
  });

  // ---- 内部自检：离屏截图 / 指定动作（正式使用不会触发）----
  if (SHOT_ARG) {
    const outPath = SHOT_ARG.slice('--shot='.length);
    const action = ACT_ARG ? ACT_ARG.slice('--action='.length) : '';
    const actions = {
      openall: 'window.__qkOpenAll && window.__qkOpenAll()',
      sops: "document.getElementById('sop-thumb').click()",
      scroll: "document.getElementById('sop').scrollIntoView({block:'end'})",
      hub: "document.querySelectorAll('.tab')[0].click()",
      aitools: "document.querySelectorAll('.tab')[0].click(1)",
      about: "document.querySelectorAll('.tab')[2].click()",
      aboutx: "document.querySelectorAll('.tab')[2].click();document.querySelectorAll('.tab')[2].querySelector('.x').click();",
      abouthub: "document.querySelectorAll('.tab')[0].click();document.getElementById('btn-about-open').click();",
      abouthubclose: "document.querySelectorAll('.tab')[0].click();document.getElementById('btn-about-open').click();document.getElementById('ab-close').click();",
      aboutesc: "document.querySelectorAll('.tab')[2].click();document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));",
      dl: 'window.__qkFakeDl && window.__qkFakeDl()',
    };
    win.webContents.once('did-finish-load', () => {
      setTimeout(async () => {
        try {
          if (actions[action]) {
            await win.webContents.executeJavaScript(actions[action]);
            const wait = action === 'openall' ? 9000 : action === 'hub' ? 9000 : 700;
            await new Promise((r) => setTimeout(r, wait));
          }
          const img = await win.webContents.capturePage();
          require('fs').writeFileSync(outPath, img.toPNG());
        } catch (err) {
          console.error('shot failed', err);
        }
        app.quit();
      }, 1500);
    });
  }

  win.on('closed', () => {
    win = null;
  });
}

/* ================= 下载提示（内嵌浏览器下载看得见） ================= */

const downloads = [];
let dlSeq = 0;

function pushDownloads() {
  if (win && !win.isDestroyed()) win.webContents.send('dl:update', downloads.slice(-20));
}

function setupDownloads(sess) {
  if (!sess || sess.__dlReady) return;
  sess.__dlReady = true;

  sess.on('will-download', (_event, item) => {
    const rec = {
      id: 'dl' + ++dlSeq,
      name: item.getFilename(),
      url: item.getURL(),
      total: item.getTotalBytes(),
      got: 0,
      state: 'progress',
      savePath: '',
    };
    downloads.push(rec);
    pushDownloads();

    item.on('updated', (_e, state) => {
      rec.got = item.getReceivedBytes();
      rec.total = item.getTotalBytes();
      if (state === 'interrupted') rec.state = 'interrupted';
      pushDownloads();
    });

    item.on('done', (_e, state) => {
      rec.state = state; // completed / cancelled / interrupted
      rec.got = item.getReceivedBytes();
      rec.total = item.getTotalBytes() || rec.total;
      try {
        rec.savePath = item.getSavePath();
      } catch (e) {}
      pushDownloads();
    });
  });
}

ipcMain.handle('dl:list', () => downloads.slice(-20));

ipcMain.handle('dl:open', (_e, id) => {
  const rec = downloads.find((d) => d.id === id);
  if (rec && rec.savePath && isFile(rec.savePath)) {
    shell.openPath(rec.savePath);
    return { ok: true };
  }
  return { ok: false };
});

ipcMain.handle('dl:reveal', (_e, id) => {
  const rec = downloads.find((d) => d.id === id);
  if (rec && rec.savePath && isFile(rec.savePath)) {
    shell.showItemInFolder(rec.savePath);
    return { ok: true };
  }
  const dl = app.getPath('downloads');
  shell.openPath(dl);
  return { ok: false };
});

ipcMain.handle('dl:clear', () => {
  downloads.length = 0;
  pushDownloads();
  return true;
});

app.whenReady().then(() => {
  const part = session.fromPartition(PARTITION);
  part.setUserAgent(UA);
  // 允许网页使用摄像头等（扫码/上传封面时偶有用到）
  part.setPermissionRequestHandler((wc, permission, callback) => {
    const allow = ['media', 'clipboard-read', 'clipboard-sanitized-write', 'notifications', 'fullscreen'];
    callback(allow.includes(permission));
  });

  createWindow();
  registerAumid();
  createTray();
  setupDownloads(part);
  setupDownloads(session.defaultSession);
  cleanupInstallers(true);

  // 界面加载完成后再上报一次启动，避免启动早期抖动被重复计
  if (win && !win.isDestroyed()) {
    win.webContents.once('did-finish-load', () => {
      if (!SHOT_ARG) track('start');
    });
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// 内嵌页面里点 target=_blank / window.open 时，在本软件内新开标签页
app.on('web-contents-created', (_event, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    if (win && !win.isDestroyed() && /^https?:/i.test(url)) {
      win.webContents.send('open-tab', { url });
    }
    return { action: 'deny' };
  });
});

// 清空本地登录状态（配合发布页「清除登录」）
ipcMain.handle('clear-login', async () => {
  const part = session.fromPartition(PARTITION);
  await part.clearStorageData();
  await part.clearCache();
  return true;
});

/* ================= 版本信息 ================= */

ipcMain.handle('app:info', () => ({
  name: APP_NAME,
  title: APP_TITLE,
  version: VERSION,
  electron: process.versions.electron,
  chrome: process.versions.chrome,
  node: process.versions.node,
  platform: process.platform + ' ' + os.arch(),
  userData: app.getPath('userData'),
  appDir: __dirname,
}));

/* ================= 安装包缓存清理 ================= */

const INSTALLER_DIR = path.join(app.getPath('downloads'), '视频软件安装包');

function dirSize(dir) {
  let total = 0;
  let files = [];
  const walk = (d) => {
    let list = [];
    try {
      list = fs.readdirSync(d, { withFileTypes: true });
    } catch (e) {
      return;
    }
    for (const it of list) {
      const p = path.join(d, it.name);
      if (it.isDirectory()) walk(p);
      else {
        try {
          const st = fs.statSync(p);
          total += st.size;
          files.push({ path: p, size: st.size, mtime: st.mtimeMs });
        } catch (e) {}
      }
    }
  };
  walk(dir);
  return { total, files };
}

/**
 * 清理下载的安装包 / 临时文件。
 * onlyStale=true 时只删 1 小时前的旧文件（启动时用，避免删掉正在安装的包）。
 */
function cleanupInstallers(onlyStale) {
  const dirs = [INSTALLER_DIR, path.join(os.tmpdir(), 'FzVeyo')];
  let freed = 0;
  let removed = 0;
  for (const d of dirs) {
    const { files } = dirSize(d);
    for (const f of files) {
      if (onlyStale && Date.now() - f.mtime < 3600 * 1000) continue;
      try {
        fs.unlinkSync(f.path);
        freed += f.size;
        removed++;
      } catch (e) {}
    }
  }
  if (win && !win.isDestroyed() && freed > 0) {
    win.webContents.send('sw:cleaned', { freed, removed });
  }
  return { freed, removed };
}

ipcMain.handle('sw:cleanup', () => cleanupInstallers(false));

/* ================= 视频软件中心：检测 / 启动 / 下载安装 ================= */

const REG_TMP = path.join(os.tmpdir(), 'fzvp_installed.json');


// 展开 %ENV% 并支持通配符（如 ...\Apps\*\JianyingPro.exe）
function resolveGlob(pattern) {
  const expanded = pattern.replace(/%([^%]+)%/g, (_m, k) => process.env[k] || '');
  if (!expanded.includes('*')) {
    return fs.existsSync(expanded) && isFile(expanded) ? expanded : null;
  }
  const segs = expanded.split('\\');
  let cur = [segs[0] + '\\'];
  for (let i = 1; i < segs.length; i++) {
    const seg = segs[i];
    const next = [];
    for (const base of cur) {
      if (!seg.includes('*')) {
        next.push(path.join(base, seg));
        continue;
      }
      const re = new RegExp(
        '^' + seg.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$',
        'i'
      );
      let dirs = [];
      try {
        dirs = fs.readdirSync(base);
      } catch (e) {
        continue;
      }
      for (const d of dirs) if (re.test(d)) next.push(path.join(base, d));
    }
    cur = next;
  }
  return cur.find((p) => isFile(p)) || null;
}

function isFile(p) {
  try {
    return fs.statSync(p).isFile();
  } catch (e) {
    return false;
  }
}

let regCache = null;


// 读注册表卸载项：异步、带超时，且只用上一次的缓存兜底，绝不阻塞界面
function loadRegCache() {
  try {
    const raw = fs.readFileSync(REG_TMP, 'utf8').replace(/^\uFEFF/, '');
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [data];
  } catch (e) {
    return [];
  }
}

let regPending = null;

function registryAppsAsync(timeoutMs) {
  if (regCache) return Promise.resolve(regCache);
  if (regPending) return regPending;

  const ps = [
    "$ErrorActionPreference='SilentlyContinue';",
    "$keys=@('HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*',",
    "'HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*',",
    "'HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*');",
    "$apps = Get-ItemProperty $keys | Select-Object DisplayName,DisplayIcon,InstallLocation;",
    "$apps | ConvertTo-Json -Compress | Out-File -LiteralPath '" + REG_TMP + "' -Encoding utf8",
  ].join(' ');

  regPending = new Promise((resolve) => {
    let done = false;
    let timer = null;
    let child = null;
    const finish = (list) => {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      regCache = Array.isArray(list) ? list : [];
      regPending = null;
      resolve(regCache);
    };
    try {
      child = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', ps], {
        windowsHide: true,
      });
    } catch (e) {
      finish(loadRegCache());
      return;
    }
    timer = setTimeout(() => {
      try {
        if (child) child.kill();
      } catch (e) {}
      finish(loadRegCache());
    }, timeoutMs || 6000);
    child.on('exit', () => finish(loadRegCache()));
    child.on('error', () => finish(loadRegCache()));
  });
  return regPending;
}

// 按已知安装路径检测（纯本地同步判断，毫秒级）
function detectByPaths(items) {
  const result = {};
  for (const it of items || []) {
    if (it.kind === 'web') {
      result[it.id] = { installed: false, web: true, path: null };
      continue;
    }
    let exe = null;
    for (const p of it.paths || []) {
      exe = resolveGlob(p);
      if (exe) break;
    }
    result[it.id] = { installed: !!exe, web: false, path: exe || null };
  }
  return result;
}

// 按注册表 DisplayName 关键词找主程序
function detectByRegistry(it, apps) {
  const kws = (it.match || []).map((s) => String(s).toLowerCase());
  if (!kws.length) return null;
  const hit = (apps || []).find(
    (r) => r && r.DisplayName && kws.some((k) => String(r.DisplayName).toLowerCase().includes(k))
  );
  if (!hit) return null;
  const icon = String(hit.DisplayIcon || '')
    .replace(/^"|"$/g, '')
    .split(',')[0]
    .trim();
  if (icon && /\.exe$/i.test(icon) && isFile(icon)) return icon;
  if (hit.InstallLocation && it.exe) {
    const cand = path.join(String(hit.InstallLocation).trim(), it.exe);
    if (isFile(cand)) return cand;
  }
  return null;
}

ipcMain.handle('sw:detect', (_e, items) => {
  // 先用路径立即出结果，界面不再卡「检测中」
  const quick = detectByPaths(items);
  if (regCache) return quick;

  const need = (items || []).filter(
    (it) => it.kind !== 'web' && !(quick[it.id] && quick[it.id].installed)
  );
  if (need.length) {
    registryAppsAsync(6000)
      .then((apps) => {
        if (!apps || !apps.length) return;
        const merged = {};
        for (const it of need) {
          const exe = detectByRegistry(it, apps);
          if (exe) merged[it.id] = { installed: true, web: false, path: exe };
        }
        if (Object.keys(merged).length && win && !win.isDestroyed()) {
          win.webContents.send('sw:detect-update', merged);
        }
      })
      .catch(() => {});
  }
  return quick;
});

// 读本机已装软件版本号：开发版 Electron 直接读 package.json，安装版读 exe 资源版本
ipcMain.handle('sw:versions', async (_e, list) => {
  const out = {};
  const items = (list || []).filter((x) => x && x.path);

  // 1) package.json 版本（源码/绿色包目录）
  for (const it of items) {
    if (!it.dir) continue;
    try {
      const pj = JSON.parse(fs.readFileSync(path.join(it.dir, 'package.json'), 'utf8'));
      if (pj && pj.version) out[it.id] = String(pj.version);
    } catch (e) {}
  }

  // 2) exe 资源版本（安装版）
  const rest = items.filter((it) => !out[it.id] && isFile(it.path));
  if (!rest.length) return out;

  const payload = Buffer.from(JSON.stringify(rest), 'utf8').toString('base64');
  const ps = [
    "$ErrorActionPreference='SilentlyContinue';",
    "$j=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('" + payload + "'))|ConvertFrom-Json;",
    "$o=[ordered]@{};",
    "foreach($x in $j){ if(Test-Path -LiteralPath $x.path){ $v=(Get-Item -LiteralPath $x.path).VersionInfo.ProductVersion;",
    "if(-not $v){ $v=(Get-Item -LiteralPath $x.path).VersionInfo.FileVersion }; $o[$x.id]=$v } };",
    "$o|ConvertTo-Json -Compress",
  ].join(' ');

  return new Promise((resolve) => {
    let done = false;
    const finish = (m) => {
      if (done) return;
      done = true;
      resolve(Object.assign(out, m || {}));
    };
    try {
      const child = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', ps], {
        windowsHide: true,
      });
      let buf = '';
      child.stdout.on('data', (c) => (buf += c));
      child.on('exit', () => {
        try {
          const m = JSON.parse(buf.trim() || '{}');
          finish(m);
        } catch (e) {
          finish({});
        }
      });
      child.on('error', () => finish({}));
      setTimeout(() => {
        try {
          child.kill();
        } catch (e) {}
        finish({});
      }, 8000);
    } catch (e) {
      finish({});
    }
  });
});

// 拉自研产品的 version.json（在线更新检查），10 分钟缓存
const feedCache = new Map();

function fetchFeed(url) {
  const hit = feedCache.get(url);
  if (hit && Date.now() - hit.ts < 10 * 60 * 1000) return Promise.resolve(hit.data);
  return new Promise((resolve) => {
    try {
      const req = net.request({ url, method: 'GET' });
      req.on('response', (res) => {
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => {
          let data = null;
          try {
            const j = JSON.parse(body);
            if (j && j.version) data = { version: String(j.version), url: j.url || '', notes: j.notes || '', date: j.date || '' };
          } catch (e) {}
          feedCache.set(url, { ts: Date.now(), data });
          resolve(data);
        });
      });
      req.on('error', () => resolve(null));
      req.end();
    } catch (e) {
      resolve(null);
    }
  });
}

ipcMain.handle('sw:feed', async (_e, feeds) => {
  const out = {};
  await Promise.all(
    (feeds || []).map(async (f) => {
      if (!f || !f.url) return;
      const data = await fetchFeed(f.url);
      if (data) out[f.id] = data;
    })
  );
  return out;
});

ipcMain.handle('sw:launch', (_e, exePath, args) => {
  if (!exePath || !isFile(exePath)) return { ok: false, reason: 'not-found' };
  try {
    // .bat / .cmd / .lnk 不能直接 spawn，交给 cmd 的 start 处理
    const ext = path.extname(exePath).toLowerCase();
    if (ext === '.bat' || ext === '.cmd' || ext === '.lnk') {
      const child = spawn('cmd.exe', ['/c', 'start', '', exePath], {
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
        cwd: path.dirname(exePath),
      });
      child.unref();
      return { ok: true };
    }
    const extra = Array.isArray(args) ? args.map(String) : [];
    const child = spawn(exePath, extra, {
      detached: true,
      stdio: 'ignore',
      cwd: path.dirname(exePath),
    });
    child.unref();
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: String(err && err.message ? err.message : err) };
  }
});

// 未安装且配置了直链时：下载官方安装包并拉起安装程序；装完自动清掉安装包
ipcMain.handle('sw:install', async (event, item) => {
  if (!item || !item.direct) return { needPage: true };

  let fileName = item.id + '.exe';
  try {
    fileName = path.basename(new URL(item.direct).pathname) || fileName;
  } catch (e) {
    /* keep default */
  }
  fs.mkdirSync(INSTALLER_DIR, { recursive: true });
  const target = path.join(INSTALLER_DIR, fileName);

  await new Promise((resolve, reject) => {
    const req = net.request(item.direct);
    req.on('response', (res) => {
      if (res.statusCode >= 400) {
        reject(new Error('HTTP ' + res.statusCode));
        return;
      }
      const total = Number(res.headers['content-length'] || 0);
      let got = 0;
      const ws = fs.createWriteStream(target);
      res.on('data', (chunk) => {
        got += chunk.length;
        ws.write(chunk);
        if (total) {
          event.sender.send('sw:progress', {
            id: item.id,
            percent: Math.min(99, Math.round((got / total) * 100)),
          });
        }
      });
      res.on('end', () => ws.end(() => resolve()));
      res.on('error', reject);
    });
    req.on('error', reject);
    req.end();
  });

  try {
    const child = spawn(target, [], { stdio: 'ignore' });
    // 安装程序退出后再清掉安装包，避免残留占用空间
    child.on('exit', () => {
      setTimeout(() => {
        try {
          if (isFile(target)) fs.unlinkSync(target);
        } catch (e) {}
        cleanupInstallers(false);
      }, 2000);
    });
  } catch (e) {
    return { ok: false, reason: 'installer-launch-failed', file: target };
  }
  return { ok: true, file: target };
});

/* ================= 在线更新 ================= */

function cmpVersion(a, b) {
  const pa = String(a || '0')
    .replace(/^v/i, '')
    .split(/[.\-+]/)
    .map((x) => parseInt(x, 10) || 0);
  const pb = String(b || '0')
    .replace(/^v/i, '')
    .split(/[.\-+]/)
    .map((x) => parseInt(x, 10) || 0);
  const n = Math.max(pa.length, pb.length);
  for (let i = 0; i < n; i++) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x > y) return 1;
    if (x < y) return -1;
  }
  return 0;
}

function updateConf() {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'update.json'), 'utf8'));
  } catch (e) {
    return {};
  }
}

function fetchText(url, timeout = 12000) {
  return new Promise((resolve, reject) => {
    const req = net.request(url);
    const timer = setTimeout(() => {
      try {
        req.abort();
      } catch (e) {}
      reject(new Error('请求超时'));
    }, timeout);
    req.on('response', (res) => {
      if (res.statusCode >= 400) {
        clearTimeout(timer);
        reject(new Error('HTTP ' + res.statusCode));
        return;
      }
      let buf = '';
      res.on('data', (c) => (buf += c.toString('utf8')));
      res.on('end', () => {
        clearTimeout(timer);
        resolve(buf);
      });
    });
    req.on('error', (e) => {
      clearTimeout(timer);
      reject(e);
    });
    req.end();
  });
}

function downloadFile(url, dir) {
  return new Promise((resolve, reject) => {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch (e) {}
    let name = 'update.pkg';
    try {
      name = decodeURIComponent(path.basename(new URL(url).pathname)) || name;
    } catch (e) {}
    const target = path.join(dir, name);

    const req = net.request(url);
    req.on('response', (res) => {
      if (res.statusCode >= 400) {
        reject(new Error('HTTP ' + res.statusCode));
        return;
      }
      const total = Number(res.headers['content-length'] || 0);
      let got = 0;
      const ws = fs.createWriteStream(target);
      res.on('data', (c) => {
        got += c.length;
        ws.write(c);
        if (total && win && !win.isDestroyed()) {
          win.webContents.send('update:progress', {
            percent: Math.min(99, Math.round((got / total) * 100)),
            total,
          });
        }
      });
      res.on('end', () =>
        ws.end(() => {
          resolve({ file: target, size: got });
        })
      );
      res.on('error', reject);
    });
    req.on('error', reject);
    req.end();
  });
}

ipcMain.handle('update:check', async () => {
  const conf = updateConf();
  const feed = String(conf.feed || '').trim();
  if (!feed) {
    return { ok: false, configured: false, version: VERSION };
  }
  try {
    const text = await fetchText(feed);
    const j = JSON.parse(text);
    if (!j.version) return { ok: false, configured: true, reason: '更新源内容格式不对（缺 version 字段）', version: VERSION };
    return {
      ok: true,
      configured: true,
      version: VERSION,
      remote: String(j.version),
      newer: cmpVersion(j.version, VERSION) > 0,
      notes: j.notes || '',
      url: j.url || '',
      page: j.page || '',
      date: j.date || '',
    };
  } catch (e) {
    return {
      ok: false,
      configured: true,
      reason: '连不上更新源：' + (e && e.message ? e.message : e),
      version: VERSION,
    };
  }
});

// 下载更新包并安装：exe/msi 直接拉起安装；zip 解压后由脚本替换程序目录并重启
ipcMain.handle('update:apply', async (_e, payload) => {
  const url = payload && payload.url;
  if (!url) return { ok: false, reason: '没有更新包地址' };

  const tmpDir = path.join(os.tmpdir(), 'FzVeyo', 'update');
  let dl;
  try {
    dl = await downloadFile(url, tmpDir);
  } catch (e) {
    return { ok: false, reason: '下载失败：' + (e && e.message ? e.message : e) };
  }

  const lower = dl.file.toLowerCase();

  if (/\.(exe|msi)$/.test(lower)) {
    try {
      const child = spawn(dl.file, [], { stdio: 'ignore', detached: true });
      child.unref();
      setTimeout(() => app.quit(), 1200);
      return { ok: true, mode: 'installer', file: dl.file, size: dl.size };
    } catch (e) {
      return { ok: false, reason: '安装程序启动失败' };
    }
  }

  if (!/\.zip$/.test(lower)) {
    return { ok: false, reason: '不支持的更新包格式（只支持 .zip / .exe / .msi）' };
  }

  return installZip(dl.file, dl.size);
});

// zip 包：解压 → 退出本程序 → 覆盖程序目录 → 重新启动 → 删除临时文件
function installZip(zipFile, size) {
  const tmpDir = path.join(os.tmpdir(), 'FzVeyo', 'update');
  const pkgDir = path.join(tmpDir, 'pkg');
  try {
    fs.rmSync(pkgDir, { recursive: true, force: true });
    fs.mkdirSync(pkgDir, { recursive: true });
    spawnSync(
      'powershell.exe',
      [
        '-NoProfile',
        '-ExecutionPolicy',
        'Bypass',
        '-Command',
        "Expand-Archive -LiteralPath '" + zipFile + "' -DestinationPath '" + pkgDir + "' -Force",
      ],
      { windowsHide: true, timeout: 180000 }
    );
  } catch (e) {
    return { ok: false, reason: '解压失败' };
  }

  // zip 里如果只有一个顶层目录，就进一层
  let srcDir = pkgDir;
  try {
    const top = fs.readdirSync(pkgDir, { withFileTypes: true });
    if (top.length === 1 && top[0].isDirectory()) srcDir = path.join(pkgDir, top[0].name);
  } catch (e) {}

  const exePath = process.execPath;
  const appDir = __dirname;
  const ps1 = path.join(tmpDir, 'apply-update.ps1');
  const script = `param([string]$Pid,[string]$Src,[string]$Dst,[string]$Exe,[string]$App)
Start-Sleep -Seconds 2
Wait-Process -Id $Pid -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1
& robocopy $Src $Dst /E /IS /IT /NFL /NDL /NJH /NJS /R:2 /W:1 | Out-Null
Start-Process -FilePath $Exe -ArgumentList ('"' + $App + '"')
Remove-Item -LiteralPath $env:TEMP'\\FzVeyo' -Recurse -Force -ErrorAction SilentlyContinue
`;
  try {
    fs.writeFileSync(ps1, script, 'utf8');
    const ps = spawn(
      'powershell.exe',
      [
        '-NoProfile',
        '-ExecutionPolicy',
        'Bypass',
        '-File',
        ps1,
        '-Pid',
        String(process.pid),
        '-Src',
        srcDir,
        '-Dst',
        appDir,
        '-Exe',
        exePath,
        '-App',
        appDir,
      ],
      { detached: true, stdio: 'ignore', windowsHide: true }
    );
    ps.unref();
    setTimeout(() => app.quit(), 1200);
    return { ok: true, mode: 'zip', file: zipFile, size: size || 0 };
  } catch (e) {
    return { ok: false, reason: '更新脚本启动失败' };
  }
}

// 从本地更新包安装（离线 / 内网场景）
ipcMain.handle('update:apply-local', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: '选择更新包（.zip / .exe / .msi）',
    properties: ['openFile'],
    filters: [{ name: '更新包', extensions: ['zip', 'exe', 'msi'] }],
  });
  if (r.canceled || !r.filePaths.length) return { ok: false, cancelled: true };
  const file = r.filePaths[0];
  const lower = file.toLowerCase();

  if (/\.(exe|msi)$/.test(lower)) {
    try {
      const child = spawn(file, [], { stdio: 'ignore', detached: true });
      child.unref();
      setTimeout(() => app.quit(), 1500);
      return { ok: true, mode: 'installer', file };
    } catch (e) {
      return { ok: false, reason: '安装程序启动失败' };
    }
  }

  const tmpDir = path.join(os.tmpdir(), 'FzVeyo', 'update');
  try {
    fs.mkdirSync(tmpDir, { recursive: true });
    const dst = path.join(tmpDir, path.basename(file));
    fs.copyFileSync(file, dst);
    return installZip(dst, fs.statSync(dst).size);
  } catch (e) {
    return { ok: false, reason: '复制更新包失败' };
  }
});

ipcMain.handle('open-external', (_e, url) => {
  if (/^https?:\/\//i.test(url || '')) shell.openExternal(url);
  return true;
});

app.on('before-quit', () => {
  quitting = true;
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});