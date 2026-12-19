const BLOCK_TYPES = [
  { name: '🟩', color: '#4caf50', hp: 1, mult: 0.1 },
  { name: '🟫', color: '#795548', hp: 1, mult: 0.15 },
  { name: '🪨', color: '#9e9e9e', hp: 2, mult: 0.3 },
  { name: '🟥', color: '#e53935', hp: 2, mult: 0.6 },
  { name: '🟨', color: '#fdd835', hp: 3, mult: 1.2 },
  { name: '💎', color: '#00e5ff', hp: 4, mult: 2.5 }
];

const PICKS = [
  { icon: '🪵⛏️', power: 1, weight: 35 },
  { icon: '🪨⛏️', power: 2, weight: 25 },
  { icon: '⚔️⛏️', power: 3, weight: 15 },
  { icon: '💎⛏️', power: 5, weight: 7 },
  { icon: '🧨', power: 6, weight: 5 },
  { icon: '⬛', power: 0, weight: 35 }
];

let slotSpinning = false;
let shaft = [];

function initShaft() {
  const shaftEl = document.getElementById('mineShaft');
  if (!shaftEl) return;
  shaftEl.innerHTML = '';
  shaft = [];
  for (let col = 0; col < 5; col++) {
    const colArr = [];
    const colDiv = document.createElement('div');
    colDiv.className = 'ms-col';
    BLOCK_TYPES.forEach((b) => {
      const cell = document.createElement('div');
      cell.className = 'ms-block';
      cell.style.background = b.color;
      cell.textContent = b.name;
      colDiv.appendChild(cell);
      colArr.push({ ...b, curHp: b.hp, el: cell, broken: false });
    });
    const chest = document.createElement('div');
    chest.className = 'ms-block ms-chest';
    chest.textContent = '🧰';
    colDiv.appendChild(chest);
    colArr.push({ name: '🧰', curHp: 1, el: chest, broken: false, isChest: true });
    shaftEl.appendChild(colDiv);
    shaft.push(colArr);
  }
}

function getRandomPick() {
  const total = PICKS.reduce((s, p) => s + p.weight, 0);
  let r = Math.random() * total;
  for (const p of PICKS) {
    if (r < p.weight) return p;
    r -= p.weight;
  }
  return PICKS[5];
}

async function spinMineSlot() {
  if (slotSpinning) return;
  const bet = parseFloat(document.getElementById('slotBet').value);
  const status = document.getElementById('slotStatus');
  if (isNaN(bet) || bet <= 0 || bet > balance) { status.textContent = 'Недостаточно монет!'; return; }

  updateBalance(balance - bet);
  slotSpinning = true;
  document.getElementById('slotBtn').disabled = true;
  initShaft();
  status.textContent = 'Кирки падают в шахту...';

  const reelsEl = document.getElementById('slotReels');
  reelsEl.innerHTML = '';
  const colPowers = new Array(5).fill(0);

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 5; c++) {
      const pick = getRandomPick();
      colPowers[c] += pick.power;
      const cell = document.createElement('div');
      cell.className = 'ms-reel-cell';
      cell.textContent = pick.icon;
      reelsEl.appendChild(cell);
    }
  }

  let totalWin = 0;
  for (let c = 0; c < 5; c++) {
    let dmg = colPowers[c];
    for (let row = 0; row < shaft[c].length && dmg > 0; row++) {
      const block = shaft[c][row];
      await new Promise(res => setTimeout(res, 90));
      const hit = Math.min(dmg, block.curHp);
      block.curHp -= hit;
      dmg -= hit;
      if (block.curHp <= 0) {
        block.broken = true;
        block.el.style.opacity = '0.15';
        if (block.isChest) {
          const chestMult = [10, 15, 25, 50][Math.floor(Math.random() * 4)];
          totalWin += bet * chestMult;
          block.el.textContent = `x${chestMult}`;
          block.el.style.opacity = '1';
        } else {
          totalWin += bet * block.mult;
        }
      }
    }
  }

  if (totalWin > 0) {
    updateBalance(balance + totalWin);
    status.textContent = `Добыто: +${totalWin.toFixed(2)} 🪙!`;
  } else {
    status.textContent = 'Пустая порода, попробуй ещё раз!';
  }
  slotSpinning = false;
  document.getElementById('slotBtn').disabled = false;
}

initShaft();
