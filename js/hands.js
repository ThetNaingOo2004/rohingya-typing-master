/* Mavis Beacon-style translucent anatomical Dual-Hand SVG overlay
 * + lightweight confetti & floating popup FX.
 * Dynamically measures rendered key DOM rects so fingertips ALWAYS land accurately.
 */
(function (global) {
  const { FINGERS } = global.RHG_DATA;

  const FINGER_META = [
    { id: 'L_PINKY',  hand: 'L', width: 20, knuckleFrac: [0.14, 0.24], rest: 'a',        restOffset: [0, 0],   shiftKey: 'SHIFT_L' },
    { id: 'L_RING',   hand: 'L', width: 23, knuckleFrac: [0.35, 0.14], rest: 's',        restOffset: [0, 0] },
    { id: 'L_MIDDLE', hand: 'L', width: 24, knuckleFrac: [0.57, 0.10], rest: 'd',        restOffset: [0, 0] },
    { id: 'L_INDEX',  hand: 'L', width: 24, knuckleFrac: [0.79, 0.16], rest: 'f',        restOffset: [0, 0] },
    { id: 'L_THUMB',  hand: 'L', width: 25, knuckleFrac: [0.95, 0.44], rest: 'SPACE',    restOffset: [-0.20, 0.04] },

    { id: 'R_THUMB',  hand: 'R', width: 25, knuckleFrac: [0.05, 0.44], rest: 'SPACE',    restOffset: [0.20, 0.04] },
    { id: 'R_INDEX',  hand: 'R', width: 24, knuckleFrac: [0.21, 0.16], rest: 'j',        restOffset: [0, 0] },
    { id: 'R_MIDDLE', hand: 'R', width: 24, knuckleFrac: [0.43, 0.10], rest: 'k',        restOffset: [0, 0] },
    { id: 'R_RING',   hand: 'R', width: 23, knuckleFrac: [0.65, 0.14], rest: 'l',        restOffset: [0, 0] },
    { id: 'R_PINKY',  hand: 'R', width: 20, knuckleFrac: [0.86, 0.24], rest: ';',        restOffset: [0, 0],   shiftKey: 'SHIFT_R' },
  ];

  const SVG_NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return node;
  }

  class HandGuide {
    constructor(stageEl, svgEl) {
      this.stageEl = stageEl;
      this.svgEl = svgEl;
      this.mode = 'on'; // 'on' | 'ghost' | 'off'
      this.targets = {}; // fingerId -> { x, y, active, isShift, color }
      this.current = {}; // fingerId -> { x, y, press }
      this.baseAnchors = null;
      this.rafId = null;
      this.ro = null;

      this.initSvg();
      this.ro = new ResizeObserver(() => this.measureAndSync(true));
      this.ro.observe(this.stageEl);
      window.addEventListener('resize', () => this.measureAndSync(true));
    }

    initSvg() {
      this.svgEl.innerHTML = '';
      const defs = el('defs');

      const palmGrad = el('linearGradient', { id: 'rhgPalmGrad', x1: '0', y1: '0', x2: '0', y2: '1' });
      palmGrad.appendChild(el('stop', { offset: '0%', 'stop-color': 'var(--hand-fill-top)' }));
      palmGrad.appendChild(el('stop', { offset: '100%', 'stop-color': 'var(--hand-fill-bot)' }));
      defs.appendChild(palmGrad);

      const shadow = el('filter', { id: 'rhgHandShadow', x: '-20%', y: '-20%', width: '140%', height: '140%' });
      shadow.appendChild(el('feDropShadow', { dx: '0', dy: '4', stdDeviation: '4', 'flood-color': '#0f172a', 'flood-opacity': '0.18' }));
      defs.appendChild(shadow);

      this.svgEl.appendChild(defs);

      this.rootG = el('g', { filter: 'url(#rhgHandShadow)' });
      this.palmL = el('path', { class: 'hand-palm' });
      this.palmR = el('path', { class: 'hand-palm' });
      this.rootG.appendChild(this.palmL);
      this.rootG.appendChild(this.palmR);

      // Subtle wrist cues
      this.wristL = el('text', { class: 'hand-label', 'text-anchor': 'middle' });
      this.wristL.textContent = 'LEFT';
      this.wristR = el('text', { class: 'hand-label', 'text-anchor': 'middle' });
      this.wristR.textContent = 'RIGHT';

      this.fingerEls = {};
      FINGER_META.forEach((fm) => {
        const g = el('g', { class: 'finger-group', 'data-finger': fm.id });
        const outer = el('path', { class: 'finger-outline', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        const body = el('path', { class: 'finger-body', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        const joint = el('line', { class: 'finger-joint', 'stroke-linecap': 'round' });
        const nail = el('ellipse', { class: 'finger-nail' });
        const ring = el('circle', { class: 'finger-ring', r: '15' });
        g.appendChild(ring);
        g.appendChild(outer);
        g.appendChild(body);
        g.appendChild(joint);
        g.appendChild(nail);
        this.rootG.appendChild(g);
        this.fingerEls[fm.id] = { g, outer, body, joint, nail, ring, meta: fm };
      });

      this.rootG.appendChild(this.wristL);
      this.rootG.appendChild(this.wristR);
      this.svgEl.appendChild(this.rootG);
    }

    setMode(mode) {
      this.mode = mode;
      this.svgEl.dataset.mode = mode;
      if (mode === 'off') {
        this.svgEl.style.opacity = '0';
      } else if (mode === 'ghost') {
        this.svgEl.style.opacity = '0.38';
      } else {
        this.svgEl.style.opacity = '1';
      }
    }

    getKeyCenter(keyId, xFrac = 0, yFrac = 0) {
      const btn = this.stageEl.querySelector(`[data-key-id="${CSS.escape(keyId)}"]`);
      if (!btn) return null;
      const stageRect = this.stageEl.getBoundingClientRect();
      const rect = btn.getBoundingClientRect();
      return {
        x: rect.left - stageRect.left + rect.width * (0.5 + xFrac),
        y: rect.top - stageRect.top + rect.height * (0.5 + yFrac),
        w: rect.width,
        h: rect.height,
      };
    }

    computePalms() {
      const sr = this.stageEl.getBoundingClientRect();
      const W = sr.width;
      const H = sr.height;
      if (W < 40 || H < 40) return null;

      this.svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);

      const a = this.getKeyCenter('a');
      const f = this.getKeyCenter('f');
      const j = this.getKeyCenter('j');
      const semi = this.getKeyCenter(';');
      const space = this.getKeyCenter('SPACE');
      if (!a || !f || !j || !semi || !space) return null;

      const scale = Math.max(0.65, Math.min(1.18, a.w / 62));

      const leftPalm = {
        x1: a.x - a.w * 0.46,
        x2: f.x + f.w * 0.56,
        top: space.y + space.h * 0.16,
        bot: H - 5,
      };
      const rightPalm = {
        x1: j.x - j.w * 0.56,
        x2: semi.x + semi.w * 0.46,
        top: space.y + space.h * 0.16,
        bot: H - 5,
      };

      const makePalmPath = (p, side) => {
        const w = p.x2 - p.x1;
        const midX = p.x1 + w / 2;
        const rTop = side === 'L' ? 0.16 : 0.10;
        const lTop = side === 'L' ? 0.10 : 0.16;
        const d = [
          `M ${p.x1 + w * 0.12} ${p.bot - 6}`,
          `Q ${p.x1 - w * 0.04} ${p.top + 32}, ${p.x1 + w * 0.08} ${p.top + 22 * lTop * 4}`,
          `Q ${midX} ${p.top - 8}, ${p.x2 - w * 0.08} ${p.top + 22 * rTop * 4}`,
          `Q ${p.x2 + w * 0.04} ${p.top + 32}, ${p.x2 - w * 0.12} ${p.bot - 6}`,
          `Q ${midX} ${p.bot + 1}, ${p.x1 + w * 0.12} ${p.bot - 6}`,
          'Z',
        ].join(' ');
        return d;
      };

      this.palmL.setAttribute('d', makePalmPath(leftPalm, 'L'));
      this.palmR.setAttribute('d', makePalmPath(rightPalm, 'R'));

      const labelY = Math.min(H - 14, space.y + space.h * 0.92);
      this.wristL.setAttribute('x', String((leftPalm.x1 + leftPalm.x2) / 2));
      this.wristL.setAttribute('y', String(labelY));
      this.wristR.setAttribute('x', String((rightPalm.x1 + rightPalm.x2) / 2));
      this.wristR.setAttribute('y', String(labelY));

      const knuckles = {};
      FINGER_META.forEach((fm) => {
        const p = fm.hand === 'L' ? leftPalm : rightPalm;
        const pw = p.x2 - p.x1;
        knuckles[fm.id] = {
          x: p.x1 + pw * fm.knuckleFrac[0],
          y: p.top + (p.bot - p.top) * fm.knuckleFrac[1] * 0.48,
        };
      });

      return { W, H, scale, knuckles };
    }

    setInstruction(inst) {
      this.lastInst = inst || null;
      this.measureAndSync(false);
    }

    measureAndSync(instant = false) {
      const layout = this.computePalms();
      if (!layout) return;
      this.baseAnchors = layout;

      const inst = this.lastInst;
      const activePrimary = inst && inst.primaryFinger ? inst.primaryFinger.id : null;
      const activeShift = inst && inst.shiftFinger ? inst.shiftFinger.id : null;

      FINGER_META.forEach((fm) => {
        let targetPt = this.getKeyCenter(fm.rest, fm.restOffset[0], fm.restOffset[1]);
        let active = false;
        let isShift = false;

        if (inst && fm.id === activePrimary && inst.baseId) {
          const offsetX = fm.id === 'R_THUMB' ? 0.14 : fm.id === 'L_THUMB' ? -0.14 : 0;
          const pt = this.getKeyCenter(inst.baseId, offsetX, 0.04);
          if (pt) {
            targetPt = pt;
            active = true;
          }
        } else if (inst && fm.id === activeShift && inst.shiftKeyId) {
          const pt = this.getKeyCenter(inst.shiftKeyId, 0, 0.06);
          if (pt) {
            targetPt = pt;
            active = true;
            isShift = true;
          }
        }

        if (!targetPt) targetPt = { x: layout.knuckles[fm.id].x, y: layout.knuckles[fm.id].y - 50 };

        this.targets[fm.id] = {
          x: targetPt.x,
          y: targetPt.y,
          active,
          isShift,
          color: isShift ? '#f59e0b' : FINGERS[fm.id].color,
        };

        if (instant || !this.current[fm.id]) {
          this.current[fm.id] = { x: targetPt.x, y: targetPt.y, press: 0 };
        }
      });

      this.drawFrame();
      this.ensureLoop();
    }

    triggerPress(fingerId) {
      if (this.current[fingerId]) {
        this.current[fingerId].press = 1;
        this.ensureLoop();
      }
    }

    ensureLoop() {
      if (this.rafId) return;
      const tick = () => {
        let moving = false;
        for (const fm of FINGER_META) {
          const cur = this.current[fm.id];
          const tgt = this.targets[fm.id];
          if (!cur || !tgt) continue;
          const dx = tgt.x - cur.x;
          const dy = tgt.y - cur.y;
          cur.x += dx * 0.28;
          cur.y += dy * 0.28;
          if (cur.press > 0.01) {
            cur.press *= 0.72;
            moving = true;
          } else {
            cur.press = 0;
          }
          if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) moving = true;
        }
        this.drawFrame();
        if (moving) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.rafId = null;
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }

    drawFrame() {
      if (!this.baseAnchors) return;
      const { scale, knuckles } = this.baseAnchors;

      FINGER_META.forEach((fm) => {
        const ref = this.fingerEls[fm.id];
        const k = knuckles[fm.id];
        const cur = this.current[fm.id];
        const tgt = this.targets[fm.id];
        if (!k || !cur || !tgt) return;

        // Slight natural curve inward toward center of palm
        const bendSign = fm.hand === 'L' ? 1 : -1;
        const dx = cur.x - k.x;
        const dy = cur.y - k.y;
        const isThumb = fm.id.includes('THUMB');
        const cx = k.x + dx * 0.45 + (isThumb ? bendSign * 8 * scale : bendSign * -5 * scale);
        const cy = k.y + dy * 0.45 + (isThumb ? 12 * scale : 0);

        const d = `M ${k.x.toFixed(1)} ${k.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)}, ${cur.x.toFixed(1)} ${cur.y.toFixed(1)}`;
        const pressShrink = cur.press * 3.5;
        const fw = Math.max(12, (fm.width * scale) - pressShrink);

        ref.outer.setAttribute('d', d);
        ref.outer.setAttribute('stroke-width', (fw + 3.2).toFixed(1));

        ref.body.setAttribute('d', d);
        ref.body.setAttribute('stroke-width', fw.toFixed(1));

        if (tgt.active) {
          ref.g.classList.add('is-active');
          ref.body.style.stroke = tgt.color;
          ref.body.style.opacity = '0.50';
          ref.outer.style.stroke = '#ffffff';
          ref.outer.style.opacity = '0.62';
          ref.ring.setAttribute('cx', cur.x.toFixed(1));
          ref.ring.setAttribute('cy', cur.y.toFixed(1));
          ref.ring.setAttribute('r', (fw * 0.78 + cur.press * 8).toFixed(1));
          ref.ring.style.stroke = tgt.color;
          ref.ring.style.fill = tgt.color;
        } else {
          ref.g.classList.remove('is-active');
          ref.body.style.stroke = '';
          ref.body.style.opacity = '';
          ref.outer.style.stroke = '';
          ref.outer.style.opacity = '';
        }

        // Knuckle crease
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const jx = k.x + dx * 0.42;
        const jy = k.y + dy * 0.42;
        const jHalf = fw * 0.30;
        ref.joint.setAttribute('x1', (jx - nx * jHalf).toFixed(1));
        ref.joint.setAttribute('y1', (jy - ny * jHalf).toFixed(1));
        ref.joint.setAttribute('x2', (jx + nx * jHalf).toFixed(1));
        ref.joint.setAttribute('y2', (jy + ny * jHalf).toFixed(1));

        // Fingernail oriented toward tip
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        ref.nail.setAttribute('cx', cur.x.toFixed(1));
        ref.nail.setAttribute('cy', cur.y.toFixed(1));
        ref.nail.setAttribute('rx', (fw * 0.28).toFixed(1));
        ref.nail.setAttribute('ry', (fw * 0.34).toFixed(1));
        ref.nail.setAttribute('transform', `rotate(${angle.toFixed(1)} ${cur.x.toFixed(1)} ${cur.y.toFixed(1)})`);
      });
    }
  }

  // Celebratory Confetti Engine
  let confettiCanvas = null;
  let confettiParticles = [];
  let confettiRaf = null;

  function ensureConfettiCanvas() {
    if (confettiCanvas) return confettiCanvas;
    confettiCanvas = document.createElement('canvas');
    confettiCanvas.className = 'confetti-canvas';
    document.body.appendChild(confettiCanvas);
    return confettiCanvas;
  }

  function confetti(count = 90) {
    const c = ensureConfettiCanvas();
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    const colors = ['#0f766e', '#14b8a6', '#f59e0b', '#ec4899', '#6366f1', '#10b981', '#ef4444', '#fbbf24'];
    for (let i = 0; i < count; i++) {
      confettiParticles.push({
        x: c.width * (0.2 + Math.random() * 0.6),
        y: c.height * 0.25 + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 13,
        vy: -5 - Math.random() * 10,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 14,
        color: colors[i % colors.length],
        life: 1,
      });
    }
    if (!confettiRaf) {
      const ctx = c.getContext('2d');
      const step = () => {
        ctx.clearRect(0, 0, c.width, c.height);
        confettiParticles = confettiParticles.filter((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.34;
          p.vx *= 0.99;
          p.rot += p.vrot;
          p.life -= 0.008;
          if (p.life <= 0 || p.y > c.height + 30) return false;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
          return true;
        });
        if (confettiParticles.length) {
          confettiRaf = requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, c.width, c.height);
          confettiRaf = null;
        }
      };
      confettiRaf = requestAnimationFrame(step);
    }
  }

  // Floating pop text (+XP, COMBO x3, etc.)
  function floatText(text, x, y, color = 'var(--accent)') {
    const div = document.createElement('div');
    div.className = 'float-fx';
    div.textContent = text;
    div.style.left = x + 'px';
    div.style.top = y + 'px';
    div.style.color = color;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 950);
  }

  global.RHG_HANDS = { HandGuide, confetti, floatText };
})(window);
