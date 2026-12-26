// 16-bit Retro Chiptune & SFX Web Audio Engine (Zero external files)
window.RetroAudio = (() => {
  let ctx = null;
  let muted = false;
  let engineOsc = null;
  let engineGain = null;
  let bgmTimer = null;
  let bgmStep = 0;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = "square", volume = 0.12, slideTo = null, delay = 0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function startEngine() {
    const c = ensureCtx();
    if (!c) return;
    if (engineOsc) return;
    engineOsc = c.createOscillator();
    engineGain = c.createGain();
    engineOsc.type = "sawtooth";
    engineOsc.frequency.value = 65;
    engineGain.gain.value = muted ? 0 : 0.04;
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;
    engineOsc.connect(filter);
    filter.connect(engineGain);
    engineGain.connect(c.destination);
    engineOsc.start();
  }

  function updateEngine(speedRatio, isBoosting, isPaused) {
    if (!engineOsc || !engineGain || !ctx) return;
    if (muted || isPaused) {
      engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      return;
    }
    const baseFreq = 58 + speedRatio * 135 + (isBoosting ? 45 : 0);
    engineOsc.frequency.setTargetAtTime(baseFreq, ctx.currentTime, 0.04);
    engineGain.gain.setTargetAtTime(0.032 + speedRatio * 0.025, ctx.currentTime, 0.05);
  }

  function stopEngine() {
    if (engineOsc) {
      try { engineOsc.stop(); } catch (_) {}
      engineOsc.disconnect();
      engineOsc = null;
      engineGain = null;
    }
  }

  // Cheerful SNES-style racing BGM loop
  const MELODY = [
    523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
    523.25, 587.33, 659.25, 783.99, 1046.5, 880.0, 783.99, 0,
    698.46, 880.0, 1046.5, 880.0, 783.99, 659.25, 523.25, 659.25,
    587.33, 659.25, 783.99, 659.25, 523.25, 0, 392.0, 0
  ];
  const BASS = [
    130.81, 130.81, 196.0, 196.0, 174.61, 174.61, 196.0, 196.0,
    130.81, 130.81, 164.81, 164.81, 174.61, 174.61, 196.0, 196.0
  ];

  function startBgm(tempoScale = 1) {
    stopBgm();
    bgmStep = 0;
    const intervalMs = Math.round(150 / tempoScale);
    bgmTimer = setInterval(() => {
      if (muted || !ctx || ctx.state !== "running") return;
      const note = MELODY[bgmStep % MELODY.length];
      const bass = BASS[Math.floor(bgmStep / 2) % BASS.length];
      if (note > 0) {
        playTone(note, 0.11, "square", 0.032);
      }
      if (bgmStep % 2 === 0 && bass > 0) {
        playTone(bass, 0.18, "triangle", 0.045);
      }
      bgmStep++;
    }, intervalMs);
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function setMuted(next) {
    muted = next;
    if (engineGain && ctx) {
      engineGain.gain.setTargetAtTime(muted ? 0 : 0.035, ctx.currentTime, 0.03);
    }
  }

  return {
    isMuted: () => muted,
    toggleMute: () => { setMuted(!muted); return muted; },
    startEngine,
    updateEngine,
    stopEngine,
    startBgm,
    stopBgm,
    sfxCountdown: (go) => {
      if (go) {
        playTone(880, 0.32, "square", 0.14);
        playTone(1318.5, 0.35, "square", 0.11, null, 0.04);
      } else {
        playTone(440, 0.18, "square", 0.11);
      }
    },
    sfxCoin: () => {
      playTone(987.77, 0.07, "square", 0.09);
      playTone(1318.5, 0.16, "square", 0.09, null, 0.06);
    },
    sfxBoost: () => {
      playTone(320, 0.28, "sawtooth", 0.11, 980);
      playTone(520, 0.26, "square", 0.08, 1240, 0.05);
    },
    sfxHop: () => {
      playTone(260, 0.09, "triangle", 0.1, 520);
    },
    sfxItemTick: () => {
      playTone(620 + Math.random() * 260, 0.045, "square", 0.06);
    },
    sfxItemGet: () => {
      playTone(523.25, 0.08, "square", 0.1);
      playTone(659.25, 0.08, "square", 0.1, null, 0.07);
      playTone(1046.5, 0.2, "square", 0.12, null, 0.14);
    },
    sfxShell: () => {
      playTone(680, 0.15, "sawtooth", 0.11, 180);
    },
    sfxSpinout: () => {
      playTone(520, 0.35, "sawtooth", 0.12, 110);
      playTone(390, 0.35, "square", 0.09, 95, 0.06);
    },
    sfxLightning: () => {
      playTone(1200, 0.18, "sawtooth", 0.13, 140);
      playTone(900, 0.28, "square", 0.11, 90, 0.12);
    },
    sfxLap: (finalLap) => {
      const notes = finalLap ? [523, 659, 784, 1046, 1318] : [523, 659, 784, 1046];
      notes.forEach((n, i) => playTone(n, 0.12, "square", 0.1, null, i * 0.08));
    },
    sfxFinish: (won) => {
      const notes = won
        ? [523, 659, 784, 1046, 784, 1046, 1318]
        : [392, 349, 330, 293];
      notes.forEach((n, i) => playTone(n, 0.16, "square", 0.11, null, i * 0.1));
    }
  };
})();
