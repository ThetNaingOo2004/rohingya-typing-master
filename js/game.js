/* Ruáingga Type Master — Main game controller
 * Modes: Guided Lessons Campaign (10 levels + Custom), Glyph Rain Arcade, Speed Race vs Ghost.
 */
(function () {
  const D = window.RHG_DATA;
  const A = window.RHG_AUDIO;
  const H = window.RHG_HANDS;

  const SAVE_KEY = 'rhg_type_master_v2';
  const THEME_KEY = 'rhg_theme';

  function defaultState() {
    return {
      xp: 0,
      dailyStreak: 0,
      lastPlayed: null,
      bestWpm: 0,
      bestCombo: 0,
      rainBest: 0,
      racesWon: 0,
      lessons: {}, // id -> { stars, wpm, acc }
      achievements: {}, // id -> true
      handMode: 'on',
      showZones: true,
      soundOn: true,
    };
  }

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY));
      return Object.assign(defaultState(), raw || {});
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
  }

  const save = loadState();
  A.setEnabled(save.soundOn);

  // Runtime state
  let mode = 'lessons'; // 'lessons' | 'rain' | 'race'
  let activeLessonId = D.LESSONS[0].id;
  let customLesson = null;
  let targetChars = [];
  let typedCount = 0;
  let totalKeystrokes = 0;
  let errorCount = 0;
  let combo = 0;
  let sessionBestCombo = 0;
  let startTime = null;
  let timerId = null;
  let finished = false;
  let wpmHistory = [];
  let lastSampleSec = 0;

  // Race state
  let raceBotWpm = 22;
  let raceIdx = 0;
  let raceBotPos = 0;
  let raceRaf = null;
  let raceEnded = false;

  // Glyph Rain state
  let rainRunning = false;
  let rainScore = 0;
  let rainLives = 3;
  let rainWave = 1;
  let rainZaps = 0;
  let rainOrbs = []; // { id, ch, cp, key, xPct, yPx, speed, power, el }
  let rainNextId = 1;
  let rainSpawnTimer = 0;
  let rainLastTs = 0;
  let rainSlowUntil = 0;
  let rainRaf = null;

  // DOM refs
  const $ = (id) => document.getElementById(id);
  const kbStage = $('kbStage');
  const kbCard = $('kbCard');
  const handsSvg = $('handsSvg');
  const lessonsStrip = $('lessonsStrip');
  const promptEl = $('prompt');
  const promptWrap = $('promptWrap');
  const guideBanner = $('guideBanner');
  const statsBar = $('statsBar');
  const progressFill = $('progressFill');
  const raceTrack = $('raceTrack');
  const rainStage = $('rainStage');
  const rainOverlay = $('rainOverlay');
  const raceControls = $('raceControls');
  const lessonControls = $('lessonControls');
  const rainControls = $('rainControls');
  const resultModal = $('resultModal');
  const badgesModal = $('badgesModal');
  const customModal = $('customModal');
  const toastEl = $('toast');

  let handGuide = null;

  // ---- Toast & Notifications ----
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function touchDailyStreak() {
    const today = new Date().toISOString().slice(0, 10);
    if (save.lastPlayed === today) return;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    save.dailyStreak = save.lastPlayed === yesterday ? save.dailyStreak + 1 : 1;
    save.lastPlayed = today;
    saveState();
  }

  function addXp(amount, fxPoint = null) {
    if (amount <= 0) return;
    const prevRank = D.getRank(save.xp);
    save.xp += amount;
    const newRank = D.getRank(save.xp);
    saveState();
    renderHud();
    if (fxPoint) {
      H.floatText(`+${amount} XP`, fxPoint.x, fxPoint.y, '#f59e0b');
    }
    if (newRank.level > prevRank.level) {
      A.levelUp();
      H.confetti(120);
      showToast(`🎉 Level Up! ${newRank.icon} ${newRank.name} (Lv.${newRank.level})`);
    }
  }

  function unlockAchievement(id) {
    if (save.achievements[id]) return;
    const meta = D.ACHIEVEMENTS.find((a) => a.id === id);
    if (!meta) return;
    save.achievements[id] = true;
    saveState();
    A.achievement();
    showToast(`🏅 Badge Unlocked: ${meta.icon} ${meta.title}`);
  }

  function renderHud() {
    const r = D.getRank(save.xp);
    $('xpRankIcon').textContent = r.icon;
    $('xpRankName').textContent = `Lv.${r.level} ${r.name}`;
    $('xpPoints').textContent = `${save.xp} XP`;
    $('xpFill').style.width = r.pct + '%';
    $('streakPill').textContent = `🔥 ${save.dailyStreak || 0}d`;
  }

  // ---- ANSI Keyboard with Zone Colors & Shift Previews ----
  function renderKeyboardBoard() {
    // Keep SVG element attached cleanly
    kbStage.querySelectorAll('.kb-row').forEach((el) => el.remove());

    D.ANSI_ROWS.forEach((row) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'kb-row';

      row.forEach((def) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'key';
        btn.dataset.keyId = def.id;
        btn.style.flex = String(def.flex || 1);
        if (def.title) btn.title = def.title;

        const fingerId = D.KEY_FINGER[def.id];
        if (fingerId && !def.disabled) {
          const f = D.FINGERS[fingerId];
          btn.classList.add('has-zone');
          btn.style.setProperty('--zone-color', f.color);
          btn.style.setProperty('--zone-soft', f.soft);
          const bar = document.createElement('span');
          bar.className = 'key-zone-bar';
          btn.appendChild(bar);
        }

        if (def.type === 'special') {
          btn.classList.add('special');
          if (def.disabled) btn.classList.add('disabled');
          const lbl = document.createElement('span');
          lbl.textContent = def.label;
          btn.appendChild(lbl);
        } else if (def.type === 'space') {
          btn.classList.add('space');
          const lbl = document.createElement('span');
          lbl.textContent = def.label;
          btn.appendChild(lbl);
        } else {
          const normalCp = D.KEY_MAP[def.id];
          const shiftKey = def.id === '/' ? '?' : def.id.toUpperCase();
          const shiftCp = D.KEY_MAP[shiftKey];

          const latin = document.createElement('span');
          latin.className = 'key-latin';
          latin.textContent = def.label;
          btn.appendChild(latin);

          if (shiftCp && shiftCp !== normalCp) {
            const sp = document.createElement('span');
            sp.className = 'key-shift-preview';
            sp.textContent = D.displayChar(shiftCp);
            btn.appendChild(sp);
          }

          const g = document.createElement('span');
          if (normalCp) {
            g.className = 'key-glyph';
            g.textContent = D.displayChar(normalCp);
          } else {
            g.className = 'key-glyph ascii';
            g.textContent = def.shiftChar || def.label;
          }
          btn.appendChild(g);

          if (def.bump) {
            const b = document.createElement('span');
            b.className = 'key-bump';
            btn.appendChild(b);
          }
        }

        if (!def.disabled && def.id !== 'CAPS' && def.id !== 'TAB' && def.id !== 'SHIFT_L' && def.id !== 'SHIFT_R') {
          btn.addEventListener('mousedown', (e) => e.preventDefault());
          btn.addEventListener('click', () => handleBoardClick(def.id));
        }

        rowEl.appendChild(btn);
      });

      kbStage.insertBefore(rowEl, handsSvg);
    });

    kbCard.classList.toggle('show-zones', save.showZones);
    if (handGuide) {
      handGuide.setMode(save.handMode);
      handGuide.measureAndSync(true);
    }
  }

  function renderZoneLegend() {
    const el = $('zoneLegend');
    const order = ['L_PINKY', 'L_RING', 'L_MIDDLE', 'L_INDEX', 'L_THUMB', 'R_INDEX', 'R_MIDDLE', 'R_RING', 'R_PINKY'];
    el.innerHTML = order
      .map((id) => {
        const f = D.FINGERS[id];
        const label = id === 'L_THUMB' ? 'Thumbs (Space)' : f.label;
        return `<span class="zone-dot-item"><span class="zone-dot" style="background:${f.color}"></span>${label}</span>`;
      })
      .join('');
  }

  function handleBoardClick(keyId) {
    if (keyId === 'SPACE') {
      processKey(' ', 'SPACE');
      return;
    }
    if (keyId === 'BACK') {
      if (mode !== 'rain' && typedCount > 0 && !finished) {
        typedCount--;
        renderPrompt();
        updateLessonOrRaceGuide();
      }
      return;
    }
    if (keyId === 'ENTER') return;

    // Smart click: if current target uses Shift on this key, treat click as shifted char
    const targetInst = getActiveInstruction();
    if (targetInst && targetInst.baseId === keyId && targetInst.shift && targetInst.ch) {
      processKey(targetInst.ch, targetInst.key);
      return;
    }
    const cp = D.KEY_MAP[keyId];
    if (cp !== undefined) {
      processKey(String.fromCodePoint(cp), keyId);
    }
  }

  function clearKeyHighlights() {
    kbStage.querySelectorAll('.key.is-target').forEach((k) => {
      k.classList.remove('is-target');
      k.style.removeProperty('--target-color');
    });
  }

  function applyGuide(inst) {
    clearKeyHighlights();
    if (inst && inst.baseId) {
      const btn = kbStage.querySelector(`[data-key-id="${CSS.escape(inst.baseId)}"]`);
      if (btn) {
        btn.classList.add('is-target');
        btn.style.setProperty('--target-color', inst.primaryFinger.color);
      }
    }
    if (inst && inst.shiftKeyId) {
      const sBtn = kbStage.querySelector(`[data-key-id="${CSS.escape(inst.shiftKeyId)}"]`);
      if (sBtn) {
        sBtn.classList.add('is-target');
        sBtn.style.setProperty('--target-color', '#f59e0b');
      }
    }
    if (handGuide) handGuide.setInstruction(inst);
    renderGuideBanner(inst);
  }

  function renderGuideBanner(inst) {
    if (!inst) {
      guideBanner.innerHTML = `<span style="font-weight:700;color:var(--ok)">${mode === 'rain' ? 'Press Start to defend the shield with your hands!' : 'Ready!'}</span>`;
      return;
    }
    const chips = [];
    if (inst.shiftFinger) {
      chips.push(`<span class="finger-chip" style="background:#f59e0b;color:#1d1200">✋ ${inst.shiftFinger.label} → ${inst.shiftKeyId === 'SHIFT_L' ? 'Left Shift' : 'Right Shift'}</span>`);
    }
    if (inst.primaryFinger) {
      const keyName = inst.key === 'SPACE' ? 'Space' : inst.key === '?' ? '/' : inst.key.toUpperCase();
      chips.push(`<span class="finger-chip" style="background:${inst.primaryFinger.color}">☝ ${inst.primaryFinger.label} → ${keyName}</span>`);
    }
    const shortcutHtml = inst.key === 'SPACE'
      ? `<span class="kbd">Space</span>`
      : inst.shift
        ? `<span class="kbd shift-kbd">Shift</span> + <span class="kbd">${inst.key === '?' ? '/' : inst.key.toLowerCase()}</span>`
        : `<span class="kbd">${inst.key}</span>`;

    guideBanner.innerHTML = `
      <div class="guide-left">
        <div class="next-glyph-box">${inst.display}</div>
        <div>
          <div style="font-weight:800;font-size:0.86rem">${inst.name}</div>
          <div style="font-size:0.72rem;color:var(--text-muted)">${inst.hex} · Press ${shortcutHtml}</div>
        </div>
      </div>
      <div class="finger-chips">${chips.join('<span style="font-weight:800;color:var(--text-muted)">+</span>')}</div>
    `;
  }

  function flashWrongKey(keyId) {
    if (!keyId) return;
    const btn = kbStage.querySelector(`[data-key-id="${CSS.escape(keyId)}"]`);
    if (!btn) return;
    btn.classList.add('is-wrong');
    setTimeout(() => btn.classList.remove('is-wrong'), 200);
  }

  function getActiveInstruction() {
    if (mode === 'rain') {
      if (!rainRunning || !rainOrbs.length) return null;
      const lowest = rainOrbs.reduce((a, b) => (b.yPx > a.yPx ? b : a));
      return D.getInstruction(lowest.ch);
    }
    if (finished || typedCount >= targetChars.length) return null;
    return D.getInstruction(targetChars[typedCount]);
  }

  // ---- Stats Bar ----
  function fmtTime(ms) {
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function getComboMult(c) {
    if (c >= 30) return 5;
    if (c >= 15) return 3;
    if (c >= 5) return 2;
    return 1;
  }

  function updateComboUi() {
    const mult = getComboMult(combo);
    const badge = $('comboBadge');
    if (!badge) return;
    badge.textContent = combo >= 5 ? `🔥 ${combo} (x${mult})` : `Combo ${combo}`;
    badge.className = 'combo-badge' + (combo >= 20 ? ' blazing' : combo >= 5 ? ' hot' : '');
  }

  function renderStatsBarShell() {
    if (mode === 'rain') {
      const hearts = '❤️'.repeat(Math.max(0, rainLives)) + '🖤'.repeat(Math.max(0, 3 - rainLives));
      statsBar.innerHTML = `
        <div class="stats-group">
          <div class="stat"><span class="stat-label">Score</span><span class="stat-val accent" id="rScore">${rainScore}</span></div>
          <div class="stat"><span class="stat-label">Best</span><span class="stat-val" id="rBest">${save.rainBest}</span></div>
          <div class="stat"><span class="stat-label">Wave</span><span class="stat-val warn" id="rWave">${rainWave}</span></div>
          <div class="stat"><span class="stat-label">Lives</span><span class="stat-val" id="rLives" style="font-size:1rem">${hearts}</span></div>
          <span class="combo-badge" id="comboBadge">Combo 0</span>
        </div>
        <div style="display:flex;gap:6px">
          <button class="btn" id="btnRainStop" type="button">↺ Restart</button>
        </div>
      `;
      $('btnRainStop').addEventListener('click', startRain);
      return;
    }

    statsBar.innerHTML = `
      <div class="stats-group">
        <div class="stat"><span class="stat-label">WPM</span><span class="stat-val accent" id="sWpm">0</span></div>
        <div class="stat"><span class="stat-label">Accuracy</span><span class="stat-val ok" id="sAcc">100%</span></div>
        <div class="stat"><span class="stat-label">Errors</span><span class="stat-val err" id="sErr">0</span></div>
        <div class="stat"><span class="stat-label">Time</span><span class="stat-val" id="sTime">0:00</span></div>
        <div class="stat"><span class="stat-label">Progress</span><span class="stat-val" id="sProg">0/0</span></div>
        <span class="combo-badge" id="comboBadge">Combo 0</span>
      </div>
      <div style="display:flex;gap:6px">
        <button class="btn" id="btnRestartRun" type="button" title="Restart (Esc)">↺ Restart</button>
      </div>
    `;
    $('btnRestartRun').addEventListener('click', () => (mode === 'race' ? startRace() : startLesson()));
  }

  function updateTypingStats() {
    if (mode === 'rain') return;
    const elapsedMs = startTime ? Date.now() - startTime : 0;
    const elapsedMin = Math.max(elapsedMs / 60000, 1 / 60);
    const wpm = startTime && typedCount > 0 ? Math.round((typedCount / 5) / elapsedMin) : 0;
    const acc = totalKeystrokes > 0 ? Math.max(0, Math.round(((totalKeystrokes - errorCount) / totalKeystrokes) * 100)) : 100;

    if (startTime && !finished) {
      const sec = Math.floor(elapsedMs / 1000);
      if (sec > lastSampleSec) {
        lastSampleSec = sec;
        wpmHistory.push(wpm);
      }
    }

    const sWpm = $('sWpm');
    if (sWpm) {
      sWpm.textContent = wpm;
      $('sAcc').textContent = acc + '%';
      $('sErr').textContent = errorCount;
      $('sTime').textContent = fmtTime(elapsedMs);
      $('sProg').textContent = `${typedCount}/${targetChars.length}`;
    }
    const pct = targetChars.length ? (typedCount / targetChars.length) * 100 : 0;
    progressFill.style.width = pct + '%';

    if (mode === 'race') {
      const pLeft = 4 + pct * 0.88;
      $('playerFill').style.width = pct + '%';
      $('playerRacer').style.left = pLeft + '%';
      $('playerWpmLbl').textContent = `You · ${wpm} WPM`;
    }
    updateComboUi();
  }

  // ---- Mode 1: Guided Lessons Campaign ----
  function renderLessonsStrip() {
    lessonsStrip.innerHTML = '';
    D.LESSONS.forEach((l) => {
      const rec = save.lessons[l.id];
      const stars = rec ? '★'.repeat(rec.stars) + '☆'.repeat(3 - rec.stars) : '☆☆☆';
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'lesson-card' + (!customLesson && l.id === activeLessonId ? ' active' : '') + (rec ? ' done' : '');
      card.innerHTML = `
        <div class="lesson-top">
          <span class="lesson-num">Lv ${l.num} · ${l.tier}</span>
          <span class="lesson-stars">${stars}</span>
        </div>
        <div class="lesson-title">${l.title}</div>
        <div class="lesson-sample">${l.text}</div>
        <div class="lesson-foot">
          <span>${rec ? `${rec.wpm} WPM · ${rec.acc}%` : `+${l.xp} XP`}</span>
          <span>${rec ? '✓ Done' : 'Play'}</span>
        </div>
      `;
      card.addEventListener('click', () => {
        customLesson = null;
        activeLessonId = l.id;
        startLesson();
      });
      lessonsStrip.appendChild(card);
    });
  }

  function renderPrompt() {
    promptEl.innerHTML = '';
    // Group each base character with any following combining tone/gemination marks
    // so Hanifi Rohingya marks NEVER detach onto dotted circle placeholders (◌).
    const clusters = [];
    for (let i = 0; i < targetChars.length; i++) {
      const ch = targetChars[i];
      const cp = ch.codePointAt(0);
      if (D.COMBINING.has(cp) && clusters.length > 0) {
        const last = clusters[clusters.length - 1];
        last.text += ch;
        last.end = i + 1;
      } else {
        clusters.push({ text: ch, start: i, end: i + 1 });
      }
    }

    clusters.forEach((cl) => {
      const span = document.createElement('span');
      const isSpace = cl.text === ' ';
      span.className = 'ch' + (isSpace ? ' space-ch' : '');
      span.textContent = isSpace ? '\u00A0' : cl.text;
      if (typedCount >= cl.end) {
        span.classList.add('correct');
      } else if (typedCount > cl.start && typedCount < cl.end) {
        span.classList.add('partial');
      } else if (typedCount === cl.start && !finished) {
        span.classList.add('current');
      }
      promptEl.appendChild(span);
    });
  }

  function updateLessonOrRaceGuide() {
    applyGuide(getActiveInstruction());
  }

  function startLesson() {
    stopLoops();
    const lesson = customLesson || D.LESSONS.find((l) => l.id === activeLessonId) || D.LESSONS[0];
    targetChars = Array.from(lesson.text);
    typedCount = 0;
    totalKeystrokes = 0;
    errorCount = 0;
    combo = 0;
    sessionBestCombo = 0;
    startTime = null;
    finished = false;
    wpmHistory = [];
    lastSampleSec = 0;
    resultModal.classList.remove('open');
    renderLessonsStrip();
    renderStatsBarShell();
    renderPrompt();
    updateTypingStats();
    updateLessonOrRaceGuide();
  }

  function finishTypingRun(extra = {}) {
    finished = true;
    stopLoops();

    const elapsedMs = Math.max(1000, startTime ? Date.now() - startTime : 1000);
    const wpm = Math.round((typedCount / 5) / (elapsedMs / 60000));
    const acc = totalKeystrokes > 0 ? Math.max(0, Math.round(((totalKeystrokes - errorCount) / totalKeystrokes) * 100)) : 100;
    if (!wpmHistory.length) wpmHistory.push(wpm);
    else wpmHistory.push(wpm);

    const stars = acc >= 96 ? 3 : acc >= 86 ? 2 : 1;
    let isRecord = false;
    let xpGain = 0;

    if (wpm > save.bestWpm) {
      save.bestWpm = wpm;
      isRecord = true;
    }
    if (wpm >= 25) unlockAchievement('speed_25');
    if (wpm >= 40) unlockAchievement('speed_40');
    if (acc === 100 && !customLesson) unlockAchievement('flawless');

    if (mode === 'lessons') {
      const lesson = customLesson || D.LESSONS.find((l) => l.id === activeLessonId);
      if (!customLesson && lesson) {
        const prev = save.lessons[lesson.id];
        if (!prev || wpm > prev.wpm || (wpm === prev.wpm && acc > prev.acc)) {
          isRecord = true;
          save.lessons[lesson.id] = { wpm, acc, stars: Math.max(stars, prev ? prev.stars : 0) };
        }
        xpGain = lesson.xp + (stars === 3 ? 40 : stars === 2 ? 20 : 0) + Math.min(sessionBestCombo, 40);
        unlockAchievement('first_done');
        if (lesson.id === 'tones') unlockAchievement('tone_master');
        if (Object.keys(save.lessons).length >= D.LESSONS.length) unlockAchievement('all_lessons');
        renderLessonsStrip();
      } else {
        xpGain = Math.max(20, Math.round(typedCount * 0.8));
      }
      $('resultTitle').textContent = stars === 3 ? 'Flawless Lesson!' : 'Lesson Complete!';
      $('resultSub').textContent = customLesson ? 'Custom Practice Complete' : `Lesson ${lesson.num}: ${lesson.title}`;
      const idx = D.LESSONS.findIndex((l) => l.id === activeLessonId);
      $('btnNextModal').style.display = (!customLesson && idx < D.LESSONS.length - 1) ? 'inline-flex' : 'none';
      $('btnNextModal').textContent = 'Next Lesson →';
    } else if (mode === 'race') {
      const won = !!extra.won;
      if (won) {
        save.racesWon++;
        xpGain = 140 + Math.round(wpm * 1.5);
        unlockAchievement('race_win');
        $('resultTitle').textContent = '🏁 You Won the Race!';
        $('resultSub').textContent = `You beat the ${raceBotWpm} WPM Pace Ghost!`;
      } else {
        xpGain = 55;
        $('resultTitle').textContent = 'Good Sprint!';
        $('resultSub').textContent = `The ${raceBotWpm} WPM Pace Ghost edged ahead — try again!`;
      }
      $('btnNextModal').style.display = 'inline-flex';
      $('btnNextModal').textContent = 'Next Track →';
    }

    touchDailyStreak();
    saveState();
    A.victory();
    H.confetti(stars === 3 || extra.won ? 110 : 60);
    addXp(xpGain);

    $('resultStars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    $('recordBadge').style.display = isRecord ? 'inline-block' : 'none';
    $('xpGainBadge').textContent = `+${xpGain} XP`;
    $('resWpm').textContent = wpm;
    $('resAcc').textContent = acc + '%';
    $('resTime').textContent = fmtTime(elapsedMs);
    $('resCombo').textContent = sessionBestCombo;

    drawSparkline(wpmHistory);
    applyGuide(null);
    resultModal.classList.add('open');
  }

  function drawSparkline(values) {
    const canvas = $('wpmChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width = canvas.clientWidth * (window.devicePixelRatio || 1);
    const H = canvas.height = 68 * (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, W, H);
    if (!values.length) return;
    const maxV = Math.max(15, ...values) * 1.15;
    const pad = 8;
    const stepX = values.length > 1 ? (W - pad * 2) / (values.length - 1) : 0;

    ctx.beginPath();
    values.forEach((v, i) => {
      const x = pad + stepX * i;
      const y = H - pad - (v / maxV) * (H - pad * 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Fill area
    ctx.lineTo(pad + stepX * (values.length - 1), H - pad);
    ctx.lineTo(pad, H - pad);
    ctx.closePath();
    ctx.fillStyle = 'rgba(15, 118, 110, 0.16)';
    ctx.fill();
  }

  // ---- Mode 2: Speed Race vs Pace Ghost ----
  function startRace() {
    stopLoops();
    const passage = D.RACE_TEXTS[raceIdx % D.RACE_TEXTS.length];
    targetChars = Array.from(passage);
    typedCount = 0;
    totalKeystrokes = 0;
    errorCount = 0;
    combo = 0;
    sessionBestCombo = 0;
    startTime = null;
    finished = false;
    raceEnded = false;
    raceBotPos = 0;
    wpmHistory = [];
    lastSampleSec = 0;
    resultModal.classList.remove('open');

    $('botLabel').textContent = `Ghost · ${raceBotWpm} WPM`;
    $('botFill').style.width = '0%';
    $('botRacer').style.left = '4%';
    $('playerFill').style.width = '0%';
    $('playerRacer').style.left = '4%';
    $('playerWpmLbl').textContent = 'You · 0 WPM';
    renderStatsBarShell();
    renderPrompt();
    updateTypingStats();
    updateLessonOrRaceGuide();
  }

  function startRaceBotLoop() {
    const startTs = performance.now();
    const totalChars = targetChars.length;
    const charsPerSec = (raceBotWpm * 5) / 60;
    const tick = (now) => {
      if (finished || raceEnded || mode !== 'race') return;
      const sec = (now - startTs) / 1000;
      raceBotPos = Math.min(totalChars, sec * charsPerSec);
      const pct = totalChars ? (raceBotPos / totalChars) * 100 : 0;
      $('botFill').style.width = pct + '%';
      $('botRacer').style.left = (4 + pct * 0.88) + '%';
      if (raceBotPos >= totalChars && typedCount < totalChars) {
        raceEnded = true;
        finishTypingRun({ won: false });
        return;
      }
      raceRaf = requestAnimationFrame(tick);
    };
    raceRaf = requestAnimationFrame(tick);
  }

  // ---- Mode 3: Glyph Rain Arcade ----
  function clearRainOrbs() {
    rainOrbs.forEach((o) => o.el.remove());
    rainOrbs = [];
  }

  function showRainOverlay(title, desc, btnLabel) {
    rainOverlay.innerHTML = `
      <h2>${title}</h2>
      <p>${desc}</p>
      <button class="btn btn-primary" id="btnStartRainInner" type="button" style="font-size:0.95rem;padding:10px 22px">${btnLabel}</button>
    `;
    rainOverlay.classList.remove('hidden');
    $('btnStartRainInner').addEventListener('click', startRain);
  }

  function spawnOrb() {
    const waveDef = D.RAIN_WAVES[Math.min(rainWave - 1, D.RAIN_WAVES.length - 1)];
    const cp = waveDef.cps[Math.floor(Math.random() * waveDef.cps.length)];
    const ch = String.fromCodePoint(cp);
    const key = D.REVERSE_MAP[cp] || '';
    const isPower = Math.random() < 0.08 && rainWave >= 1;
    const xPct = 10 + Math.random() * 80;
    const speedBase = 34 + Math.min(rainWave * 9, 68);
    const el = document.createElement('div');
    el.className = 'rain-orb' + (isPower ? ' power' : '');
    el.style.left = xPct + '%';
    el.style.top = '-64px';
    const keyLabel = D.needsShift(key) ? `⇧${key.toLowerCase()}` : key;
    el.innerHTML = `<span class="rain-glyph">${isPower ? '⭐' : ''}${ch}</span><span class="rain-key">${keyLabel}</span>`;
    rainStage.appendChild(el);
    rainOrbs.push({ id: rainNextId++, ch, cp, key, xPct, yPx: -50, speed: speedBase + Math.random() * 14, power: isPower, el });
  }

  function sparkBurst(orb, color = '#2dd4bf') {
    const rect = rainStage.getBoundingClientRect();
    const ox = (orb.xPct / 100) * rect.width;
    const oy = orb.yPx + 30;
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12;
      const dist = 34 + Math.random() * 34;
      const s = document.createElement('div');
      s.className = 'spark';
      s.style.left = ox + 'px';
      s.style.top = oy + 'px';
      s.style.background = orb.power ? '#fde047' : color;
      s.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      rainStage.appendChild(s);
      setTimeout(() => s.remove(), 460);
    }
  }

  function startRain() {
    stopLoops();
    clearRainOrbs();
    rainRunning = true;
    rainScore = 0;
    rainLives = 3;
    rainWave = 1;
    rainZaps = 0;
    combo = 0;
    rainSlowUntil = 0;
    rainSpawnTimer = 0.2;
    rainLastTs = performance.now();
    rainOverlay.classList.add('hidden');
    renderStatsBarShell();
    spawnOrb();
    updateRainGuide();

    const loop = (now) => {
      if (!rainRunning || mode !== 'rain') return;
      const dt = Math.min(0.05, (now - rainLastTs) / 1000);
      rainLastTs = now;
      const slowFactor = now < rainSlowUntil ? 0.42 : 1;
      const stageH = rainStage.clientHeight || 290;

      rainSpawnTimer -= dt;
      if (rainSpawnTimer <= 0) {
        if (rainOrbs.length < 5 + rainWave) spawnOrb();
        rainSpawnTimer = Math.max(0.85, 2.35 - rainWave * 0.22);
      }

      const alive = [];
      let lostLife = false;
      for (const orb of rainOrbs) {
        orb.yPx += orb.speed * slowFactor * dt;
        orb.el.style.top = orb.yPx + 'px';
        if (orb.yPx > stageH - 52) {
          orb.el.remove();
          rainLives--;
          combo = 0;
          lostLife = true;
          A.miss();
        } else {
          alive.push(orb);
        }
      }
      rainOrbs = alive;

      // Highlight lowest urgent orb
      rainOrbs.forEach((o) => o.el.classList.remove('urgent'));
      if (rainOrbs.length) {
        const lowest = rainOrbs.reduce((a, b) => (b.yPx > a.yPx ? b : a));
        lowest.el.classList.add('urgent');
      }

      if (lostLife) {
        const livesEl = $('rLives');
        if (livesEl) livesEl.textContent = '❤️'.repeat(Math.max(0, rainLives)) + '🖤'.repeat(Math.max(0, 3 - rainLives));
        updateComboUi();
      }

      if (rainLives <= 0) {
        endRain();
        return;
      }

      updateRainGuide();
      rainRaf = requestAnimationFrame(loop);
    };
    rainRaf = requestAnimationFrame(loop);
  }

  function updateRainGuide() {
    applyGuide(getActiveInstruction());
  }

  function endRain() {
    rainRunning = false;
    stopLoops();
    let isBest = false;
    if (rainScore > save.rainBest) {
      save.rainBest = rainScore;
      isBest = true;
    }
    const xpGain = Math.round(rainScore / 8);
    touchDailyStreak();
    addXp(xpGain);
    if (rainScore >= 500) unlockAchievement('rain_500');
    saveState();
    if (isBest && rainScore > 0) H.confetti(100);
    showRainOverlay(
      isBest && rainScore > 0 ? `🏆 New High Score: ${rainScore}!` : `Game Over — Score: ${rainScore}`,
      `You reached Wave ${rainWave} and zapped ${rainZaps} glyphs (+${xpGain} XP).`,
      'Play Again'
    );
    applyGuide(null);
  }

  // ---- Core Key Handling (All 3 Modes) ----
  function processKey(ch, keyToken) {
    const inst = D.getInstruction(ch);
    if (handGuide && inst && inst.primaryFinger) {
      handGuide.triggerPress(inst.primaryFinger.id);
      if (inst.shiftFinger) handGuide.triggerPress(inst.shiftFinger.id);
    }

    if (mode === 'rain') {
      if (!rainRunning) return;
      // Match lowest orb with that character
      const matches = rainOrbs.filter((o) => o.ch === ch).sort((a, b) => b.yPx - a.yPx);
      if (matches.length) {
        const hit = matches[0];
        const rect = hit.el.getBoundingClientRect();
        sparkBurst(hit);
        hit.el.remove();
        rainOrbs = rainOrbs.filter((o) => o.id !== hit.id);

        combo++;
        rainZaps++;
        if (combo > save.bestCombo) {
          save.bestCombo = combo;
          saveState();
        }
        if (combo >= 20) unlockAchievement('combo_20');
        if (combo >= 50) unlockAchievement('combo_50');
        unlockAchievement('first_key');

        const mult = getComboMult(combo);
        const pts = (hit.power ? 45 : 15) * mult;
        rainScore += pts;
        H.floatText(`+${pts}`, rect.left + rect.width / 2, rect.top, hit.power ? '#fde047' : '#2dd4bf');

        if (hit.power) {
          rainSlowUntil = performance.now() + 5000;
          if (rainLives < 3) rainLives++;
          A.powerUp();
          showToast('⭐ Power Orb! Slow Motion + Bonus!');
        } else {
          A.zap(combo);
        }

        const newWave = 1 + Math.floor(rainZaps / 9);
        if (newWave > rainWave) {
          rainWave = newWave;
          const waveName = D.RAIN_WAVES[Math.min(rainWave - 1, D.RAIN_WAVES.length - 1)].name;
          showToast(`🌊 Wave ${rainWave}: ${waveName}!`);
          if (rainWave >= 3) unlockAchievement('rain_wave_3');
        }

        $('rScore').textContent = rainScore;
        $('rWave').textContent = rainWave;
        $('rLives').textContent = '❤️'.repeat(Math.max(0, rainLives)) + '🖤'.repeat(Math.max(0, 3 - rainLives));
        updateComboUi();
        if (!rainOrbs.length) spawnOrb();
        updateRainGuide();
      } else {
        combo = 0;
        A.keyErr();
        flashWrongKey(D.baseKeyId(keyToken));
        updateComboUi();
      }
      return;
    }

    // Lessons & Speed Race
    if (finished || typedCount >= targetChars.length) return;
    if (!startTime) {
      startTime = Date.now();
      timerId = setInterval(updateTypingStats, 200);
      if (mode === 'race') startRaceBotLoop();
    }

    const expected = targetChars[typedCount];
    totalKeystrokes++;
    if (ch === expected) {
      typedCount++;
      combo++;
      if (combo > sessionBestCombo) sessionBestCombo = combo;
      if (combo > save.bestCombo) {
        save.bestCombo = combo;
        saveState();
      }
      unlockAchievement('first_key');
      if (combo >= 20) unlockAchievement('combo_20');
      if (combo >= 50) unlockAchievement('combo_50');
      A.keyOk(combo);

      if (combo > 0 && combo % 15 === 0) {
        const pr = promptWrap.getBoundingClientRect();
        H.floatText(`🔥 ${combo} COMBO!`, pr.left + pr.width / 2, pr.top + 18, '#f97316');
      }

      renderPrompt();
      updateTypingStats();

      if (typedCount >= targetChars.length) {
        finishTypingRun({ won: mode === 'race' && !raceEnded });
      } else {
        updateLessonOrRaceGuide();
      }
    } else {
      errorCount++;
      combo = 0;
      A.keyErr();
      flashWrongKey(D.baseKeyId(keyToken));
      promptWrap.classList.remove('shake');
      void promptWrap.offsetWidth;
      promptWrap.classList.add('shake');
      updateTypingStats();
    }
  }

  function stopLoops() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    if (raceRaf) { cancelAnimationFrame(raceRaf); raceRaf = null; }
    if (rainRaf) { cancelAnimationFrame(rainRaf); rainRaf = null; }
  }

  // ---- Mode Switching ----
  function switchMode(newMode) {
    stopLoops();
    rainRunning = false;
    mode = newMode;

    document.querySelectorAll('.mode-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.mode === newMode);
    });

    lessonsStrip.classList.toggle('hidden', newMode !== 'lessons');
    lessonControls.classList.toggle('hidden', newMode !== 'lessons');
    raceControls.classList.toggle('hidden', newMode !== 'race');
    rainControls.classList.toggle('hidden', newMode !== 'rain');
    raceTrack.classList.toggle('hidden', newMode !== 'race');
    promptWrap.classList.toggle('hidden', newMode === 'rain');
    rainStage.classList.toggle('hidden', newMode !== 'rain');

    resultModal.classList.remove('open');

    if (newMode === 'lessons') {
      startLesson();
    } else if (newMode === 'race') {
      startRace();
    } else {
      clearRainOrbs();
      renderStatsBarShell();
      showRainOverlay(
        '🚀 Glyph Rain Arcade',
        'Type the falling Hanifi Rohingya glyphs before they hit your shield! Watch the hands below to learn every finger automatically.',
        'Start Game'
      );
      applyGuide(null);
    }
    if (handGuide) setTimeout(() => handGuide.measureAndSync(true), 40);
  }

  // ---- Badges / Profile Modal ----
  function openBadgesModal() {
    const r = D.getRank(save.xp);
    const unlockedCount = Object.keys(save.achievements).length;
    $('profileSummary').innerHTML = `
      <div class="result-grid" style="grid-template-columns:repeat(4,1fr);margin:12px 0">
        <div class="result-stat"><div class="big">${r.icon} ${r.level}</div><div class="lbl">${r.name}</div></div>
        <div class="result-stat"><div class="big">${save.xp}</div><div class="lbl">Total XP</div></div>
        <div class="result-stat"><div class="big">${save.bestWpm}</div><div class="lbl">Best WPM</div></div>
        <div class="result-stat"><div class="big">${unlockedCount}/${D.ACHIEVEMENTS.length}</div><div class="lbl">Badges</div></div>
      </div>
    `;
    $('badgeGrid').innerHTML = D.ACHIEVEMENTS.map((a) => {
      const ok = !!save.achievements[a.id];
      return `
        <div class="badge-card ${ok ? 'unlocked' : ''}">
          <div class="badge-icon">${a.icon}</div>
          <div>
            <div class="badge-title">${a.title} ${ok ? '✓' : ''}</div>
            <div class="badge-desc">${a.desc}</div>
          </div>
        </div>
      `;
    }).join('');
    badgesModal.classList.add('open');
  }

  // ---- Global Keyboard Listener ----
  window.addEventListener('keydown', (e) => {
    if (customModal.classList.contains('open')) {
      if (e.key === 'Escape') customModal.classList.remove('open');
      return;
    }
    if (badgesModal.classList.contains('open')) {
      if (e.key === 'Escape') badgesModal.classList.remove('open');
      return;
    }
    if (e.key === 'Escape') {
      if (mode === 'lessons') startLesson();
      else if (mode === 'race') startRace();
      else if (mode === 'rain') startRain();
      return;
    }
    if (resultModal.classList.contains('open')) {
      if (e.key === 'Enter') $('btnNextModal').click();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (mode !== 'rain' && typedCount > 0 && !finished) {
        typedCount--;
        renderPrompt();
        updateTypingStats();
        updateLessonOrRaceGuide();
      }
      return;
    }
    if (e.key === ' ') {
      e.preventDefault();
      processKey(' ', 'SPACE');
      return;
    }
    if (e.key.length === 1) {
      const cp = D.KEY_MAP[e.key] ?? D.ALT_KEY_MAP[e.key];
      if (cp !== undefined) {
        e.preventDefault();
        processKey(String.fromCodePoint(cp), e.key);
      }
    }
  });

  // ---- Wire Controls ----
  document.querySelectorAll('.mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchMode(tab.dataset.mode));
  });

  $('toggleHands').addEventListener('click', (e) => {
    const next = save.handMode === 'on' ? 'ghost' : save.handMode === 'ghost' ? 'off' : 'on';
    save.handMode = next;
    saveState();
    handGuide.setMode(next);
    e.currentTarget.textContent = next === 'on' ? '🤲 Hands: ON' : next === 'ghost' ? '👻 Hands: Ghost' : 'Hands: OFF';
    e.currentTarget.classList.toggle('is-active', next !== 'off');
  });

  $('toggleZones').addEventListener('click', (e) => {
    save.showZones = !save.showZones;
    saveState();
    kbCard.classList.toggle('show-zones', save.showZones);
    e.currentTarget.classList.toggle('is-active', save.showZones);
    e.currentTarget.textContent = `🎨 Zones: ${save.showZones ? 'ON' : 'OFF'}`;
  });

  $('toggleSound').addEventListener('click', (e) => {
    save.soundOn = !save.soundOn;
    saveState();
    A.setEnabled(save.soundOn);
    e.currentTarget.classList.toggle('is-active', save.soundOn);
    e.currentTarget.textContent = save.soundOn ? '🔊 Sound' : '🔇 Muted';
  });

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $('toggleTheme').textContent = theme === 'dark' ? '☀️' : '🌙';
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
  }

  $('toggleTheme').addEventListener('click', () => {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  $('botSelect').addEventListener('change', (e) => {
    raceBotWpm = Number(e.target.value) || 22;
    startRace();
  });

  $('openBadges').addEventListener('click', openBadgesModal);
  $('closeBadges').addEventListener('click', () => badgesModal.classList.remove('open'));
  badgesModal.addEventListener('click', (e) => { if (e.target === badgesModal) badgesModal.classList.remove('open'); });

  $('btnResetAll').addEventListener('click', () => {
    const keepTheme = localStorage.getItem(THEME_KEY);
    Object.assign(save, defaultState());
    saveState();
    if (keepTheme) localStorage.setItem(THEME_KEY, keepTheme);
    renderHud();
    openBadgesModal();
    if (mode === 'lessons') renderLessonsStrip();
    showToast('Progress reset');
  });

  $('openCustom').addEventListener('click', () => {
    customModal.classList.add('open');
    $('customInput').focus();
  });
  $('closeCustom').addEventListener('click', () => customModal.classList.remove('open'));
  $('startCustom').addEventListener('click', () => {
    const val = $('customInput').value.trim().replace(/\s+/g, ' ');
    if (!val) return;
    customLesson = { id: 'custom', num: 0, tier: 'Custom', title: 'Custom Text', xp: 50, text: val };
    customModal.classList.remove('open');
    if (mode !== 'lessons') switchMode('lessons');
    else startLesson();
  });

  $('btnRetryModal').addEventListener('click', () => (mode === 'race' ? startRace() : startLesson()));
  $('btnNextModal').addEventListener('click', () => {
    if (mode === 'race') {
      raceIdx++;
      startRace();
      return;
    }
    const idx = D.LESSONS.findIndex((l) => l.id === activeLessonId);
    if (idx >= 0 && idx < D.LESSONS.length - 1) {
      customLesson = null;
      activeLessonId = D.LESSONS[idx + 1].id;
    }
    startLesson();
  });

  // ---- Init ----
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'dark' || t === 'light') applyTheme(t);
  } catch {}

  handGuide = new H.HandGuide(kbStage, handsSvg);
  $('toggleHands').textContent = save.handMode === 'on' ? '🤲 Hands: ON' : save.handMode === 'ghost' ? '👻 Hands: Ghost' : 'Hands: OFF';
  $('toggleHands').classList.toggle('is-active', save.handMode !== 'off');
  $('toggleZones').textContent = `🎨 Zones: ${save.showZones ? 'ON' : 'OFF'}`;
  $('toggleZones').classList.toggle('is-active', save.showZones);
  $('toggleSound').textContent = save.soundOn ? '🔊 Sound' : '🔇 Muted';
  $('toggleSound').classList.toggle('is-active', save.soundOn);

  renderHud();
  renderKeyboardBoard();
  renderZoneLegend();
  switchMode('lessons');
})();
