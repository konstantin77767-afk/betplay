let balance = parseFloat(localStorage.getItem('sim_balance')) || 1000;
const balanceEl = document.getElementById('balance');

function updateBalance(val) {
  balance = Math.max(0, val);
  balanceEl.textContent = balance.toFixed(2);
  localStorage.setItem('sim_balance', balance);
}

function addFreeCoins() {
  if (minesPlaying || (typeof crashPlaying !== 'undefined' && crashPlaying)) return;
  updateBalance(balance + 1000);
}

function modBet(id, k) {
  const el = document.getElementById(id);
  let v = Math.max(1, Math.floor((parseFloat(el.value) || 10) * k));
  if (v > balance && balance >= 1) v = Math.floor(balance);
  el.value = v;
}

function switchTab(id, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.game-section').forEach(s => s.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(id).classList.add('active');
}

let minesPlaying = false, mineSet = new Set(), gemsFound = 0, mBet = 0, mTotal = 3;
const gridEl = document.getElementById('grid');
const minesSelect = document.getElementById('minesCount');
for (let i = 1; i <= 24; i++) {
  const opt = document.createElement('option');
  opt.value = i; opt.textContent = `${i} мин`;
  if (i === 3) opt.selected = true;
  minesSelect.appendChild(opt);
}

function getMinesMult(found, mines) {
  let m = 0.97;
  for (let i = 0; i < found; i++) m *= (25 - i) / (25 - mines - i);
  return m;
}

function buildMinesGrid() {
  gridEl.innerHTML = '';
  for (let i = 0; i < 25; i++) {
    const b = document.createElement('button');
    b.className = 'cell';
    b.onclick = () => clickMineCell(i, b);
    gridEl.appendChild(b);
  }
}

function handleMinesAction() {
  const status = document.getElementById('minesStatus');
  const btn = document.getElementById('minesBtn');
  if (!minesPlaying) {
    mBet = parseFloat(document.getElementById('minesBet').value);
    mTotal = parseInt(minesSelect.value);
    if (isNaN(mBet) || mBet <= 0 || mBet > balance) { status.textContent = 'Недостаточно монет!'; return; }
    updateBalance(balance - mBet);
    mineSet.clear();
    while (mineSet.size < mTotal) mineSet.add(Math.floor(Math.random() * 25));
    gemsFound = 0; minesPlaying = true;
    buildMinesGrid();
    status.textContent = 'Открывай клетки...';
    btn.textContent = 'Забрать (0.00)'; btn.classList.add('btn-cashout'); btn.disabled = true;
  } else {
    const win = mBet * getMinesMult(gemsFound, mTotal);
    updateBalance(balance + win);
    finishMines(`Забрано: +${win.toFixed(2)} 🪙`);
  }
}

function clickMineCell(idx, btn) {
  if (!minesPlaying || btn.disabled) return;
  const status = document.getElementById('minesStatus');
  const actBtn = document.getElementById('minesBtn');
  if (mineSet.has(idx)) {
    btn.classList.add('bomb'); btn.textContent = '💣';
    finishMines('Взрыв! Попалась мина.');
  } else {
    btn.classList.add('gem'); btn.textContent = '💎'; btn.disabled = true;
    gemsFound++;
    const mult = getMinesMult(gemsFound, mTotal);
    status.textContent = `Множитель: x${mult.toFixed(2)}`;
    actBtn.textContent = `Забрать ${(mBet * mult).toFixed(2)} 🪙`; actBtn.disabled = false;
    if (gemsFound === 25 - mTotal) handleMinesAction();
  }
}

function finishMines(msg) {
  minesPlaying = false;
  document.getElementById('minesStatus').textContent = msg;
  document.querySelectorAll('.cell').forEach((c, i) => {
    c.disabled = true;
    if (mineSet.has(i) && !c.textContent) { c.textContent = '💣'; c.style.opacity = '0.45'; }
  });
  const btn = document.getElementById('minesBtn');
  btn.textContent = 'Играть'; btn.classList.remove('btn-cashout'); btn.disabled = false;
}

updateBalance(balance);
buildMinesGrid();
