/* 《404 旅馆：最后一次请求》— 主逻辑 */
(() => {
'use strict';

const $ = s => document.querySelector(s);
const stage = $('#stage'), ctx = stage.getContext('2d');
const W = 320, H = 180;
let frame = 0;

/* ================= 状态与存档 ================= */
const KEY = 'hotel404_save_v1';
const fresh = () => ({ scene: 'boot', flags: {}, clues: [] });
let S = (() => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object' || !d.scene) return fresh();
    d.flags = d.flags || {}; d.clues = d.clues || [];
    return d;
  } catch (e) { return fresh(); }
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const F = k => !!S.flags[k];
const setF = (k, v = true) => { S.flags[k] = v; save(); hud(); };

/* ================= HUD ================= */
function objective() {
  const f = S.flags;
  if (S.scene === 'ending' || f.restored) return '——';
  if (!f.enteredHotel) {
    return f.viewedSource
      ? '源代码里有一个没写在页面上的地址。'
      : '这个页面坏了。看看它是怎么写出来的。';
  }
  if (!f.readRegister) return '前台没有人。翻翻桌上的登记簿。';
  if (!f.visitedCorridor) return '去走廊。看看那些还亮着牌子的房门。';
  if (!f.hasStaffCard) return '301 的门是虚掩的。';
  if (!f.r403entered) return '拿着员工卡，再去试试 403。';
  if (!f.hasTape) return '403 的房间还没看完。';
  if (!f.hasName) return '带上磁带，去 500 房查日志。';
  if (!f.power) return '重启缓存服务，给 404 房供电。';
  return '404 的门牌亮了。去发出最后一次请求。';
}
function hud() {
  $('#objective').textContent = '目标：' + objective();
  const n = S.clues.length;
  $('#clue-badge').textContent = n ? '(' + n + ')' : '';
}
let toastTimer = null;
function toast(t) {
  const el = $('#toast');
  el.textContent = t;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}
function addClue(id) {
  if (S.clues.includes(id)) return;
  S.clues.push(id); save(); hud();
  toast('线索已记下：' + CLUES[id].t);
}

/* ================= 旁白 ================= */
let typeT = null;
function say(text) {
  const el = $('#caption');
  el.style.display = 'block';
  clearInterval(typeT);
  let i = 0;
  el.textContent = '';
  typeT = setInterval(() => {
    i++;
    el.textContent = text.slice(0, i);
    if (i >= text.length) clearInterval(typeT);
  }, 22);
  el.onclick = () => { clearInterval(typeT); el.textContent = text; };
}
function hideSay() { $('#caption').style.display = 'none'; }

/* ================= 覆盖面板 ================= */
const ov = $('#overlay');
let ovLocked = false;
function openPanel(html, cls) {
  ov.innerHTML = '<div class="panel ' + (cls || 'paper') + '">' + html + '</div>';
  ov.classList.add('show');
  ovLocked = false;
  AUDIO.sfx('panel');
  return ov.firstElementChild;
}
function closePanel(force) {
  if (ovLocked && !force) return;
  ov.classList.remove('show');
  ov.innerHTML = '';
  ovLocked = false;
}
ov.addEventListener('click', e => {
  if (e.target === ov) closePanel();
  if (e.target.closest('.close')) closePanel();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
const CLOSE_ROW = '<div class="close-row"><button class="close">离开</button></div>';

/* ================= 像素绘制工具 ================= */
const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

function drawDoorway(x, y, w, h) {
  px(x - 3, y - 3, w + 6, h + 3, '#3d2f21');
  px(x, y, w, h, '#0d1114');
  px(x + 2, y + h - 8, w - 4, 6, 'rgba(244,207,122,0.08)');
}
function drawDoor(x, label) {
  const y = 62, w = 34, h = 58;
  px(x - 2, y - 2, w + 4, h + 2, '#26211a');
  px(x, y, w, h, '#4a3826');
  px(x + 4, y + 6, w - 8, 18, '#3f2f1f');
  px(x + 4, y + 30, w - 8, 22, '#3f2f1f');
  px(x + w - 6, y + 30, 3, 3, '#d8b04a');
  px(x + 10, 50, 14, 8, '#14181a');
  return { x, y, w, h };
}

/* ================= 场景绘制 ================= */
function paintLobby(f) {
  px(0, 0, W, 118, '#33403a');
  px(0, 0, W, 26, '#2b352f');
  for (let x = 0; x < W; x += 16) px(x, 0, 1, 118, 'rgba(0,0,0,0.06)');
  px(0, 114, W, 4, '#242e29');
  px(0, 118, W, 62, '#1c221e');
  for (let y = 126; y < 180; y += 10) px(0, y, W, 1, '#161b18');
  px(56, 128, 200, 40, '#4c2a2a');
  px(60, 132, 192, 32, '#5a3232');
  px(66, 136, 180, 24, '#4c2a2a');
  // 前台上方的暖光
  px(112, 36, 120, 78, 'rgba(244,207,122,0.06)');
  px(128, 54, 88, 60, 'rgba(244,207,122,0.09)');
  px(142, 70, 60, 44, 'rgba(244,207,122,0.11)');
  // 吊灯
  px(171, 0, 2, 16, '#101410');
  px(163, 16, 18, 7, '#2e5e4e');
  px(165, 23, 14, 3, (f % 16 < 14) ? '#f4cf7a' : '#d8ad55');
  // 挂钟：停在 02:17
  px(86, 38, 16, 18, '#463524');
  px(88, 40, 12, 14, '#e8e4d8');
  px(93, 46, 1, 3, '#222');
  px(94, 46, 3, 1, '#222');
  // 钥匙板
  px(116, 34, 60, 42, '#3d2f21');
  px(119, 37, 54, 36, '#241c13');
  for (let i = 0; i < 5; i++) {
    const kx = 126 + i * 10;
    px(kx, 44, 1, 4, '#8a867e');
    if (i !== 4) { px(kx - 1, 48, 3, 5, '#d8b04a'); px(kx, 53, 1, 2, '#d8b04a'); }
  }
  // 员工须知（镜框）
  px(206, 38, 24, 30, '#463524');
  px(209, 41, 18, 24, '#e8e4d8');
  px(211, 45, 14, 1, '#999');
  px(211, 49, 14, 1, '#999');
  px(211, 53, 10, 1, '#999');
  // 前台
  px(102, 92, 116, 8, '#6e5740');
  px(102, 100, 116, 34, '#5a4632');
  px(108, 105, 22, 24, '#4a3826');
  px(147, 105, 26, 24, '#4a3826');
  px(188, 105, 22, 24, '#4a3826');
  // 登记簿（摊开）
  px(115, 85, 24, 8, '#e8e4d8');
  px(126, 85, 1, 8, '#c9c2ae');
  px(114, 85, 1, 8, '#8a5a3a');
  px(138, 85, 1, 8, '#8a5a3a');
  // 服务铃
  px(177, 83, 10, 5, '#d8b04a');
  px(179, 81, 6, 2, '#d8b04a');
  px(181, 79, 2, 2, '#8a6a20');
  px(175, 88, 14, 2, '#8a6a20');
  // 台灯
  px(203, 74, 2, 12, '#243a30');
  px(197, 69, 14, 6, '#2e5e4e');
  px(199, 75, 10, 2, 'rgba(244,207,122,0.55)');
  // 塑料绿植
  px(30, 116, 16, 14, '#7a4a2e');
  px(32, 114, 12, 2, '#5a3620');
  px(35, 96, 3, 18, '#3f6a4a');
  px(30, 101, 3, 13, '#35583e');
  px(42, 101, 3, 13, '#35583e');
  px(38, 92, 2, 9, '#3f6a4a');
  // 通往走廊的门洞
  drawDoorway(260, 60, 40, 74);
}

function paintCorridor(f) {
  px(0, 0, W, 120, '#31413b');
  for (let x = 0; x < W; x += 10) px(x, 0, 4, 120, '#2b3833');
  px(0, 96, W, 3, '#243029');
  px(0, 99, W, 21, '#2a3630');
  px(0, 120, W, 60, '#1b211d');
  px(28, 128, 264, 46, '#4c2a2a');
  px(28, 128, 264, 2, '#6d3a3a');
  px(28, 172, 264, 2, '#6d3a3a');
  for (let x = 44; x < 280; x += 24) px(x, 149, 2, 2, '#6d3a3a');
  // 吊灯：最后一盏只有供电后才亮
  const lampX = [58, 140, 222, 288];
  lampX.forEach((lx, i) => {
    px(lx - 6, 8, 12, 5, '#2e5e4e');
    let lit = i < 3;
    if (i === 1) lit = (f % 24 < 21);            // 中间那盏接触不良
    if (i === 3) lit = F('power');
    px(lx - 3, 13, 6, 2, lit ? '#f4cf7a' : '#3a3a34');
    if (lit) {
      px(lx - 16, 15, 32, 56, 'rgba(244,207,122,0.05)');
      px(lx - 10, 15, 20, 40, 'rgba(244,207,122,0.08)');
    }
  });
  drawDoor(36);
  drawDoor(106);
  drawDoor(176);
  drawDoor(268);
  // 403：红色小灯
  px(132, 90, 3, 2, (f % 10 < 7) ? '#e05545' : '#8a3630');
  // 500：门缝里忽明忽暗的光
  px(178, 118, 30, 2, (f % 6 < 3) ? 'rgba(126,200,140,0.30)' : 'rgba(126,200,140,0.08)');
  // 404 一侧的黑暗（供电前）
  if (!F('power')) {
    px(240, 0, 80, 180, 'rgba(0,0,0,0.34)');
    px(258, 0, 62, 180, 'rgba(0,0,0,0.22)');
  } else {
    px(276, 48, 16, 12, 'rgba(244,207,122,0.16)');
  }
  // 回大厅的门洞
  drawDoorway(2, 60, 18, 74);
}

function paintRoom301(f) {
  px(0, 0, W, 118, '#39423c');
  px(0, 0, W, 22, '#2f3833');
  px(0, 114, W, 4, '#262f2a');
  px(0, 118, W, 62, '#1d231f');
  for (let y = 126; y < 180; y += 10) px(0, y, W, 1, '#171c19');
  // 信格墙
  px(22, 26, 152, 80, '#3d2f21');
  for (let r = 0; r < 5; r++) for (let c = 0; c < 11; c++) {
    const cx = 26 + c * 13, cy = 30 + r * 15;
    px(cx, cy, 11, 12, '#15191c');
    if ((r * 11 + c) % 9 === 3) px(cx + 2, cy + 4, 7, 5, '#d8d4c4');
  }
  // 转址表（贴在墙上）
  px(196, 32, 32, 42, '#e8e4d8');
  px(195, 31, 34, 1, '#8a867e');
  px(200, 38, 24, 1, '#888');
  px(200, 43, 24, 1, '#888');
  px(200, 48, 20, 1, '#b04a42');
  px(200, 56, 22, 1, '#bbb');
  px(200, 61, 16, 1, '#bbb');
  // 转寄台（机器）
  px(186, 94, 114, 42, '#4a5258');
  px(186, 94, 114, 5, '#5a636a');
  for (let i = 0; i < 5; i++) px(196 + i * 21, 112, 13, 4, '#14181c');
  px(282, 100, 8, 8, '#d8b04a');
  px(284, 102, 4, 4, '#8a6a20');
  // 滞留信件的桌子
  px(54, 106, 112, 8, '#5a4632');
  px(58, 114, 6, 22, '#4a3826');
  px(156, 114, 6, 22, '#4a3826');
  px(64, 98, 15, 9, '#f0ede0');
  px(64, 98, 15, 1, '#c9c2ae');
  px(86, 96, 15, 9, '#f0ede0');
  px(93, 96, 1, 9, '#c9c2ae');
  px(108, 99, 15, 9, '#e6e2d2');
  // 顶灯
  px(120, 0, 2, 12, '#101410');
  px(112, 12, 18, 6, '#2e5e4e');
  px(114, 18, 14, 2, '#f4cf7a');
  px(96, 20, 50, 60, 'rgba(244,207,122,0.06)');
  drawDoorway(2, 58, 16, 64);
}

function paintRoom403(f) {
  px(0, 0, W, 118, '#403a30');
  px(0, 0, W, 22, '#352f27');
  px(0, 114, W, 4, '#2b2620');
  px(0, 118, W, 62, '#241f18');
  for (let y = 126; y < 180; y += 10) px(0, y, W, 1, '#1d1913');
  // 窗：一层很深的夜
  px(32, 28, 48, 52, '#2a2017');
  px(36, 32, 40, 44, '#0e1524');
  px(55, 32, 2, 44, '#2a2017');
  px(36, 53, 40, 2, '#2a2017');
  px(64, 38, 5, 5, '#d8d2c0');
  px(66, 37, 2, 1, '#d8d2c0');
  // 床
  px(14, 96, 8, 46, '#4a3826');
  px(14, 104, 78, 34, '#4a3826');
  px(18, 104, 74, 9, '#cfc6b4');
  px(18, 113, 74, 20, '#6b4a4a');
  px(22, 105, 18, 7, '#e8e4d8');
  // 搁板与空相框
  px(138, 60, 38, 4, '#4a3826');
  px(148, 42, 14, 18, '#3d2f21');
  px(151, 45, 8, 12, '#71766f');
  // 书桌
  px(188, 98, 106, 8, '#5a4632');
  px(192, 106, 6, 30, '#4a3826');
  px(286, 106, 6, 30, '#4a3826');
  // 旧电脑
  px(204, 64, 42, 34, '#b0a692');
  px(209, 69, 32, 23, '#9fc3e0');
  px(211, 71 + (f % 5) * 4, 28, 1, 'rgba(255,255,255,0.35)');
  px(214, 74, 20, 1, '#5a7a96');
  px(214, 79, 16, 1, '#5a7a96');
  px(216, 98, 20, 4, '#8f8878');
  // 抽屉柜（锁着）
  px(252, 106, 36, 30, '#4a3826');
  px(255, 110, 30, 10, '#3f2f1f');
  px(255, 123, 30, 10, '#3f2f1f');
  px(268, 113, 4, 4, '#d8b04a');
  // 屏幕冷光与顶灯余晖
  px(196, 56, 58, 50, 'rgba(159,195,224,0.05)');
  px(202, 62, 46, 40, 'rgba(159,195,224,0.06)');
  px(168, 20, 44, 34, 'rgba(244,207,122,0.04)');
  drawDoorway(2, 58, 16, 64);
}

function paintRoom500(f) {
  px(0, 0, W, 118, '#232a30');
  px(0, 0, W, 22, '#1d2328');
  px(0, 114, W, 4, '#1a2025');
  px(0, 118, W, 62, '#151a1e');
  for (let y = 126; y < 180; y += 10) px(0, y, W, 1, '#10141a');
  // 机柜 × 3
  [16, 58, 100].forEach((rx, ri) => {
    px(rx, 30, 36, 102, '#171c21');
    px(rx, 30, 36, 2, '#0f1316');
    px(rx, 130, 36, 2, '#0f1316');
    for (let ry = 0; ry < 9; ry++) {
      px(rx + 3, 36 + ry * 10, 30, 1, '#0f1316');
      for (let i = 0; i < 4; i++) {
        const t = (rx + ry * 3 + i * 5 + (f >> 2)) % 11;
        const c = t === 0 ? '#e05545' : (t < 6 ? '#79c48b' : '#20302a');
        px(rx + 6 + i * 7, 39 + ry * 10, 3, 2, c);
      }
    }
  });
  // 警示灯
  px(150, 27, 12, 6, '#3a1c1a');
  px(153, 24, 6, 3, (f % 8 < 2) ? '#ff6b5e' : '#7e2a24');
  if (f % 8 < 2) px(138, 18, 36, 18, 'rgba(224,85,69,0.13)');
  // 终端桌
  px(186, 96, 116, 40, '#2a3138');
  px(186, 96, 116, 4, '#343d46');
  // 大终端
  px(202, 46, 54, 46, '#3a424a');
  px(207, 51, 44, 34, '#08120b');
  for (let r = 0; r < 5; r++) {
    const w2 = 10 + ((r * 13 + (f >> 1) * 7) % 26);
    px(210, 55 + r * 6, w2, 1, '#4a8a5e');
  }
  if (f % 4 < 2) px(210, 85 - 4, 4, 2, '#79c48b');
  px(216, 92, 24, 4, '#20262c');
  // 磁带仓
  px(262, 86, 28, 10, '#20262c');
  px(266, 90, 20, 3, F('tapeIn') ? '#5a4632' : '#0b0e11');
  // 地上的线缆
  px(24, 166, 130, 2, '#0d1114');
  px(60, 160, 80, 2, '#0d1114');
  px(140, 150, 60, 2, '#0d1114');
  drawDoorway(2, 58, 16, 64);
}

function paintRoom404(f) {
  px(0, 0, W, 118, '#262b2b');
  px(0, 0, W, 22, '#1f2424');
  px(0, 114, W, 4, '#1c2020');
  px(0, 118, W, 62, '#17191a');
  for (let y = 126; y < 180; y += 10) px(0, y, W, 1, '#121415');
  // 墙上更浅的方形（曾经挂过东西）
  px(56, 42, 28, 22, '#2d3333');
  px(96, 50, 18, 14, '#2d3333');
  px(236, 46, 22, 16, '#2d3333');
  // 熄灭的吊灯
  px(161, 0, 1, 26, '#0d0f0f');
  px(158, 26, 7, 8, '#33332e');
  // 桌与亮着的旧电脑（房间里唯一的光）
  px(126, 100, 70, 8, '#3f3a33');
  px(130, 108, 6, 28, '#332f28');
  px(186, 108, 6, 28, '#332f28');
  px(118, 52, 92, 62, 'rgba(160,190,230,0.06)');
  px(130, 60, 66, 50, 'rgba(160,190,230,0.09)');
  px(140, 64, 42, 38, '#6f6a60');
  px(145, 69, 32, 27, '#cfe0f5');
  px(148, 74, 24, 1, '#4a5a72');
  px(148, 79, 18, 1, '#4a5a72');
  if (f % 4 < 2) px(148, 88, 5, 2, '#22314a');
  // 灰尘
  [[70,150],[210,144],[250,158],[100,166],[280,136],[46,138]].forEach(p => px(p[0], p[1], 1, 1, '#3a3f3f'));
  // 四角压暗
  px(0, 0, W, 14, 'rgba(0,0,0,0.4)');
  px(0, 0, 26, H, 'rgba(0,0,0,0.32)');
  px(W - 26, 0, 26, H, 'rgba(0,0,0,0.32)');
  drawDoorway(2, 58, 16, 64);
}

/* ================= 热点 ================= */
function setHS(list) {
  const c = $('#hotspots');
  c.innerHTML = '';
  list.forEach(h => {
    if (h.sign !== undefined) {
      const s = document.createElement('div');
      s.className = 'sign' + (h.cls ? ' ' + h.cls : '');
      s.style.left = (h.x / W * 100) + '%';
      s.style.top = (h.y / H * 100) + '%';
      s.textContent = h.sign;
      c.appendChild(s);
      return;
    }
    const d = document.createElement('div');
    d.className = 'hs';
    d.style.left = (h.x / W * 100) + '%';
    d.style.top = (h.y / H * 100) + '%';
    d.style.width = (h.w / W * 100) + '%';
    d.style.height = (h.h / H * 100) + '%';
    const l = document.createElement('span');
    l.className = 'lbl';
    l.textContent = h.label;
    d.appendChild(l);
    d.addEventListener('click', () => { AUDIO.sfx('click'); h.fn(); });
    c.appendChild(d);
  });
}

/* ================= 大厅交互 ================= */
function openRegister() {
  setF('readRegister');
  addClue('register');
  openPanel(
    '<h3>住 客 登 记 簿</h3>' +
    '<pre>房号    状态        最后访问\n' +
    '200    空房         ——\n' +
    '301    转寄中       2021-06-02\n' +
    '403    禁止进入     2020-11-19\n' +
    '500    维修中       2022-01-30\n' +
    '404    仍在住       ▓▓▓▓-▓▓-▓▓ 02:17</pre>\n' +
    '404 那一行的日期被水渍泡烂了，只剩时间还认得出来。\n' +
    '页边有一行铅笔小字：没退房，也没再回来。' + CLOSE_ROW
  );
}
function openNotice() {
  addClue('notice');
  openPanel(
    '<h3>员 工 须 知</h3>' +
    '· 前台无人时，请勿代收 404 房的信件。\n' +
    '· 403 房清扫需持员工卡。\n' +
    '· 员工卡遗失，至 301 转寄室投递口申领补办。\n' +
    '· 深夜请保持安静。有些房间在听。' + CLOSE_ROW
  );
}
let bellCount = 0;
function ringBell() {
  bellCount++;
  AUDIO.sfx('bell');
  say(bellCount === 1
    ? '叮——铃声在大厅里荡了一下，很快就没了。没有人来。'
    : '还是没有人。你有点习惯了。');
}

/* ================= 301：转寄谜题 ================= */
const SORT_MAP = { '/home': '/archive', '/me': '/guest', '/room404': '/not-found' };
const SORT_FLAG = { '/home': 'sorted_home', '/me': 'sorted_me' };
let sortSel = null;

function openPoster() {
  addClue('redirect');
  openPanel(
    '<h3>转 址 表（本月生效）</h3>' +
    '<pre>/home     →   /archive\n' +
    '/me       →   /guest\n' +
    '/room404  →   /not-found</pre>\n' +
    '最后一行是后来用红笔添上去的。\n' +
    '字迹和前两行，不是同一个人。' + CLOSE_ROW
  );
}
function openSort() {
  if (F('hasStaffCard')) {
    openPanel('转寄台安静下来了。\n该寄的都寄了。寄不出去的，也有了去处。' + CLOSE_ROW);
    return;
  }
  addClue('redirect');
  sortSel = null;
  const p = openPanel(
    '<h3>转 寄 台</h3>' +
    '<div class="sort-rules">转址表：/home → /archive　/me → /guest　<span style="color:#b04a42">/room404 → /not-found</span></div>' +
    '把每封滞留信，投进它的新地址。\n' +
    '<div class="sort-area">' +
    '<div class="sort-col" id="sort-letters"><h4>滞留信件</h4></div>' +
    '<div class="sort-col"><h4>投递口</h4>' +
    ['/archive', '/guest', '/login', '/trash', '/not-found']
      .map(s => '<button class="slot" data-s="' + s + '">▸ ' + s + '</button>').join('') +
    '</div></div>' +
    '<div class="sort-msg" id="sort-msg"></div>' + CLOSE_ROW
  );
  renderLetters(p);
  p.querySelectorAll('.slot').forEach(b => b.addEventListener('click', () => dropLetter(p, b.dataset.s)));
}
function renderLetters(p) {
  const box = p.querySelector('#sort-letters');
  box.querySelectorAll('.letter').forEach(n => n.remove());
  ['/home', '/me', '/room404'].forEach(addr => {
    const done = addr !== '/room404' && F(SORT_FLAG[addr]);
    const b = document.createElement('button');
    b.className = 'letter' + (done ? ' done' : '') + (sortSel === addr ? ' sel' : '');
    b.textContent = '✉ 寄往 ' + addr + (addr === '/room404' ? '（压在最底下）' : '');
    if (!done) b.addEventListener('click', () => {
      if (addr === '/room404' && !(F('sorted_home') && F('sorted_me'))) {
        msgSort(p, '它压在最底下。先把上面两封处理完。');
        return;
      }
      sortSel = addr;
      renderLetters(p);
    });
    box.appendChild(b);
  });
}
function msgSort(p, t) {
  const m = p.querySelector('#sort-msg');
  m.textContent = t;
}
function dropLetter(p, slot) {
  if (!sortSel) { msgSort(p, '先拿起一封信。'); return; }
  if (SORT_MAP[sortSel] !== slot) {
    msgSort(p, '槽口把信弹了回来。地址不对。');
    AUDIO.sfx('error');
    p.classList.add('shake');
    setTimeout(() => p.classList.remove('shake'), 380);
    return;
  }
  if (sortSel === '/room404') {
    const m = p.querySelector('#sort-msg');
    m.textContent = '机器卡了一下。';
    ovLocked = true;
    AUDIO.sfx('slot');
    p.querySelectorAll('.slot,.letter').forEach(b => b.disabled = true);
    setTimeout(() => { m.textContent = '退回：/not-found 不是一个地址。它是一个结果。'; AUDIO.sfx('error'); }, 1100);
    setTimeout(() => {
      m.textContent = '信被退了出来。边上还夹着一张卡——\n员工卡 STAFF-0001。看样子，卡在里面很多年了。';
      AUDIO.sfx('card');
      setF('hasStaffCard');
      addClue('staffCard');
    }, 2400);
    setTimeout(() => {
      ovLocked = false;
      closePanel();
      say('有些离开只是被改了地址。\n而他，没有留下新地址。');
    }, 4600);
    return;
  }
  setF(SORT_FLAG[sortSel]);
  sortSel = null;
  AUDIO.sfx('slot');
  msgSort(p, '信滑进槽口，很轻的一声。');
  renderLetters(p);
}

/* ================= 403：房间交互 ================= */
function openMail() {
  setF('readMail');
  openPanel(
    '<h3>草稿箱 · 1 封未发送</h3>' +
    '<pre>收件人：——\n主题：——</pre>\n' +
    '树：\n\n' +
    '新换的号码我抄在一张纸上，纸找不到了。\n' +
    '群里问了一圈，都说很久没你的消息。\n\n' +
    '我没有删除你。\n' +
    '我只是再也不知道，该从哪里打开你。\n\n' +
    '<span style="color:#8a867e">（保存于 2019-03-15 03:02 · 未发送）</span>' + CLOSE_ROW
  );
}
function openFrame() {
  const p = openPanel(
    '<h3>空 相 框</h3>' +
    '<div id="frame-body">相框是空的。照片被人抽走了，只留下一圈晒痕。</div>' +
    '<div class="close-row"><button id="frame-flip">翻到背面</button><button class="close">放回去</button></div>'
  );
  p.querySelector('#frame-flip').addEventListener('click', () => {
    p.querySelector('#frame-body').textContent =
      '背面有一行铅笔字，很轻，像是怕被人看见——\n\n2019-03-14';
    p.querySelector('#frame-flip').remove();
    setF('hasDate');
    addClue('date');
  });
}
function openDrawer() {
  if (F('drawerOpen')) {
    openPanel(
      '抽屉开着。里面只剩那张全黑的照片。\n背面写着：给树。哪天见面给他。' + CLOSE_ROW
    );
    return;
  }
  const hint = F('hasDate') ? '你想起相框背面的那个日期。' : '四位数字。你的手指悬在上面，想不起来。';
  const p = openPanel(
    '<h3>锁住的抽屉</h3>' +
    '一把四位数字密码锁。' + hint + '\n' +
    '<div style="margin-top:10px">密码：<input id="code-in" maxlength="4" inputmode="numeric" ' +
    'style="width:80px;font-family:Courier New,monospace;font-size:14px;letter-spacing:4px;padding:2px 8px"> ' +
    '<button id="code-go">开锁</button></div>' +
    '<div id="code-msg" class="sort-msg"></div>' + CLOSE_ROW
  );
  const tryCode = () => {
    const v = p.querySelector('#code-in').value.replace(/\D/g, '');
    if (v === '0314') {
      AUDIO.sfx('unlock');
      setF('drawerOpen');
      setF('hasTape');
      addClue('tape');
      addClue('nickname');
      p.innerHTML =
        '<h3>抽屉开了</h3>' +
        '锁芯很涩，但还是开了。里面有两样东西：\n\n' +
        '· 一盘备份磁带。标签手写：<b>2019-03-14 · 最后一次备份</b>\n' +
        '· 一张冲印失败的照片，整张全黑。\n　背面写着：<b>给树。哪天见面给他。</b>\n\n' +
        '磁带你拿走了。照片放回了原处。' + CLOSE_ROW;
      return;
    }
    const m = p.querySelector('#code-msg');
    m.textContent = '密码不对。抽屉纹丝不动。';
    AUDIO.sfx('error');
    p.classList.add('shake');
    setTimeout(() => p.classList.remove('shake'), 380);
  };
  p.querySelector('#code-go').addEventListener('click', tryCode);
  p.querySelector('#code-in').addEventListener('keydown', e => { if (e.key === 'Enter') tryCode(); });
  p.querySelector('#code-in').focus();
}

/* ================= 500：日志终端 ================= */
function logsHTML() {
  const tapeLabel = F('tapeIn') ? '2019-03-14 · 最后一次备份' : '空';
  const canSearch = F('tapeIn');
  return (
    '<div style="white-space:normal">memoryd · 恢复日志 · 共 12,847 条</div>' +
    '<div class="tbar" style="margin:8px 0">' +
    '<button class="tf on" data-m="all">全部</button>' +
    '<button class="tf" data-m="err">ERROR</button>' +
    '<button class="tf" data-m="warn">WARN</button>' +
    '<span style="margin-left:10px">磁带仓：<b id="tape-slot">' + tapeLabel + '</b></span>' +
    (!F('tapeIn') && F('hasTape') ? ' <button id="tape-btn">放入磁带</button>' : '') +
    '</div>' +
    '<div class="tbar">按日期检索：<input id="d-in" placeholder="YYYY-MM-DD"' + (canSearch ? '' : ' disabled') + '>' +
    '<button id="d-go"' + (canSearch ? '' : ' disabled') + '>检索</button></div>' +
    '<div class="tlog" id="tlog"></div>' +
    '<div class="tfoot" id="tfoot"></div>' +
    '<div class="close-row"><button class="close">离开</button></div>'
  );
}
function openLogs() {
  const p = openPanel(logsHTML(), 'term');
  wireLogs(p);
  renderLogMode(p, 'all');
}
function wireLogs(p) {
  p.querySelectorAll('.tf').forEach(b => b.addEventListener('click', () => {
    p.querySelectorAll('.tf').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    renderLogMode(p, b.dataset.m);
  }));
  const tb = p.querySelector('#tape-btn');
  if (tb) tb.addEventListener('click', () => {
    AUDIO.sfx('tape');
    setF('tapeIn');
    p.innerHTML = logsHTML();
    wireLogs(p);
    renderLogMode(p, 'all');
    p.querySelector('#tfoot').textContent = '磁带咔哒一声咬合。索引正在重建……可以按日期检索了。';
  });
  const go = p.querySelector('#d-go');
  const din = p.querySelector('#d-in');
  if (go && !go.disabled) {
    const doSearch = () => searchDate(p, din.value);
    go.addEventListener('click', doSearch);
    din.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
  }
}
function renderLogMode(p, m) {
  const el = p.querySelector('#tlog');
  const ft = p.querySelector('#tfoot');
  if (m === 'all') {
    el.textContent = LOG_NOISE.concat(LOG_NOISE.slice(0, 14)).join('\n');
    ft.textContent = F('tapeIn')
      ? '日志滚得太快。筛选一下，或者按磁带标签上的日期检索。'
      : '日志滚得太快。试试筛选。';
  } else if (m === 'err') {
    el.innerHTML = LOG_ERR.map(l => '<span class="err-t">' + l + '</span>').join('\n');
    ft.textContent = F('tapeIn') ? '' : '[!] 缓存索引损坏：按日期检索前，需要一份备份磁带。';
  } else {
    el.innerHTML = LOG_WARN.map(l => '<span class="warn-t">' + l + '</span>').join('\n');
    ft.textContent = '';
  }
  offerReboot(p);
  el.scrollTop = 0;
}
function offerReboot(p) {
  if (!F('hasName') || F('power')) return false;
  const ft = p.querySelector('#tfoot');
  ft.innerHTML = '<button id="reboot">重启缓存服务</button>';
  ft.querySelector('#reboot').addEventListener('click', () => reboot(p));
  return true;
}
function searchDate(p, v) {
  const d = (v || '').replace(/\D/g, '');
  const ok = ['20190314', '2019314', '190314', '0314', '314'].includes(d);
  const el = p.querySelector('#tlog');
  const ft = p.querySelector('#tfoot');
  if (!ok) {
    ft.textContent = '该日期没有可用缓存。再看看磁带标签。';
    AUDIO.sfx('error');
    p.classList.add('shake');
    setTimeout(() => p.classList.remove('shake'), 380);
    return;
  }
  AUDIO.sfx('tick');
  el.innerHTML = LOG_RESULT.map(l => '<span class="hl">' + l + '</span>').join('\n');
  el.scrollTop = 0;
  if (!F('hasName')) { setF('hasName'); addClue('name'); }
  if (!offerReboot(p)) ft.textContent = '缓存服务运行中。404 房供电正常。';
}
function reboot(p) {
  const ft = p.querySelector('#tfoot');
  ft.textContent = '服务重启中……';
  ovLocked = true;
  AUDIO.sfx('reboot');
  setTimeout(() => { ft.textContent = '服务重启中…… 完成。\n已恢复 404 房供电。'; }, 1300);
  setTimeout(() => {
    ovLocked = false;
    setF('power');
    addClue('power');
    closePanel();
    say('机柜的风扇声变了个调。\n走廊尽头，好像有一盏灯亮了。');
  }, 2800);
}

/* ================= 404：最终终端 ================= */
let failIdx = 0;
function openFinal() {
  if (F('restored')) { go('ending'); return; }
  const p = openPanel(finalInputHTML(), 'blue');
  wireFinal(p);
}
function finalInputHTML() {
  return (
    '<div class="nf-h">Not Found</div>\n' +
    'The person you are looking for\ndoes not exist here.\n\n' +
    '<div style="margin-top:6px">&gt; 请求对象：<input id="q-in"> <button id="q-go">发送</button></div>' +
    '<div id="q-msg" style="min-height:40px;margin-top:10px;color:#9fb0e8"></div>' +
    '<div class="close-row" style="text-align:center"><button class="close">离开</button></div>'
  );
}
function wireFinal(p) {
  const din = p.querySelector('#q-in');
  const doQ = () => evalQuery(p, din.value);
  p.querySelector('#q-go').addEventListener('click', doQ);
  din.addEventListener('keydown', e => { if (e.key === 'Enter') doQ(); });
  din.focus();
}
function qmsg(p, t) {
  p.querySelector('#q-msg').textContent = t;
  AUDIO.sfx('error');
  p.classList.add('shake');
  setTimeout(() => p.classList.remove('shake'), 380);
}
function evalQuery(p, v) {
  const t = (v || '').trim().toLowerCase().replace(/\s+/g, '');
  if (!t) { qmsg(p, '请求为空。'); return; }
  if (t === '陈树' || t === 'chenshu') { foundVersion(p); return; }
  if (t === '树' || t === 'shu') {
    qmsg(p, '称呼太短。/cache 里有 3,072 个「树」。\n你要找的那一个，需要全名。');
    return;
  }
  const d = t.replace(/\D/g, '');
  if (d && ['20190314', '2019314', '190314', '0314', '314', '0217', '217'].includes(d)) {
    qmsg(p, '那是一个时间，不是一个人。');
    return;
  }
  qmsg(p, FAIL_LINES[failIdx++ % FAIL_LINES.length]);
}
function foundVersion(p) {
  ovLocked = true;
  p.innerHTML = '<div class="nf-h">Not Found</div>\n<div id="q-seq" style="text-align:left;display:inline-block"></div>';
  const seq = p.querySelector('#q-seq');
  const lines = ['> chenshu', '检索 /present …… 0 results', '检索 /cache ……', '', 'Found 1 cached version.', 'last modified: 2019-03-14 02:17'];
  lines.forEach((l, i) => {
    setTimeout(() => { seq.textContent += l + '\n'; if (l) AUDIO.sfx('tick'); }, 500 + i * 620);
  });
  setTimeout(() => {
    ovLocked = false;
    const row = document.createElement('div');
    row.style.cssText = 'text-align:center;margin-top:14px';
    row.innerHTML = 'Restore?　<button id="r-yes">恢复</button>　<button id="r-no">取消</button>';
    p.appendChild(row);
    row.querySelector('#r-yes').addEventListener('click', restoreSeq);
    row.querySelector('#r-no').addEventListener('click', () => {
      closePanel();
      say('已取消。屏幕安静下来，像什么都没发生。\n但它还在等。');
    });
  }, 500 + lines.length * 620 + 300);
}
function restoreSeq() {
  const p = openPanel('<div id="rs-body" style="min-height:200px"></div>', 'black');
  ovLocked = true;
  const body = p.querySelector('#rs-body');
  RESTORE_LINES.forEach((l, i) => {
    setTimeout(() => { body.textContent += l + '\n'; if (l) AUDIO.sfx('tick'); }, 400 + i * 480);
  });
  const t0 = 400 + RESTORE_LINES.length * 480 + 900;
  setTimeout(() => {
    AUDIO.hush();
    body.innerHTML = '<div class="quote" id="rs-quote"></div>';
    const q = p.querySelector('#rs-quote');
    q.textContent = '他没有消失。';
    setTimeout(() => { q.textContent = '他没有消失。\n只是这个世界，再也没有链接指向他。'; }, 1600);
  }, t0);
  setTimeout(() => {
    ovLocked = false;
    setF('restored');
    closePanel(true);
    glitchTo('ending');
  }, t0 + 4800);
}

/* ================= 场景表 ================= */
const HOME_URL = 'http://members.echo-city.net/~chenshu/home.html';
const SCN = {
  lobby: {
    addr: 'http://404.hotel/lobby',
    title: '404 HOTEL — 大厅',
    first: '你不是访客。你是一次迟到的请求。\n大厅的灯还亮着。前台没有人。',
    again: '大厅还是老样子。灯亮着，人不在。',
    paint: paintLobby,
    hs: () => [
      { x: 114, y: 81, w: 27, h: 14, label: '登记簿', fn: openRegister },
      { x: 174, y: 77, w: 16, h: 15, label: '服务铃', fn: ringBell },
      { x: 116, y: 34, w: 60, h: 42, label: '钥匙板', fn: () => say('五枚挂钩。200、301、403、500 的钥匙都在。\n404 的挂钩是空的。要么钥匙在人手里，要么——一直插在门上。') },
      { x: 204, y: 36, w: 28, h: 34, label: '员工须知', fn: openNotice },
      { x: 84, y: 36, w: 20, h: 22, label: '挂钟', fn: () => say('停在 02:17。不是坏了。是没有再走的必要。') },
      { x: 26, y: 90, w: 24, h: 40, label: '绿植', fn: () => say('一盆塑料植物。不会枯，也不会长。跟这家旅馆一样。') },
      { x: 258, y: 58, w: 44, h: 78, label: '去走廊', fn: () => { setF('visitedCorridor'); go('corridor'); } },
      { sign: '走 廊', x: 264, y: 46 }
    ]
  },
  corridor: {
    addr: 'http://404.hotel/corridor',
    title: '404 HOTEL — 走廊',
    first: '走廊比大厅长。灯一盏隔一盏地亮着，像信号不好。',
    again: '走廊安静得能听见灯丝的声音。',
    paint: paintCorridor,
    hs: () => {
      const arr = [
        { x: 36, y: 60, w: 36, h: 62, label: '301 房', fn: () => go('room301') },
        {
          x: 106, y: 60, w: 36, h: 62, label: '403 房', fn: () => {
            if (!F('hasStaffCard')) {
              say('403 Forbidden。这扇门开着一条缝，但你没有权限进去。\n门边的读卡器，在等一张卡。');
            } else if (!F('r403entered')) {
              setF('r403entered');
              AUDIO.sfx('card');
              say('读卡器绿了一下。\n它好像等这张卡，等了很多年。');
              pendingGo = setTimeout(() => go('room403'), 1400);
            } else go('room403');
          }
        },
        { x: 176, y: 60, w: 36, h: 62, label: '500 房', fn: () => go('room500') },
        {
          x: 268, y: 60, w: 36, h: 62, label: '404 房', fn: () => {
            if (!F('power')) say('门牌不亮，把手是凉的，拧不动。');
            else go('room404');
          }
        },
        { x: 0, y: 56, w: 22, h: 80, label: '回大厅', fn: () => go('lobby') },
        { sign: '3 0 1', x: 42, y: 44, cls: 'warm' },
        { sign: '4 0 3', x: 112, y: 44, cls: 'red' },
        { sign: '5 0 0', x: 182, y: 44, cls: 'warm' },
        { sign: '4 0 4', x: 274, y: 44, cls: F('power') ? 'warm' : 'dim' },
        { sign: '◂ 大厅', x: 2, y: 140 }
      ];
      return arr;
    }
  },
  room301: {
    addr: 'http://404.hotel/room/301',
    title: '404 HOTEL — 301 转寄室',
    first: '301 Moved Permanently。\n满屋子都是没寄出去的信。',
    again: '信格墙沉默地立着。大多数格子是空的。',
    paint: paintRoom301,
    hs: () => [
      { x: 22, y: 26, w: 152, h: 80, label: '信格墙', fn: () => say('每个格子背后，都是一个搬走的人。\n大多数格子，空了很多年。') },
      { x: 194, y: 30, w: 36, h: 46, label: '转址表', fn: openPoster },
      { x: 54, y: 94, w: 112, h: 42, label: '滞留信件', fn: openSort },
      { x: 186, y: 90, w: 114, h: 46, label: '转寄台', fn: openSort },
      { x: 0, y: 54, w: 20, h: 72, label: '回走廊', fn: () => go('corridor') },
      { sign: '转 寄 室', x: 68, y: 12 }
    ]
  },
  room403: {
    addr: 'http://404.hotel/room/403',
    title: '404 HOTEL — 403 房',
    first: '房间保持着有人住的样子。\n灰尘替他住了下来。',
    again: '房间没有变。它好像不打算变了。',
    paint: paintRoom403,
    hs: () => [
      { x: 32, y: 28, w: 48, h: 52, label: '窗', fn: () => say('窗外没有街。只有一片没加载出来的夜。') },
      { x: 14, y: 96, w: 78, h: 44, label: '床', fn: () => say('床铺得很平。像随时有人要回来，\n又像从来没有人睡过。') },
      { x: 202, y: 62, w: 46, h: 40, label: '旧电脑', fn: openMail },
      { x: 146, y: 40, w: 18, h: 22, label: '空相框', fn: openFrame },
      { x: 250, y: 104, w: 40, h: 34, label: '锁住的抽屉', fn: openDrawer },
      { x: 0, y: 54, w: 20, h: 72, label: '回走廊', fn: () => go('corridor') }
    ]
  },
  room500: {
    addr: 'http://404.hotel/room/500',
    title: '404 HOTEL — 500 机房',
    first: '500 Internal Server Error。\n机柜的风扇声，像这家旅馆的心跳。',
    again: '机器还在响。它们不在乎几点。',
    paint: paintRoom500,
    hs: () => [
      { x: 16, y: 30, w: 120, h: 102, label: '机柜', fn: () => say('指示灯明明灭灭。\n缓存没有感情。缓存只是没有忘。') },
      { x: 146, y: 20, w: 20, h: 16, label: '警示灯', fn: () => say('红灯从很多年前就开始闪。\n没有人来处理过。') },
      { x: 186, y: 44, w: 116, h: 92, label: '恢复终端', fn: openLogs },
      { x: 0, y: 54, w: 20, h: 72, label: '回走廊', fn: () => go('corridor') },
      { sign: '机 房', x: 226, y: 24 }
    ]
  },
  room404: {
    addr: 'http://404.hotel/room/404',
    title: '404 HOTEL — 404 房',
    first: '房间几乎是空的。\n只有桌上的屏幕亮着，像一直在等一次输入。',
    again: '屏幕还亮着。它等了很久，不差这一会儿。',
    paint: paintRoom404,
    hs: () => [
      { x: 136, y: 60, w: 50, h: 50, label: '亮着的电脑', fn: openFinal },
      { x: 52, y: 40, w: 66, h: 26, label: '墙上的浅痕', fn: () => say('墙上有几块颜色更浅的方形。\n曾经挂过什么，后来被取走了。') },
      { x: 220, y: 90, w: 76, h: 56, label: '空荡的房间', fn: () => say('没有行李，没有垃圾，没有住过的痕迹。\n可是登记簿说：仍在住。') },
      { x: 0, y: 54, w: 20, h: 72, label: '回走廊', fn: () => go('corridor') }
    ]
  }
};

/* ================= 开场：404 页面 ================= */
function renderBoot() {
  $('#addressbar').textContent = HOME_URL;
  $('#title-text').textContent = '404 Not Found — Navigator 3.04';
  const p = $('#page');
  p.innerHTML =
    '<div class="oldpage" id="oldpage">' +
    '<h1>404 Not Found</h1><hr>' +
    '<p>The requested page was not found on this server.</p>' +
    '<p class="zh">请求失败。没有人响应。</p>' +
    '<p class="btns">' +
    '<button id="b-reload">重新载入</button>' +
    '<button id="b-back">后退</button>' +
    '<button id="b-src">查看源代码</button></p>' +
    '<p class="bootmsg" id="boot-msg"></p>' +
    '<p class="fine">members.echo-city.net &middot; Apache/1.3.9 &middot; last modified: 2019-03-14 02:17</p>' +
    '</div>';
  const msg = $('#boot-msg');
  const RELOAD_MSGS = [
    '重新请求……失败。还是没有人响应。',
    '又失败了。这个页面已经死了很久。',
    '现在是凌晨 02:17。你在刷新一个七年前就停止响应的页面。',
    '按钮不会有反应的。也许该看看，这个页面是怎么写出来的。'
  ];
  $('#b-reload').addEventListener('click', () => {
    AUDIO.sfx('click');
    const n = (S.flags.reloadCount || 0) + 1;
    setF('reloadCount', n);
    const op = $('#oldpage');
    op.classList.remove('flick');
    void op.offsetWidth;
    op.classList.add('flick');
    msg.textContent = RELOAD_MSGS[Math.min(n, RELOAD_MSGS.length) - 1];
  });
  $('#b-back').addEventListener('click', () => {
    AUDIO.sfx('click');
    msg.textContent = '没有上一页。这个链接，是你从一个很久没整理的收藏夹里点开的。';
  });
  $('#b-src').addEventListener('click', openSource);
}
function openSource() {
  setF('viewedSource');
  const p = openPanel(
    '<pre>' +
    '<span class="cm">&lt;!-- home.html &middot; last modified 2019-03-14 02:17 --&gt;</span>\n' +
    '&lt;html&gt;\n' +
    '&lt;head&gt;&lt;title&gt;树的房间&lt;/title&gt;&lt;/head&gt;\n' +
    '&lt;body&gt;\n' +
    '  &lt;p&gt;404 Not Found&lt;/p&gt;\n' +
    '  &lt;p&gt;The requested page was not found on this server.&lt;/p&gt;\n\n' +
    '  <span class="cm">&lt;!-- 页面没了。人总得有地方待着。 --&gt;</span>\n' +
    '  <span class="cm">&lt;!-- 临时寄存：<a id="hidden-door">/hotel/lobby</a> --&gt;</span>\n' +
    '&lt;/body&gt;\n' +
    '&lt;/html&gt;</pre>' +
    '<div class="close-row"><button class="close">关闭</button></div>', 'src'
  );
  hud();
  p.querySelector('#hidden-door').addEventListener('click', () => {
    setF('enteredHotel');
    addClue('entrance');
    closePanel(true);
    glitchTo('lobby');
  });
}

/* ================= 结局页 ================= */
function drawAvatar(cv) {
  const c2 = cv.getContext('2d');
  const pal = { b: '#0e1524', h: '#2b2622', f: '#d8b598', e: '#1c1c1c', s: '#4a6a5a' };
  const rows = [
    'bbbbbbbbbbbbbbbb',
    'bbbbhhhhhhhbbbbb',
    'bbbhhhhhhhhhbbbb',
    'bbbhhhhhhhhhbbbb',
    'bbbhfffffffhbbbb',
    'bbbhfffffffhbbbb',
    'bbbhfeffefhhbbbb',
    'bbbhfffffffhbbbb',
    'bbbbfffffffbbbbb',
    'bbbbbfffffbbbbbb',
    'bbbbbbfffbbbbbbb',
    'bbbbsssssssbbbbb',
    'bbbsssssssssbbbb',
    'bbsssssssssssbbb',
    'bbsssssssssssbbb',
    'bbsssssssssssbbb'
  ];
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    c2.fillStyle = pal[ch];
    c2.fillRect(x, y, 1, 1);
  }));
}
function renderEnding() {
  $('#addressbar').textContent = HOME_URL.replace('home.html', 'index.html');
  $('#title-text').textContent = '200 OK — Navigator 3.04';
  const p = $('#page');
  p.innerHTML =
    '<div class="oldpage">' +
    '<h1>200 OK</h1><hr>' +
    '<p>One person restored from cache.</p>' +
    '<div class="homecard">' +
    '<canvas id="avatar" width="16" height="16"></canvas>' +
    '<div><div class="hc-title">树的房间</div>' +
    '<div class="hc-sub">最后更新：刚刚</div>' +
    '<a id="enter-home">进入主页</a></div></div>' +
    '<p class="counter">访客计数器：000413</p><hr>' +
    '<p class="fine">（你的收藏夹里，还有 23 个很久没打开的链接。）</p>' +
    '<p class="btns"><button id="b-restart">重新开始</button></p>' +
    '</div>';
  drawAvatar($('#avatar'));
  $('#enter-home').addEventListener('click', finalBeat);
  $('#b-restart').addEventListener('click', confirmReset);
}
function finalBeat() {
  const p = openPanel('<div class="quote" id="fb" style="min-height:120px;padding-top:30px">连接中……</div>', 'black');
  ovLocked = true;
  AUDIO.sfx('dial');
  setTimeout(() => { p.querySelector('#fb').textContent = '这一次，有人响应了。'; }, 1800);
  setTimeout(() => {
    ovLocked = false;
    p.querySelector('#fb').innerHTML =
      '这一次，有人响应了。\n\n' +
      '<span style="font-size:13px;color:#8a867e">《404 旅馆：最后一次请求》\n一次迟到的请求，终于被响应。</span>';
    const row = document.createElement('div');
    row.className = 'close-row';
    row.style.textAlign = 'center';
    row.innerHTML = '<button id="fb-restart">重新开始</button>　<button class="close">回到 200 OK</button>';
    p.appendChild(row);
    row.querySelector('#fb-restart').addEventListener('click', confirmReset);
  }, 4200);
}

/* ================= 重置 / 线索 / 帮助 ================= */
function confirmReset() {
  const p = openPanel(
    '<h3>重置进度</h3>' +
    '把一切恢复到你还没点开这个链接之前？\n进度和线索会全部清除。' +
    '<div class="close-row"><button id="rst-yes">重置</button><button class="close">取消</button></div>'
  );
  p.querySelector('#rst-yes').addEventListener('click', () => {
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  });
}
function openClues() {
  const items = S.clues.map(id =>
    '<div style="margin-bottom:10px"><b>· ' + CLUES[id].t + '</b>\n<span style="color:#555">' + CLUES[id].d + '</span></div>'
  ).join('');
  openPanel(
    '<h3>已发现的线索</h3>' +
    (items || '还没有线索。\n这个页面坏了，但坏得有点可疑。') + CLOSE_ROW
  );
}
function openHelp() {
  openPanel(
    '<h3>怎么玩</h3>' +
    '· 点画面里可以指的东西。鼠标移上去会显示名字。\n' +
    '· 底部状态栏一直显示当前目标。\n' +
    '· 找到的线索都记在「线索」里，随时可以翻。\n' +
    '· 谜题的答案都在场景里，不需要攻略。\n' +
    '· 进度自动保存在本机。\n' +
    '· 声音可以在工具栏开关。没有声音也能通关，但建议戴耳机。' + CLOSE_ROW
  );
}

/* ================= 渲染与路由 ================= */
function showPage() {
  $('#page').style.display = 'block';
  $('#stage-wrap').style.display = 'none';
  hideSay();
}
function showStage() {
  $('#page').style.display = 'none';
  $('#stage-wrap').style.display = 'block';
}
function render() {
  hud();
  if (F('restored') && S.scene !== 'ending') { S.scene = 'ending'; save(); }
  const sc = S.scene;
  AUDIO.scene(sc);
  if (sc === 'boot') { showPage(); renderBoot(); return; }
  if (sc === 'ending') { showPage(); renderEnding(); return; }
  const m = SCN[sc];
  if (!m) { S.scene = 'boot'; save(); render(); return; }
  showStage();
  $('#addressbar').textContent = m.addr;
  $('#title-text').textContent = m.title;
  m.paint(frame);
  setHS(m.hs());
  const fk = 'seen_' + sc;
  say(F(fk) ? m.again : m.first);
  if (!F(fk)) setF(fk);
}
let pendingGo = null;
function go(sc) {
  clearTimeout(pendingGo);
  S.scene = sc;
  save();
  closePanel(true);
  render();
}
function glitchTo(sc) {
  const vp = $('#viewport');
  AUDIO.sfx('glitch');
  vp.classList.add('glitch');
  setTimeout(() => {
    vp.classList.remove('glitch');
    go(sc);
  }, 560);
}

/* ================= 窗框按钮 ================= */
$('#btn-clues').addEventListener('click', () => { if (!ovLocked) openClues(); });
$('#btn-help').addEventListener('click', () => { if (!ovLocked) openHelp(); });
$('#btn-reset').addEventListener('click', () => { if (!ovLocked) confirmReset(); });
const soundLabel = () => { $('#btn-sound').textContent = '声音：' + (AUDIO.isMuted() ? '关' : '开'); };
$('#btn-sound').addEventListener('click', () => {
  AUDIO.toggle();
  soundLabel();
  toast(AUDIO.isMuted() ? '声音已关闭。' : '环境音已开启。');
});
soundLabel();
/* 浏览器要求首次用户手势后才能出声；boot 幂等，多触发无害 */
['pointerdown', 'keydown'].forEach(ev =>
  document.addEventListener(ev, () => AUDIO.boot(), { once: true, capture: true }));
$('#wb-close').addEventListener('click', () =>
  toast(F('restored') ? '现在可以关了。晚安。' : '先别关。快了。'));
$('#wb-min').addEventListener('click', () => toast('窗口不想被最小化。'));
$('#wb-max').addEventListener('click', () => toast('已经是全部了。'));

/* ================= 主循环 ================= */
setInterval(() => {
  frame++;
  const m = SCN[S.scene];
  if (m && $('#stage-wrap').style.display !== 'none') m.paint(frame);
}, 260);

render();
})();
