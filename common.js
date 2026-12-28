// 三个 demo 共用:小米 Logo 目标图(24x24)和小工具
const N = 24, S = 20;
const COLORS = ['#eeeeee', '#ff6900', '#ffffff', '#1e88e5', '#43a047', '#000000']; // 0=空白
const ORANGE = 1, WHITE = 2;

const target = Array.from({length: N}, () => Array(N).fill(null));
(function () {
  const R = 5;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const cx = Math.min(Math.max(x, R), N - 1 - R), cy = Math.min(Math.max(y, R), N - 1 - R);
    if ((x - cx) ** 2 + (y - cy) ** 2 <= R * R) target[y][x] = ORANGE;
  }
  const w = (x1, x2, y1, y2) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) target[y][x] = WHITE; };
  w(5, 8, 8, 8); w(10, 13, 8, 8); w(4, 15, 9, 9);
  w(4, 5, 10, 17); w(9, 10, 10, 17); w(14, 15, 10, 17);
  w(18, 19, 5, 6); w(18, 19, 9, 17);
})();
const cells = [];
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (target[y][x]) cells.push([x, y]);

const grid = Array.from({length: N}, () => Array(N).fill(0));
let coins = 5, color = ORANGE;
const say = t => document.getElementById('log').textContent = t;
const setCoins = n => { coins = n; document.getElementById('coins').textContent = n; };
const pick = a => a[Math.floor(Math.random() * a.length)];

function makePalette(el, colors, onPick) {
  colors.forEach((c, i) => {
    if (!i) return;
    const s = document.createElement('span');
    s.style.background = c; if (i === color) s.className = 'on';
    s.onclick = () => { onPick(i); [...el.children].forEach(e => e.className = ''); s.className = 'on'; };
    el.appendChild(s);
  });
}

// 画一格:已涂 > 提示 > 空白
function drawCell(ctx, x, y, hint, size) {
  size = size || S;
  const v = grid[y][x], t = target[y][x];
  if (v) { ctx.fillStyle = COLORS[v]; ctx.fillRect(x*size, y*size, size, size); }
  else {
    ctx.fillStyle = '#f3f3f3'; ctx.fillRect(x*size, y*size, size, size);
    if (hint && t === ORANGE) { ctx.fillStyle = 'rgba(255,105,0,.28)'; ctx.fillRect(x*size, y*size, size, size); }
    if (hint && t === WHITE) {
      ctx.fillStyle = '#fff'; ctx.fillRect(x*size, y*size, size, size);
      ctx.fillStyle = 'rgba(255,105,0,.6)';
      ctx.beginPath(); ctx.arc(x*size + size/2, y*size + size/2, 3, 0, 7); ctx.fill();
    }
  }
  if (v && t && v !== t && hint) {
    ctx.strokeStyle = 'red'; ctx.beginPath();
    ctx.moveTo(x*size+4, y*size+4); ctx.lineTo(x*size+size-4, y*size+size-4); ctx.stroke();
  }
}
function drawGridLines(ctx) {
  ctx.strokeStyle = 'rgba(0,0,0,.06)';
  for (let i = 0; i <= N; i++) {
    ctx.beginPath(); ctx.moveTo(i*S, 0); ctx.lineTo(i*S, N*S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i*S); ctx.lineTo(N*S, i*S); ctx.stroke();
  }
}
function cellAt(cv, e) {
  const r = cv.getBoundingClientRect();
  return [Math.floor((e.clientX - r.left) / r.width * N), Math.floor((e.clientY - r.top) / r.height * N)];
}
// 机器人涂一格:大多涂对,少数涂错;pool 是允许涂的格子
function botPaint(pool, noise) {
  const todo = pool.filter(([x, y]) => grid[y][x] !== target[y][x]);
  if (!todo.length) return false;
  const wrong = todo.filter(([x, y]) => grid[y][x]);
  if (noise && Math.random() < noise) { const [x, y] = pick(pool); grid[y][x] = 3 + Math.floor(Math.random() * 3); return true; }
  const [x, y] = pick(wrong.length && Math.random() < 0.3 ? wrong : todo);
  grid[y][x] = target[y][x];
  return true;
}
