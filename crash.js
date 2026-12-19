let crashPlaying = false, crashAnim = null, currentMult = 1.0, crashPoint = 1.0, cBet = 0, startTime = 0;

function drawGraph(progress, crashed) {
  const canvas = document.getElementById('crashCanvas');
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const endX = Math.min(w - 35, 25 + progress * (w - 60));
  const endY = Math.max(30, h - 25 - Math.pow(progress, 1.35) * (h - 55));

  ctx.beginPath();
  ctx.moveTo(20, h - 20);
  ctx.quadraticCurveTo(endX * 0.55, h - 20, endX, endY);
  ctx.lineWidth = 4;
  ctx.strokeStyle = crashed ? '#ff4d4d' : '#00e701';
  ctx.stroke();

  ctx.font = '26px sans-serif';
  ctx.fillText(crashed ? '💥' : '🚀', endX - 12, endY + 8);
}

function handleCrashAction() {
  const status = document.getElementById('crashStatus');
  const btn = document.getElementById('crashBtn');
  const multEl = document.getElementById('crashMult');
  const subEl = document.getElementById('crashSub');

  if (!crashPlaying) {
    cBet = parseFloat(document.getElementById('crashBet').value);
    const autoVal = parseFloat(document.getElementById('autoCashout').value);
    if (isNaN(cBet) || cBet <= 0 || cBet > balance) { status.textContent = 'Недостаточно монет!'; return; }
    updateBalance(balance - cBet);

    const r = Math.random();
    crashPoint = r < 0.04 ? 1.00 : Math.min(100, Math.max(1.01, 0.97 / (1 - r)));
    currentMult = 1.00;
    crashPlaying = true;
    startTime = performance.now();
    multEl.style.color = '#fff';
    subEl.textContent = 'В полёте...';
    btn.classList.add('btn-cashout');
    status.textContent = 'Нажми «Забрать» до взрыва!';

    function loop(now) {
      if (!crashPlaying) return;
      const elapsed = (now - startTime) / 1000;
      currentMult = Math.pow(Math.E, 0.14 * elapsed);

      if (!isNaN(autoVal) && autoVal >= 1.1 && currentMult >= autoVal && autoVal < crashPoint) {
        currentMult = autoVal;
        cashoutCrash();
        return;
      }

      if (currentMult >= crashPoint) {
        crashPlaying = false;
        multEl.textContent = crashPoint.toFixed(2) + 'x';
        multEl.style.color = '#ff4d4d';
        subEl.textContent = 'КРАШ!';
        status.textContent = `Ракета взорвалась на ${crashPoint.toFixed(2)}x`;
        btn.textContent = 'Запустить ракету'; btn.classList.remove('btn-cashout');
        drawGraph(Math.min(1, elapsed / 12), true);
        addCrashHistory(crashPoint);
        return;
      }

      multEl.textContent = currentMult.toFixed(2) + 'x';
      btn.textContent = `Забрать ${(cBet * currentMult).toFixed(2)} 🪙`;
      drawGraph(Math.min(1, elapsed / 12), false);
      crashAnim = requestAnimationFrame(loop);
    }
    crashAnim = requestAnimationFrame(loop);
  } else {
    cashoutCrash();
  }
}

function cashoutCrash() {
  cancelAnimationFrame(crashAnim);
  crashPlaying = false;
  const win = cBet * currentMult;
  updateBalance(balance + win);
  const multEl = document.getElementById('crashMult');
  multEl.textContent = currentMult.toFixed(2) + 'x';
  multEl.style.color = '#00e701';
  document.getElementById('crashSub').textContent = `Улетела до ${crashPoint.toFixed(2)}x`;
  document.getElementById('crashStatus').textContent = `Выигрыш: +${win.toFixed(2)} 🪙`;
  const btn = document.getElementById('crashBtn');
  btn.textContent = 'Запустить ракету'; btn.classList.remove('btn-cashout');
  addCrashHistory(crashPoint);
}

function addCrashHistory(val) {
  const box = document.getElementById('crashHistory');
  const badge = document.createElement('span');
  badge.className = 'hist-badge';
  badge.style.color = val >= 2 ? '#00e701' : '#ff4d4d';
  badge.textContent = val.toFixed(2) + 'x';
  box.prepend(badge);
  if (box.children.length > 8) box.lastChild.remove();
}
