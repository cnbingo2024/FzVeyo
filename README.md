# 视频发布工具 FzVeyo

把抖音、微信视频号、小红书、快手、B 站五个平台的创作后台收进同一个窗口：素材准备一次，五个标签页并行上传，登录一次之后不用反复扫码。另外带一个「软件中心」，把拍摄 / 录屏、音频、剪辑、直播和国内外主流 AI 工具做成一张可点即用的清单。

- 技术栈：Electron 45 + 原生 HTML/CSS/JS（渲染层无框架），内嵌 `<webview>` 分区持久化登录态
- 平台：Windows 10 / 11 x64（绿色免安装，解压双击 `Start-FzVeyo.bat`）
- 当前版本：**2.6.0**，安装包约 161 MB

## 功能

| 能力 | 说明 |
| --- | --- |
| 五平台发布入口 | 抖音 / 视频号 / 小红书 / 快手 / B 站各一张卡，也可「一键全部打开」5 个标签页 |
| 持久登录 | 独立 `persist:pub` 分区，扫码一次之后重启不用再登；可一键清除本机登录态 |
| 软件中心 | 拍摄 / 音频 / 剪辑 / 直播 / AI 工具 30+ 条，已装显示版本号并可直接启动，未装带你到官方入口 |
| 在线更新（软件卡） | 自研产品订阅各自 `version.json`，线上版本更高时卡片直接给「更新 vX」，点一下下载并拉起安装 |
| 关于我们（标签页） | 版本号、在线更新、软件反馈、系统信息、官网入口收在一页 |
| 下载提示条 | 内嵌浏览器里的下载看得见进度，可直接打开文件或定位所在文件夹 |
| 系统托盘 | 托盘图标与桌面 / 任务栏同源；单击显示或收起，点关闭收进托盘，菜单里可彻底退出 |

## 截图

| 发布页 | 软件中心 |
| --- | --- |
| ![发布页](docs/shot-publish.png) | ![软件中心](docs/shot-hub.png) |

| 关于我们 | 任务栏与托盘 |
| --- | --- |
| ![关于我们](docs/shot-about.png) | ![任务栏与托盘](docs/shot-taskbar.png) |

## 下载

- 官网：https://tools.80pm.com/fzveyo/
- Release：见本仓库 Releases 的 `v2.6.0`（`FzVeyo-2.6.0.zip`，与官网同一份包）

解压后双击 `Start-FzVeyo.bat`；想固定入口可把 `app\node_modules\electron\dist\electron.exe` 建快捷方式，参数填 `"<解压目录>\app"`。

## 目录结构

```
app/          Electron 主程序（main.js / preload.js / renderer.js / index.html / style.css / assets）
site/         独立下载站（index.html + version.json + 截图素材）
docs/         对外截图
```

## 本地构建

```powershell
cd app
npm install            # 只装 electron
npx electron .         # 直接跑
```

绿色包：把 `app\` 整个目录打 zip 即可（含 `node_modules`），入口脚本 `app\Start-FzVeyo.bat`。

自测参数（正常启动不会触发）：

```powershell
electron.exe app --shot=out.png                 # 截图
electron.exe app --shot=out.png --action=hub    # 截图前先切到软件中心
electron.exe app --shot=out.png --action=about  # 截图前先切到关于我们
```

## 隐私说明

- 平台账号的 Cookie / 登录态只保存在本机 `%AppData%\Roaming\FzVeyo`，不上传任何服务器。
- 使用统计只上报「这个版本有没有人在用」：机器码做 MD5 后落盘当设备号，随事件带上版本号与系统；不采集账号、不采集发布内容、不采集浏览记录，失败静默、3 秒超时、不重试。
- 本工具调用各平台官方网页版创作后台，不是第三方破解客户端；上传、填标题、点发布都由你在对应标签页里完成。

## 许可证

MIT，见 [LICENSE](LICENSE)。

官网 / 反馈：https://tools.80pm.com/fzveyo/ · https://tools.80pm.com/feedback.php?product=fzveyo&from=web
