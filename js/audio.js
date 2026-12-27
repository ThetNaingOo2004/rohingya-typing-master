/* Procedural Web Audio API sound engine for tactile typing & game feedback.
 * Zero external audio assets required.
 */
(function (global) {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function note(freq, duration, { type = 'sine', volume = 0.06, delay = 0, slideTo = null } = {}) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  // Pleasant ascending pentatonic pitch scale for combo streaks
  const SCALE = [440, 494, 523, 587, 659, 740, 784, 880, 988, 1047];

  global.RHG_AUDIO = {
    setEnabled(val) {
      enabled = !!val;
    },
    isEnabled() {
      return enabled;
    },
    keyOk(combo = 0) {
      const pitch = SCALE[Math.min(Math.floor(combo / 3), SCALE.length - 1)];
      note(pitch, 0.065, { type: 'triangle', volume: 0.055, slideTo: pitch * 1.04 });
      note(140 + (combo % 5) * 8, 0.022, { type: 'sine', volume: 0.03 });
    },
    keyErr() {
      note(175, 0.12, { type: 'sawtooth', volume: 0.05, slideTo: 115 });
    },
    zap(combo = 0) {
      const base = 520 + Math.min(combo * 18, 360);
      note(base, 0.09, { type: 'triangle', volume: 0.07, slideTo: base * 1.6 });
      note(base * 1.25, 0.11, { type: 'sine', volume: 0.045, delay: 0.03 });
    },
    miss() {
      note(210, 0.22, { type: 'sawtooth', volume: 0.07, slideTo: 95 });
    },
    powerUp() {
      [523, 659, 784, 1047].forEach((f, i) => {
        note(f, 0.14, { type: 'triangle', volume: 0.065, delay: i * 0.05 });
      });
    },
    achievement() {
      [659, 784, 988, 1319].forEach((f, i) => {
        note(f, 0.22, { type: 'sine', volume: 0.065, delay: i * 0.065 });
      });
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        note(f, 0.34, { type: 'triangle', volume: 0.07, delay: i * 0.09 });
      });
    },
    levelUp() {
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((f, i) => {
        note(f, 0.32, { type: 'triangle', volume: 0.075, delay: i * 0.075 });
      });
    },
  };
})(window);
