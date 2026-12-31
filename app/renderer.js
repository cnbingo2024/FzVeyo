// 飞卓视频发布工具 FzVeyo · 渲染层逻辑
// 标签页 / 内嵌浏览器 / 软件中心 / 关于与在线更新 / 持久登录

const PLATFORMS = [
  {
    key: 'douyin',
    name: '抖音',
    url: 'https://creator.douyin.com/creator-micro/content/upload',
    desc: '创作服务平台 · 发布视频',
    color: '#FE2C55',
  },
  {
    key: 'channels',
    name: '微信视频号',
    url: 'https://channels.weixin.qq.com/platform/post/list',
    desc: '视频号助手 · 内容管理 → 发表视频',
    color: '#07C160',
  },
  {
    key: 'xhs',
    name: '小红书',
    url: 'https://creator.xiaohongshu.com/publish/publish',
    desc: '创作服务平台 · 发布笔记',
    color: '#FF2442',
  },
  {
    key: 'kuaishou',
    name: '快手',
    url: 'https://cp.kuaishou.com/article/publish/video',
    desc: '创作者服务平台 · 发布作品',
    color: '#FF5000',
  },
  {
    key: 'bilibili',
    name: '哔哩哔哩',
    url: 'https://member.bilibili.com/platform/upload/video/frame',
    desc: '创作中心 · 视频投稿',
    color: '#00A1D6',
  },
];

const CATS = ['拍摄 / 录屏', '音频', '剪辑', '直播', 'AI 工具', 'AI 与效率'];

const SOFTWARE = [
  /* ---------- 拍摄 / 录屏 ---------- */
  {
    id: 'fzrec',
    name: 'LenSnapr',
    abbr: 'L',
    cat: '拍摄 / 录屏',
    desc: '自家的高清录屏与精修：全屏 / 窗口 / 区域，系统声 + 麦克风，录完直接进精修',
    color: '#FF6B3D',
    kind: 'app',
    tag: '自研',
    url: 'https://tools.80pm.com/fzrec/',
    direct: 'https://tools.80pm.com/fzrec/download/LenSnapr-Setup-1.28.0.exe',
    feed: 'https://tools.80pm.com/fzrec/version.json',
    paths: [
      '%ProgramFiles%\\LenSnapr\\LenSnapr.exe',
      '%ProgramFiles(x86)%\\LenSnapr\\LenSnapr.exe',
      '%LOCALAPPDATA%\\Programs\\LenSnapr\\LenSnapr.exe',
      '%ProgramFiles%\\飞卓录屏\\LenSnapr.exe',
      'C:\\Project\\Tools\\飞卓录屏\\app\\node_modules\\electron\\dist\\electron.exe',
    ],
    appArgs: ['C:\\Project\\Tools\\飞卓录屏\\app'],
    match: ['LenSnapr'],
    exe: 'LenSnapr.exe',
  },
  {
    id: 'obs',
    name: 'OBS Studio',
    abbr: 'OBS',
    cat: '拍摄 / 录屏',
    desc: '免费开源录屏 + 推流，最稳的采集工具',
    color: '#3A3F4B',
    kind: 'app',
    url: 'https://obsproject.com/download',
    paths: ['%ProgramFiles%\\obs-studio\\bin\\64bit\\obs64.exe'],
    match: ['obs studio'],
    exe: 'obs64.exe',
  },
  {
    id: 'ev',
    name: 'EV 录屏',
    abbr: 'EV',
    cat: '拍摄 / 录屏',
    desc: '国产轻量录屏，适合口播与屏幕讲解',
    color: '#2E7BE6',
    kind: 'app',
    url: 'https://www.ieway.cn/evcapture.html',
    paths: [
      '%ProgramFiles(x86)%\\EVCapture\\EVCapture.exe',
      '%ProgramFiles%\\EVCapture\\EVCapture.exe',
      '%LOCALAPPDATA%\\EVCapture\\EVCapture.exe',
    ],
    match: ['ev录屏', 'evcapture'],
    exe: 'EVCapture.exe',
  },

  /* ---------- 音频 ---------- */
  {
    id: 'audacity',
    name: 'Audacity',
    abbr: 'Au',
    cat: '音频',
    desc: '免费音频剪辑与降噪，配音处理够用',
    color: '#1D4ED8',
    kind: 'app',
    url: 'https://www.audacityteam.org/download/',
    paths: ['%ProgramFiles%\\Audacity\\Audacity.exe'],
    match: ['audacity'],
    exe: 'Audacity.exe',
  },
  {
    id: 'audition',
    name: 'Adobe Audition',
    abbr: 'Ad',
    cat: '音频',
    desc: '专业音频修复与混音（需 Adobe 订阅）',
    color: '#7B61FF',
    kind: 'app',
    url: 'https://www.adobe.com/cn/products/audition.html',
    paths: ['%ProgramFiles%\\Adobe\\Adobe Audition *\\Adobe Audition.exe'],
    match: ['adobe audition'],
    exe: 'Adobe Audition.exe',
  },

  /* ---------- 剪辑 ---------- */
  {
    id: 'jianying',
    name: '剪映专业版',
    abbr: '剪',
    cat: '剪辑',
    desc: '自动字幕 + 模板多，短视频主力剪辑器',
    color: '#00C2A8',
    kind: 'app',
    url: 'https://www.capcut.cn/download',
    paths: [
      '%LOCALAPPDATA%\\JianyingPro\\Apps\\*\\JianyingPro.exe',
      '%ProgramFiles%\\JianyingPro\\JianyingPro.exe',
    ],
    match: ['剪映', 'jianying'],
    exe: 'JianyingPro.exe',
  },
  {
    id: 'resolve',
    name: 'DaVinci Resolve',
    abbr: '达',
    cat: '剪辑',
    desc: '达芬奇：免费版就能调色 + 多轨剪辑',
    color: '#E8552D',
    kind: 'app',
    url: 'https://www.blackmagicdesign.com/cn/products/davinciresolve',
    paths: ['%ProgramFiles%\\Blackmagic Design\\DaVinci Resolve\\Resolve.exe'],
    match: ['davinci resolve', '达芬奇'],
    exe: 'Resolve.exe',
  },
  {
    id: 'premiere',
    name: 'Premiere Pro',
    abbr: 'Pr',
    cat: '剪辑',
    desc: 'Adobe 主力剪辑，工程协作生态成熟',
    color: '#8B5CF6',
    kind: 'app',
    url: 'https://www.adobe.com/cn/products/premiere.html',
    paths: ['%ProgramFiles%\\Adobe\\Adobe Premiere Pro *\\Adobe Premiere Pro.exe'],
    match: ['adobe premiere'],
    exe: 'Adobe Premiere Pro.exe',
  },

  /* ---------- 直播 ---------- */
  {
    id: 'douyinlive',
    name: '抖音直播伴侣',
    abbr: '抖',
    cat: '直播',
    desc: '抖音官方开播工具，推流 / 挂商品',
    color: '#FE2C55',
    kind: 'app',
    url: 'https://streamingtool.douyin.com/',
    paths: [],
    match: ['抖音直播伴侣', '直播伴侣'],
    exe: '直播伴侣.exe',
  },
  {
    id: 'channelslive',
    name: '视频号直播（伴侣）',
    abbr: '视',
    cat: '直播',
    desc: '视频号助手 · 直播管理，官方在此下载直播伴侣并开播',
    color: '#07C160',
    kind: 'web',
    url: 'https://channels.weixin.qq.com/platform/live',
    tag: '官方',
  },
  {
    id: 'wechatpc',
    name: '微信 PC 客户端',
    abbr: '微',
    cat: '直播',
    desc: 'Windows 微信内「更多 → 视频号直播」，也可用于扫码登录',
    color: '#07C160',
    kind: 'app',
    url: 'https://pc.weixin.qq.com/',
    paths: [
      '%ProgramFiles%\\Tencent\\Weixin\\Weixin.exe',
      '%ProgramFiles(x86)%\\Tencent\\Weixin\\Weixin.exe',
      '%ProgramFiles%\\Tencent\\WeChat\\WeChat.exe',
      '%ProgramFiles(x86)%\\Tencent\\WeChat\\WeChat.exe',
    ],
    match: ['微信', 'wechat', 'weixin'],
    exe: 'Weixin.exe',
  },
  {
    id: 'bililive',
    name: '哔哩哔哩直播姬',
    abbr: 'B',
    cat: '直播',
    desc: 'B站官方开播，弹幕 / 分区一条龙',
    color: '#00A1D6',
    kind: 'app',
    url: 'https://link.bilibili.com/p/eden/download',
    paths: ['%ProgramFiles(x86)%\\BilibiliLive\\livehime.exe'],
    match: ['哔哩哔哩直播姬', '直播姬'],
    exe: 'livehime.exe',
  },
  {
    id: 'kuaishoulive',
    name: '快手直播伴侣',
    abbr: '快',
    cat: '直播',
    desc: '快手官方开播工具，适合常态化直播',
    color: '#FF5000',
    kind: 'app',
    url: 'https://www.kuaishou.com/download',
    paths: [],
    match: ['快手直播伴侣', '快手直播'],
    exe: '快手直播伴侣.exe',
  },
  {
    id: 'xhsark',
    name: '小红书直播（千帆）',
    abbr: '薯',
    cat: '直播',
    desc: '小红书直播中控台，网页开播与场控',
    color: '#FF2442',
    kind: 'web',
    url: 'https://ark.xiaohongshu.com/',
    tag: '官方',
  },

  /* ---------- AI 工具 · 国内 ---------- */
  {
    id: 'doubao',
    name: '豆包',
    abbr: '豆',
    cat: 'AI 工具',
    where: 'cn',
    desc: '字节 AI 助手，写脚本 / 出文案很顺手',
    color: '#3B6EF6',
    kind: 'web',
    url: 'https://www.doubao.com/chat/',
  },
  {
    id: 'jimeng',
    name: '即梦 AI',
    abbr: '即',
    cat: 'AI 工具',
    where: 'cn',
    desc: '字节生图 / 生视频，封面与分镜素材',
    color: '#7C4DFF',
    kind: 'web',
    url: 'https://jimeng.jianying.com/',
  },
  {
    id: 'kimi',
    name: 'Kimi',
    abbr: 'K',
    cat: 'AI 工具',
    where: 'cn',
    desc: '月之暗面，长文档 / 长视频稿梳理',
    color: '#1F2937',
    kind: 'web',
    url: 'https://kimi.moonshot.cn/',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    abbr: 'DS',
    cat: 'AI 工具',
    where: 'cn',
    desc: '深度求索，推理与代码强，免费网页版',
    color: '#4D6BFE',
    kind: 'web',
    url: 'https://chat.deepseek.com/',
  },
  {
    id: 'qwen',
    name: '通义千问',
    abbr: '千',
    cat: 'AI 工具',
    where: 'cn',
    desc: '阿里通义，长文 + 多模态，可配通义听悟',
    color: '#615CED',
    kind: 'web',
    url: 'https://tongyi.aliyun.com/qianwen/',
  },
  {
    id: 'yiyan',
    name: '文心一言',
    abbr: '文',
    cat: 'AI 工具',
    where: 'cn',
    desc: '百度文心，中文创作与素材生成',
    color: '#2932E1',
    kind: 'web',
    url: 'https://yiyan.baidu.com/',
  },
  {
    id: 'yuanbao',
    name: '腾讯元宝',
    abbr: '元',
    cat: 'AI 工具',
    where: 'cn',
    desc: '腾讯混元 + DeepSeek 双模型，接微信生态',
    color: '#07C160',
    kind: 'web',
    url: 'https://yuanbao.tencent.com/',
  },
  {
    id: 'xinghuo',
    name: '讯飞星火',
    abbr: '星',
    cat: 'AI 工具',
    where: 'cn',
    desc: '科大讯飞，语音合成 / 转写拿手',
    color: '#0A84FF',
    kind: 'web',
    url: 'https://xinghuo.xfyun.cn/',
  },
  {
    id: 'chatglm',
    name: '智谱清言',
    abbr: '智',
    cat: 'AI 工具',
    where: 'cn',
    desc: '智谱 GLM，学术 / 中文长文友好',
    color: '#2F6BFF',
    kind: 'web',
    url: 'https://chatglm.cn/',
  },
  {
    id: 'kling',
    name: '可灵 AI',
    abbr: '灵',
    cat: 'AI 工具',
    where: 'cn',
    desc: '快手可灵，图生视频质量高',
    color: '#FF5000',
    kind: 'web',
    url: 'https://klingai.kuaishou.com/',
  },
  {
    id: 'hailuo',
    name: '海螺 AI',
    abbr: '海',
    cat: 'AI 工具',
    where: 'cn',
    desc: 'MiniMax，视频生成与语音克隆',
    color: '#E0483E',
    kind: 'web',
    url: 'https://hailuoai.com/',
  },
  {
    id: 'metaso',
    name: '秘塔 AI 搜索',
    abbr: '塔',
    cat: 'AI 工具',
    where: 'cn',
    desc: '无广告搜索 + 来源溯源，选题查资料',
    color: '#111827',
    kind: 'web',
    url: 'https://metaso.cn/',
  },

  /* ---------- AI 工具 · 海外 ---------- */
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    abbr: 'GPT',
    cat: 'AI 工具',
    where: 'intl',
    desc: 'OpenAI，通用写作与多模态',
    color: '#10A37F',
    kind: 'web',
    url: 'https://chatgpt.com/',
  },
  {
    id: 'claude',
    name: 'Claude',
    abbr: 'Cl',
    cat: 'AI 工具',
    where: 'intl',
    desc: 'Anthropic，长文本与细腻改写',
    color: '#D97757',
    kind: 'web',
    url: 'https://claude.ai/',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    abbr: 'Ge',
    cat: 'AI 工具',
    where: 'intl',
    desc: 'Google，多模态与超长上下文',
    color: '#4285F4',
    kind: 'web',
    url: 'https://gemini.google.com/',
  },
  {
    id: 'grok',
    name: 'Grok',
    abbr: 'Gr',
    cat: 'AI 工具',
    where: 'intl',
    desc: 'xAI，实时热点与梗感文案',
    color: '#111111',
    kind: 'web',
    url: 'https://grok.com/',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    abbr: 'Px',
    cat: 'AI 工具',
    where: 'intl',
    desc: '带引用来源的 AI 搜索，查证快',
    color: '#20808D',
    kind: 'web',
    url: 'https://www.perplexity.ai/',
  },
  {
    id: 'sora',
    name: 'Sora',
    abbr: 'So',
    cat: 'AI 工具',
    where: 'intl',
    desc: 'OpenAI 视频生成，短片 / 概念镜头',
    color: '#0F0F0F',
    kind: 'web',
    url: 'https://sora.chatgpt.com/',
  },
  {
    id: 'midjourney',
    name: 'Midjourney',
    abbr: 'MJ',
    cat: 'AI 工具',
    where: 'intl',
    desc: '生图标杆，封面与主视觉质感强',
    color: '#1D1D1D',
    kind: 'web',
    url: 'https://www.midjourney.com/',
  },
  {
    id: 'runway',
    name: 'Runway',
    abbr: 'RW',
    cat: 'AI 工具',
    where: 'intl',
    desc: 'Gen 系列视频生成与抠像修图',
    color: '#0B0B0B',
    kind: 'web',
    url: 'https://runwayml.com/',
  },
  {
    id: 'pika',
    name: 'Pika',
    abbr: 'Pk',
    cat: 'AI 工具',
    where: 'intl',
    desc: '轻量图生视频，特效模板多',
    color: '#FF5C8A',
    kind: 'web',
    url: 'https://pika.art/',
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    abbr: 'EL',
    cat: 'AI 工具',
    where: 'intl',
    desc: 'AI 配音 / 声音克隆，多语种口播',
    color: '#111111',
    kind: 'web',
    url: 'https://elevenlabs.io/',
  },
  {
    id: 'suno',
    name: 'Suno',
    abbr: 'Su',
    cat: 'AI 工具',
    where: 'intl',
    desc: 'AI 作曲，BGM 与原创歌曲',
    color: '#F59E0B',
    kind: 'web',
    url: 'https://suno.com/',
  },
  {
    id: 'heygen',
    name: 'HeyGen',
    abbr: 'HG',
    cat: 'AI 工具',
    where: 'intl',
    desc: '数字人口播，多语种口型对齐',
    color: '#6366F1',
    kind: 'web',
    url: 'https://www.heygen.com/',
  },
  {
    id: 'notebooklm',
    name: 'NotebookLM',
    abbr: 'NL',
    cat: 'AI 工具',
    where: 'intl',
    desc: 'Google 资料库问答，一键生成播客',
    color: '#34A853',
    kind: 'web',
    url: 'https://notebooklm.google.com/',
  },
  {
    id: 'canva_intl',
    name: 'Canva',
    abbr: 'Ca',
    cat: 'AI 工具',
    where: 'intl',
    desc: '国际版设计工具，封面 / 缩略图模板',
    color: '#00C4CC',
    kind: 'web',
    url: 'https://www.canva.com/',
  },

  /* ---------- AI 与效率 ---------- */
  {
    id: 'tingwu',
    name: '通义听悟',
    abbr: '听',
    cat: 'AI 与效率',
    desc: '录音转文字 / 自动分段摘要（网页版）',
    color: '#6C5CE7',
    kind: 'web',
    url: 'https://tingwu.aliyun.com/',
  },
  {
    id: 'minutes',
    name: '飞书妙记',
    abbr: '妙',
    cat: 'AI 与效率',
    desc: '会议与口播转写，自动出纪要（网页版）',
    color: '#3370FF',
    kind: 'web',
    url: 'https://www.feishu.cn/product/minutes',
  },
  {
    id: 'canva',
    name: '可画 Canva',
    abbr: '可',
    cat: 'AI 与效率',
    desc: '封面 / 字幕条 / 竖版海报模板（网页版）',
    color: '#00C4CC',
    kind: 'web',
    url: 'https://www.canva.cn/',
  },
];

const PARTITION = 'persist:pub';

const $ = (id) => document.getElementById(id);

const tabsEl = $('tabs');
const viewsEl = $('views');
const publishView = $('publish-view');
const softwareView = $('software-view');
const aboutView = $('about-view');
const addr = $('addr');
const progress = $('progress');
const statusEl = $('status');
const btnAll = $('btn-all');
const hubStatus = $('hub-status');
const detectBadge = $('detect-badge');

let tabs = [];
let activeTab = null;
let lastTab = null; // 上一个激活的页签，关闭「关于我们」时回到它
let seq = 0;
let openingAll = false;
let detectMap = {};
let versionMap = {};   // id → 本机已装版本号
let feedMap = {};      // id → { version, url, notes }
let appInfo = {};

/* ---------------- 发布页卡片 ---------------- */
function buildCards() {
  const box = $('cards');
  box.innerHTML = '';
  PLATFORMS.forEach((p, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="bar" style="background:${p.color}"></div>
      <div class="info">
        <div class="name">${p.name}<span class="kbd">${i + 1}</span></div>
        <div class="desc">${p.desc}</div>
      </div>
      <div class="go" style="background:${p.color}">打开</div>`;
    card.addEventListener('click', () => {
      openTab(p.url, p.name);
      window.api.trackEvent && window.api.trackEvent('feature_publish_' + (p.key || i));
    });
    box.appendChild(card);
  });
}

/* ---------------- 软件中心 ---------------- */
function buildHub() {
  const hub = $('hub');
  hub.innerHTML = '';
  CATS.forEach((cat) => {
    const list = SOFTWARE.filter((s) => s.cat === cat);
    if (!list.length) return;

    const sec = document.createElement('section');
    sec.className = 'cat';
    sec.innerHTML = `
      <div class="cat-head">
        <span class="cat-name">${cat}</span>
        <span class="cat-count">${list.length} 个</span>
        <span class="cat-line"></span>
      </div>
      <div class="items"></div>`;

    const items = sec.querySelector('.items');
    list.forEach((s) => {
      const el = document.createElement('div');
      el.className = 'item';
      el.dataset.id = s.id;
      const whereTag = s.where
        ? `<span class="tagwhere ${s.where}">${s.where === 'cn' ? '国内' : '海外'}</span>`
        : s.tag
        ? `<span class="tagwhere">${s.tag}</span>`
        : '';
      el.innerHTML = `
        <div class="logo" style="background:${s.color}">${s.abbr}</div>
        <div class="meta">
          <div class="n"><span class="st"></span>${s.name}${whereTag}<span class="ver"></span></div>
          <div class="d">${s.desc}</div>
        </div>
        <div class="act-wrap">
          <span class="upd" hidden></span>
          <div class="act">检测中</div>
        </div>`;
      el.addEventListener('click', () => onSoftwareClick(s));
      const upd = el.querySelector('.upd');
      upd.addEventListener('click', (e) => {
        e.stopPropagation();
        onSoftwareUpdate(s);
      });
      items.appendChild(el);
    });

    hub.appendChild(sec);
  });
}

// 版本号比较：1.28.0 vs 1.9.3，只认数字段
function verNum(v) {
  return String(v || '')
    .replace(/^[^\d]*/, '')
    .split('.')
    .map((x) => parseInt(x, 10) || 0);
}
function verLess(a, b) {
  const A = verNum(a);
  const B = verNum(b);
  if (!A.length || !B.length) return false;
  for (let i = 0; i < Math.max(A.length, B.length); i++) {
    const x = A[i] || 0;
    const y = B[i] || 0;
    if (x !== y) return x < y;
  }
  return false;
}

function paintHub() {
  SOFTWARE.forEach((s) => {
    const el = document.querySelector(`.item[data-id="${s.id}"]`);
    if (!el) return;
    const st = el.querySelector('.st');
    const act = el.querySelector('.act');
    const ver = el.querySelector('.ver');
    const upd = el.querySelector('.upd');
    const info = detectMap[s.id] || {};

    st.className = 'st';
    act.className = 'act';
    ver.textContent = '';
    ver.className = 'ver';
    upd.hidden = true;

    if (s.kind === 'web') {
      st.classList.add('web');
      act.classList.add('web');
      act.textContent = '网页打开';
      return;
    }

    if (info.installed) {
      st.classList.add('on');
      act.classList.add('open');
      act.textContent = '打开';

      // 本机版本号
      const v = versionMap[s.id];
      if (v) ver.textContent = 'v' + String(v).replace(/^v/i, '');

      // 在线更新：订阅了 feed 且线上版本更高
      const fd = feedMap[s.id];
      if (fd && fd.version && (!v || verLess(v, fd.version))) {
        upd.hidden = false;
        upd.textContent = fd.url ? `更新 v${fd.version}` : `新版 v${fd.version}`;
        upd.title = v ? `当前 v${v} → 最新 v${fd.version}，点此下载并安装` : `最新 v${fd.version}`;
      }
    } else {
      act.textContent = '去安装';
      const fd = feedMap[s.id];
      if (fd && fd.version) {
        ver.textContent = '最新 v' + fd.version;
      }
    }
  });
}

// 拉本机已装版本号（Electron 开发版读 package.json，安装版读 exe 资源版本）
async function loadVersions() {
  const list = SOFTWARE.filter((s) => s.kind === 'app' && detectMap[s.id] && detectMap[s.id].installed)
    .map((s) => ({
      id: s.id,
      path: detectMap[s.id].path,
      dir: /electron\.exe$/i.test(detectMap[s.id].path || '') && s.appArgs ? s.appArgs[0] : '',
    }))
    .filter((x) => x.path);
  if (!list.length || !window.api.getVersions) return;
  try {
    const m = await window.api.getVersions(list);
    if (m) versionMap = Object.assign({}, versionMap, m);
    paintHub();
  } catch (e) {}
}

// 拉自研产品的在线版本（version.json），发现更新就在卡片上给「更新 vX」
async function loadFeeds() {
  const feeds = SOFTWARE.filter((s) => s.feed).map((s) => ({ id: s.id, url: s.feed }));
  if (!feeds.length || !window.api.getFeed) return;
  try {
    const m = await window.api.getFeed(feeds);
    if (m) feedMap = Object.assign({}, feedMap, m);
    paintHub();
  } catch (e) {}
}

// 点「更新」：直接下最新安装包并拉起安装程序（装完自动清包）
async function onSoftwareUpdate(s) {
  const fd = feedMap[s.id];
  if (!fd || !fd.url) {
    openTab(s.url, s.name + ' 官网', s.color);
    return;
  }
  hubStatus.textContent = `正在下载 ${s.name} v${fd.version}…`;
  try {
    const r = await window.api.installSoftware({ id: s.id, direct: fd.url, url: s.url });
    if (r && r.ok) {
      hubStatus.textContent = `已下载 ${s.name} v${fd.version} 安装包并启动安装：${r.file}（装完自动清理）`;
      window.api.trackEvent && window.api.trackEvent('feature_update_' + s.id);
    } else {
      openTab(fd.url, s.name + ' 下载', s.color);
      hubStatus.textContent = (r && r.reason) || '自动更新失败，已打开下载链接';
    }
  } catch (e) {
    openTab(fd.url, s.name + ' 下载', s.color);
    hubStatus.textContent = '自动更新失败，已打开下载链接';
  }
}

let detectTimer = null;
function paintDetectBadge() {
  const n = SOFTWARE.filter(
    (s) => s.kind === 'app' && detectMap[s.id] && detectMap[s.id].installed
  ).length;
  const total = SOFTWARE.filter((s) => s.kind === 'app').length;
  detectBadge.textContent = `已检测到 ${n} / ${total} 个已安装`;
}

// 注册表补全（主进程异步回推），避免界面一直卡「检测中」
if (window.api.onDetectUpdate) {
  window.api.onDetectUpdate((merged) => {
    if (!merged) return;
    detectMap = Object.assign({}, detectMap, merged);
    paintHub();
    paintDetectBadge();
    loadVersions();
  });
}

async function runDetect() {
  detectBadge.textContent = '正在检测本机软件…';
  try {
    const payload = SOFTWARE.map((s) => ({
      id: s.id,
      kind: s.kind,
      paths: s.paths || [],
      match: s.match || [],
      exe: s.exe || '',
    }));
    // 主进程先按本机路径立即返回；超过 4 秒就先用已有结果，不让界面卡住
    const quick = await Promise.race([
      window.api.detectSoftware(payload),
      new Promise((r) => setTimeout(() => r(null), 4000)),
    ]);
    if (quick) detectMap = quick;
    paintHub();
    if (quick) paintDetectBadge();
    else detectBadge.textContent = '检测较慢，已先按本机路径判断…';
    // 版本号与在线更新：并行去取，回来后各自刷新卡片
    loadVersions();
    loadFeeds();
    // 保险：若注册表补全迟迟没回，5 秒后再刷新一次状态
    if (detectTimer) clearTimeout(detectTimer);
    detectTimer = setTimeout(() => {
      paintHub();
      paintDetectBadge();
    }, 6500);
  } catch (e) {
    detectBadge.textContent = '检测失败，可点「重新检测」重试';
    paintHub();
  }
}

async function onSoftwareClick(s) {
  // 网页类工具：直接开标签页
  if (s.kind === 'web') {
    openTab(s.url, s.name, s.color);
    return;
  }

  // 还没检测过（刚启动 / 检测超时）就先补一次，别误判成「未安装」
  if (!detectMap[s.id]) {
    await runDetect();
  }
  const info = detectMap[s.id] || {};

  // 已安装：直接启动
  if (info.installed && info.path) {
    // 开发版 Electron 目录要带 app 路径参数；正式安装版 exe 不需要
    const launchArgs = /electron\.exe$/i.test(info.path) && s.appArgs ? s.appArgs : [];
    const r = await window.api.launchSoftware(info.path, launchArgs);
    hubStatus.textContent = r.ok ? `已启动 ${s.name}` : `启动失败：${r.reason}`;
    return;
  }

  // 未安装：先尝试自动下载（配置了直链时），否则打开官方下载页
  hubStatus.textContent = `未检测到 ${s.name}，正在获取官方安装包…`;
  try {
    const r = await window.api.installSoftware({
      id: s.id,
      direct: s.direct || '',
      url: s.url,
    });
    if (r && r.needPage) {
      openTab(s.url, s.name + ' 官方下载', s.color);
      hubStatus.textContent = `已打开 ${s.name} 官方下载页，下载完双击安装即可，之后这里会显示「打开」`;
    } else if (r && r.ok) {
      hubStatus.textContent = `已下载安装包并启动安装程序：${r.file}（装完安装包会自动清理）`;
    } else {
      openTab(s.url, s.name + ' 官方下载', s.color);
      hubStatus.textContent = `自动安装未成功（${(r && r.reason) || '未知原因'}），已打开官网`;
    }
  } catch (e) {
    openTab(s.url, s.name + ' 官方下载', s.color);
    hubStatus.textContent = '自动安装失败，已打开官网下载页';
  }
}

/* ---------------- 标签页 ---------------- */
function setStatus(text) {
  statusEl.textContent = text;
}

function renderTabs() {
  tabsEl.innerHTML = '';
  tabs.forEach((t) => {
    const el = document.createElement('div');
    el.className = 'tab' + (t === activeTab ? ' active' : '');
    el.title = t.title;

    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.style.background = t.color || '#4A5568';
    el.appendChild(dot);

    const label = document.createElement('span');
    label.className = 't';
    label.textContent = t.loading ? '加载中… ' + t.title : t.title;
    el.appendChild(label);

    // 首页 / 发布是常驻页签，不给关闭；「关于我们」可以关掉，从首页的入口再打开
    if (!t.special || t.kind === 'about') {
      const x = document.createElement('span');
      x.className = 'x';
      x.textContent = '×';
      x.title = '关闭标签页';
      x.addEventListener('click', (e) => {
        e.stopPropagation();
        closeTab(t);
      });
      el.appendChild(x);
    }

    el.addEventListener('click', () => activate(t));
    el.addEventListener('mousedown', (e) => {
      if (e.button === 1) {
        e.preventDefault();
        closeTab(t);
      }
    });

    tabsEl.appendChild(el);
  });
}

const SPECIAL = {
  publish: { title: '发布', color: '#FE2C55', view: () => publishView },
  software: { title: '首页', color: '#5C6B85', view: () => softwareView },
  about: { title: '关于我们', color: '#5C6B85', view: () => aboutView },
};

// 关于页有新版本时把标签点染成橙色，最直观
function markAboutTab(has) {
  const t = tabs.find((x) => x.kind === 'about');
  if (!t) return;
  t.color = has ? '#FFB020' : '#5C6B85';
  renderTabs();
}

function specialTab(kind) {
  const exist = tabs.find((t) => t.kind === kind);
  if (exist) return exist;
  const conf = SPECIAL[kind];
  const tab = {
    id: kind,
    kind,
    special: true,
    title: conf.title,
    color: conf.color,
    url: '',
    view: conf.view(),
  };
  tabs.push(tab);
  return tab;
}

function openTab(url, title, color) {
  const id = 'tab' + ++seq;
  const view = document.createElement('div');
  view.className = 'view';

  const wv = document.createElement('webview');
  wv.setAttribute('partition', PARTITION);
  wv.setAttribute('allowpopups', '');
  wv.setAttribute('src', url);
  view.appendChild(wv);
  viewsEl.appendChild(view);

  const tab = {
    id,
    url,
    title: title || '新标签页',
    view,
    webview: wv,
    loading: true,
    color: color || '#4A5568',
  };
  tabs.push(tab);
  bindWebview(tab);
  activate(tab);
  return tab;
}

function bindWebview(tab) {
  const wv = tab.webview;

  wv.addEventListener('page-title-updated', (e) => {
    if (e.title) tab.title = e.title;
    renderTabs();
  });

  wv.addEventListener('did-start-loading', () => {
    tab.loading = true;
    if (tab === activeTab) progress.className = 'on';
    renderTabs();
  });

  wv.addEventListener('did-stop-loading', () => {
    tab.loading = false;
    tab.url = safeUrl(wv);
    if (tab === activeTab) {
      progress.className = 'done';
      setTimeout(() => (progress.className = ''), 350);
      addr.value = tab.url;
    }
    renderTabs();
  });

  wv.addEventListener('did-navigate', () => {
    tab.url = safeUrl(wv);
    if (tab === activeTab) addr.value = tab.url;
  });

  wv.addEventListener('did-navigate-in-page', () => {
    tab.url = safeUrl(wv);
    if (tab === activeTab) addr.value = tab.url;
  });

  wv.addEventListener('did-fail-load', (e) => {
    if (e.errorCode === -3) return;
    tab.loading = false;
    renderTabs();
    setStatus('加载失败（' + (e.errorDescription || e.errorCode) + '）：' + tab.url);
  });

  wv.addEventListener('new-window', (e) => {
    if (/^https?:/i.test(e.url)) openTab(e.url);
  });
}

function safeUrl(wv) {
  try {
    return wv.getURL() || '';
  } catch (err) {
    return '';
  }
}

function activate(tab) {
  if (activeTab && activeTab !== tab) lastTab = activeTab; // 记住来路，关闭时回到这里
  activeTab = tab;
  tabs.forEach((t) => t.view.classList.toggle('active', t === tab));
  renderTabs();

  if (tab.special) {
    addr.value = '';
    addr.placeholder = '输入网址后回车，将在新标签页打开';
    if (tab.kind === 'software') runDetect();
  } else {
    addr.value = tab.url || '';
    addr.placeholder = '输入网址后回车';
    try {
      tab.webview.focus();
    } catch (err) {}
  }
}

function closeTab(tab) {
  if (!tab) return;
  if (tab.special && tab.kind !== 'about') return; // 首页 / 发布 常驻
  const idx = tabs.indexOf(tab);
  if (idx < 0) return;
  tabs.splice(idx, 1);
  if (!tab.special) {
    tab.view.remove();
  } else {
    tab.view.classList.remove('active'); // 常驻 DOM（静态页），只摘掉激活态
  }
  if (activeTab === tab) {
    // 先回上一个来路页（从首页点「关于我们」就回首页），否则回左邻居
    const back = lastTab && lastTab !== tab && tabs.includes(lastTab) ? lastTab : null;
    activate(back || tabs[Math.max(0, idx - 1)] || tabs[0]);
  } else {
    renderTabs();
  }
}

/* ---------------- 动作 ---------------- */
function openAll() {
  if (openingAll) return;
  openingAll = true;
  window.api.trackEvent && window.api.trackEvent('feature_all');
  btnAll.disabled = true;
  let i = 0;
  const step = () => {
    if (i >= PLATFORMS.length) {
      openingAll = false;
      btnAll.disabled = false;
      btnAll.textContent = '一键全部打开（5 个标签页）';
      setStatus('已打开 5 个标签页 · 首次使用请逐个扫码登录，之后免登录');
      return;
    }
    const p = PLATFORMS[i++];
    btnAll.textContent = `正在打开 ${i}/5 · ${p.name}`;
    openTab(p.url, p.name, p.color);
    setTimeout(step, 400);
  };
  step();
}

function reloadActive() {
  if (!activeTab || activeTab.special) return;
  activeTab.webview.reload();
}

/* ---------------- 流程图放大 ---------------- */
const lightbox = $('lightbox');
const lbImg = $('lb-img');
const lbScroll = $('lb-scroll');
let fitW = 900;
let zoom = 1;

function fitImage() {
  const avail = Math.max(320, lbScroll.clientWidth - 40);
  const natural = lbImg.naturalWidth || 1400;
  fitW = Math.min(avail, natural);
  zoom = 1;
  applyZoom();
}

function applyZoom() {
  lbImg.style.width = Math.round(fitW * zoom) + 'px';
}

function zoomBy(k) {
  zoom = Math.min(4, Math.max(0.3, zoom * k));
  applyZoom();
}

function openLightbox() {
  lightbox.classList.add('open');
  requestAnimationFrame(() => {
    fitImage();
    lbScroll.scrollTop = 0;
    lbScroll.scrollLeft = 0;
  });
}

function closeLightbox() {
  lightbox.classList.remove('open');
}

/* ---------------- 关于我们 / 在线更新 ---------------- */

function fmtMB(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
  return (bytes / 1024 / 1024).toFixed(1) + ' MB';
}

async function loadAppInfo() {
  try {
    appInfo = (await window.api.getAppInfo()) || {};
  } catch (e) {
    appInfo = {};
  }
  const v = appInfo.version || '—';
  $('mini-ver').textContent = 'v' + v;
  $('ver-publish').textContent = 'v' + v;
  $('ab-ver').textContent = 'v' + v;
  $('ab-ver2').textContent = 'v' + v;
  $('ab-kernel').textContent =
    'Electron ' + (appInfo.electron || '?') + ' · Chromium ' + (appInfo.chrome || '?');
  $('ab-platform').textContent = appInfo.platform || '—';
  $('ab-userdata').textContent = appInfo.userData || '—';
  $('ab-appdir').textContent = appInfo.appDir || '—';
}

function setUpdateState(text, cls) {
  const el = $('up-state');
  el.textContent = text;
  el.className = 'up-state' + (cls ? ' ' + cls : '');
}

async function checkUpdate() {
  setUpdateState('检查中…', '');
  $('up-notes').textContent = '';
  const r = await window.api.checkUpdate();

  if (!r || !r.configured) {
    setUpdateState('未配置更新源', 'err');
    $('up-notes').textContent =
      '当前版本 v' +
      ((r && r.version) || appInfo.version || '—') +
      '。在线更新需要先配置更新源：把一份 version.json 放到任意可访问的静态地址（自己的服务器 / GitHub raw / 对象存储），' +
      '再把地址填进程序目录下 update.json 的 feed 字段，重启后即可在线检查更新。\n' +
      '如果没有服务器，可以用「从本地安装更新」直接选 zip / exe 更新包。';
    return;
  }

  if (!r.ok) {
    setUpdateState('检查失败', 'err');
    $('up-notes').textContent = r.reason || '无法连接更新源';
    return;
  }

  if (r.newer) {
    setUpdateState('发现新版本 v' + r.remote, 'new');
    $('up-notes').innerHTML =
      `当前 v${r.version} → 最新 v${r.remote}${r.date ? '（' + r.date + '）' : ''}\n` +
      (r.notes ? r.notes + '\n' : '') +
      `<button id="btn-doupdate" class="ghost small" style="margin-top:8px">立即下载并安装</button>`;
    const b = $('btn-doupdate');
    if (b) {
      b.addEventListener('click', async () => {
        if (!r.url) {
          if (r.page) window.api.openExternal(r.page);
          $('up-notes').textContent = '更新源没有提供更新包直链，已打开下载页面。';
          return;
        }
        setUpdateState('下载更新…', 'new');
        const res = await window.api.applyUpdate({ url: r.url });
        if (res && res.ok) {
          setUpdateState('正在安装，软件即将重启…', 'ok');
          $('up-notes').textContent =
            '更新包已下载（' + fmtMB(res.size) + '），软件会自动退出、覆盖安装并重新启动。';
        } else {
          setUpdateState('更新失败', 'err');
          $('up-notes').textContent = (res && res.reason) || '更新失败';
        }
      });
    }
  } else {
    setUpdateState('已是最新版 v' + r.version, 'ok');
    $('up-notes').textContent = '当前版本已是最新，无需更新。';
  }
}

/* ---------------- 下载提示 ---------------- */
const dlbar = $('dlbar');

function dlSize(n) {
  if (!n) return '—';
  if (n < 1024 * 1024) return (n / 1024).toFixed(0) + ' KB';
  return (n / 1024 / 1024).toFixed(1) + ' MB';
}

function renderDownloads(list) {
  if (!list.length) {
    dlbar.classList.remove('on');
    $('dl-list').innerHTML = '';
    $('dl-count').textContent = '0 项';
    return;
  }
  dlbar.classList.add('on');
  $('dl-count').textContent = list.length + ' 项';

  const box = $('dl-list');
  box.innerHTML = '';
  list
    .slice()
    .reverse()
    .forEach((d) => {
      const percent = d.total ? Math.min(100, Math.round((d.got / d.total) * 100)) : 0;
      const done = d.state === 'completed';
      const fail = d.state === 'interrupted' || d.state === 'cancelled';
      const el = document.createElement('div');
      el.className = 'dl-item' + (done ? ' done' : fail ? ' fail' : '');
      el.innerHTML = `
        <div class="ic">${done ? '✓' : fail ? '!' : '↓'}</div>
        <div class="nm">
          <b>${d.name || '未知文件'}</b>
          <span>${dlSize(d.got)}${d.total ? ' / ' + dlSize(d.total) : ''}</span>
        </div>
        <div class="barwrap"><i style="width:${percent}%"></i></div>
        <div class="st">${
          done ? '已完成' : fail ? (d.state === 'cancelled' ? '已取消' : '中断') : percent + '%'
        }</div>
        <button class="act op">打开</button>
        <button class="act dir">文件夹</button>`;
      el.querySelector('.op').addEventListener('click', () => window.api.openDownload(d.id));
      el.querySelector('.dir').addEventListener('click', () => window.api.revealDownload(d.id));
      box.appendChild(el);
    });
}

/* ---------------- 事件绑定 ---------------- */
async function boot() {
  buildCards();
  buildHub();
  // 页签顺序：首页（软件中心）在前，发布在后；启动时仍停在「发布」
  specialTab('software');
  specialTab('publish');
  specialTab('about');
  activate(tabs.find((t) => t.kind === 'publish') || tabs[0]);

  await loadAppInfo();
  // 启动就检测一次本机软件（现在只读路径，几十毫秒），避免卡片停在「检测中」
  runDetect();

  $('btn-all').addEventListener('click', openAll);
  $('btn-openall').addEventListener('click', openAll);
  $('newtab').addEventListener('click', () => activate(specialTab('software')));
  $('btn-redetect').addEventListener('click', runDetect);

  $('btn-back').addEventListener('click', () => {
    if (activeTab && activeTab.webview) {
      try {
        activeTab.webview.canGoBack() && activeTab.webview.goBack();
      } catch (e) {}
    }
  });
  $('btn-fwd').addEventListener('click', () => {
    if (activeTab && activeTab.webview) {
      try {
        activeTab.webview.canGoForward() && activeTab.webview.goForward();
      } catch (e) {}
    }
  });
  $('btn-reload').addEventListener('click', reloadActive);
  $('btn-home').addEventListener('click', () => activate(specialTab('publish')));

  addr.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const v = addr.value.trim();
    if (!v) return;
    const url = /^https?:\/\//i.test(v) ? v : 'https://' + v;
    if (activeTab && activeTab.webview) {
      activeTab.webview.loadURL(url);
    } else {
      openTab(url);
    }
    addr.blur();
  });

  $('btn-clear').addEventListener('click', async () => {
    if (!confirm('将清除本机保存的所有平台登录状态和缓存，下次需要重新扫码。确定继续？')) return;
    setStatus('正在清除登录状态…');
    await window.api.clearLogin();
    setStatus('登录状态已清除，请重新在各平台登录');
  });

  // 关于我们（第三个标签页）/ 在线更新
  $('btn-checkup').addEventListener('click', checkUpdate);
  $('btn-site').addEventListener('click', () => {
    window.api.openExternal('https://tools.80pm.com/fzveyo/');
    try { window.api.trackEvent && window.api.trackEvent('feature_site'); } catch (_) {}
  });
  if (window.api.onOpenAbout) {
    window.api.onOpenAbout(() => activate(specialTab('about')));
  }

  // 关于我们可关闭：页内「关闭」按钮、首页入口、Esc 键，三条路都能走
  const closeAbout = () => {
    const t = tabs.find((x) => x.kind === 'about');
    if (t) closeTab(t);
  };
  $('ab-close').addEventListener('click', closeAbout);
  $('btn-about-open').addEventListener('click', () => activate(specialTab('about')));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (lightbox.classList.contains('open')) return; // 放大层自己处理 Esc
    if (activeTab && activeTab.kind === 'about') closeAbout();
  });

  // 软件反馈（统一走工具站反馈页，自动选中本产品）
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-fb]');
    if (!el) return;
    e.preventDefault();
    const type = el.getAttribute('data-fb') || 'suggest';
    const ver = appInfo.version || '';
    const url = 'https://tools.80pm.com/feedback.php?product=fzveyo&from=app&os=windows'
      + '&type=' + encodeURIComponent(type)
      + (ver ? '&ver=' + encodeURIComponent(ver) : '');
    window.api.openExternal(url);
    try { window.api.trackEvent && window.api.trackEvent('feature_feedback'); } catch (_) {}
  });

  // 下载提示
  $('dl-clear').addEventListener('click', async () => {
    await window.api.clearDownloads();
    renderDownloads([]);
  });
  window.api.onDownloads((list) => renderDownloads(list || []));

  // 主进程回传
  window.api.onOpenTab(({ url }) => {
    if (/^https?:/i.test(url)) openTab(url);
  });

  window.api.onInstallProgress(({ id, percent }) => {
    const el = document.querySelector(`.item[data-id="${id}"] .act`);
    if (el) el.textContent = `下载中 ${percent}%`;
    hubStatus.textContent = `正在下载安装包… ${percent}%`;
  });

  window.api.onUpdateProgress(({ percent }) => {
    setUpdateState('下载更新 ' + percent + '%', 'new');
  });

  window.api.onCleaned(({ freed, removed }) => {
    if (removed > 0) hubStatus.textContent = `已清理 ${removed} 个旧安装包，释放 ${fmtMB(freed)}`;
  });

  setStatus('准备就绪 · Ctrl+T 打开首页，Ctrl+W 关闭，Ctrl+R 刷新');

  // 启动后静默检查一次更新（没配置更新源时不会打扰）
  window.api.checkUpdate().then((r) => {
    if (r && r.ok && r.newer) {
      markAboutTab(true);
      setUpdateState('发现新版本 v' + r.remote, 'new');
    } else if (r && r.ok) {
      setUpdateState('已是最新版 v' + r.version, 'ok');
    } else if (r && r.configured) {
      setUpdateState('检查失败', 'err');
    }
  });
}

/* ---------------- 快捷键 ---------------- */
window.addEventListener('keydown', (e) => {
  const ctrl = e.ctrlKey || e.metaKey;

  if (lightbox.classList.contains('open')) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      zoomBy(1.25);
    } else if (e.key === '-') {
      e.preventDefault();
      zoomBy(0.8);
    } else if (e.key === '0') {
      e.preventDefault();
      fitImage();
    }
    return;
  }

  if (ctrl && e.key.toLowerCase() === 't') {
    e.preventDefault();
    activate(specialTab('software'));
  } else if (ctrl && e.key.toLowerCase() === 'w') {
    e.preventDefault();
    closeTab(activeTab);
  } else if (ctrl && e.key.toLowerCase() === 'r') {
    e.preventDefault();
    reloadActive();
  } else if (ctrl && e.key === 'Tab') {
    e.preventDefault();
    const i = tabs.indexOf(activeTab);
    activate(tabs[(i + 1) % tabs.length]);
  } else if (e.altKey && e.key === 'ArrowLeft') {
    $('btn-back').click();
  } else if (e.altKey && e.key === 'ArrowRight') {
    $('btn-fwd').click();
  } else if (
    !ctrl &&
    !e.altKey &&
    /^[1-5]$/.test(e.key) &&
    activeTab &&
    activeTab.kind === 'publish'
  ) {
    const p = PLATFORMS[parseInt(e.key, 10) - 1];
    if (p) openTab(p.url, p.name, p.color);
  }
});

$('sop-thumb').addEventListener('click', openLightbox);
$('lb-close').addEventListener('click', closeLightbox);
$('lb-in').addEventListener('click', () => zoomBy(1.25));
$('lb-out').addEventListener('click', () => zoomBy(0.8));
$('lb-fit').addEventListener('click', fitImage);

lbScroll.addEventListener('click', (e) => {
  if (e.target === lbScroll) closeLightbox();
});

lbScroll.addEventListener(
  'wheel',
  (e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 1.12 : 0.9);
  },
  { passive: false }
);

window.addEventListener('resize', () => {
  if (lightbox.classList.contains('open')) fitImage();
});

boot();

window.__qkOpenAll = openAll;

// 仅供内部截图自检：伪造两条下载记录看提示条样式
window.__qkFakeDl = () =>
  renderDownloads([
    {
      id: 'a',
      name: 'FzVeyo-2.2.0.zip',
      got: 12582912,
      total: 20971520,
      state: 'progress',
      savePath: '',
    },
    {
      id: 'b',
      name: '剪映专业版安装包.exe',
      got: 268435456,
      total: 268435456,
      state: 'completed',
      savePath: 'C:\\Users\\Administrator\\Downloads\\x.exe',
    },
  ]);