/**
 * Procedural Analog Sound Engine (Web Audio API)
 * Synthesizes desert wind, 60Hz power-line/CRT hum, projector clacks,
 * relay clicks, pitch-drifting sitcom chords, and Wishing Well coin drops.
 */

class AnalogAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this.ambientNodes = [];
    this.currentMode = "silent";
    this.crankEngine = null;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.enabled ? 0.32 : 0.0;
    this.master.connect(this.ctx.destination);
  }

  ensureUnlocked() {
    this.init();
    if (!this.ctx || !this.enabled) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume().then(() => {
        if (this.enabled && this.ambientNodes.length === 0 && this.currentMode !== "silent") {
          this.setAmbient(this.currentMode);
        }
      });
    } else if (this.ambientNodes.length === 0 && this.currentMode !== "silent") {
      this.setAmbient(this.currentMode);
    }
  }

  toggle() {
    this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    this.enabled = !this.enabled;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.enabled ? 0.32 : 0.0, now, 0.08);
    if (this.enabled) {
      this.playClick(740, 0.03);
      this.setAmbient(this.currentMode);
    }
    return this.enabled;
  }

  stopAmbient() {
    for (const item of this.ambientNodes) {
      try {
        item.stop?.();
        item.disconnect?.();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.ambientNodes = [];
  }

  createNoiseBuffer(seconds = 2) {
    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sampleRate * seconds, sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 2.4;
    }
    return buffer;
  }

  setAmbient(mode) {
    this.currentMode = mode;
    if (!this.ctx || !this.enabled) return;

    this.stopAmbient();
    const now = this.ctx.currentTime;

    if (mode === "sky" || mode === "haywoods") {
      // Filtered desert wind
      const src = this.ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(3);
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = mode === "sky" ? 290 : 210;
      filter.Q.value = 1.6;

      const windGain = this.ctx.createGain();
      windGain.gain.value = mode === "sky" ? 0.22 : 0.14;

      // Subtle 60Hz power-line hum
      const hum = this.ctx.createOscillator();
      hum.type = "sine";
      hum.frequency.value = mode === "sky" ? 60 : 58;
      const humGain = this.ctx.createGain();
      humGain.gain.value = 0.045;

      src.connect(filter).connect(windGain).connect(this.master);
      hum.connect(humGain).connect(this.master);
      src.start(now);
      hum.start(now);
      this.ambientNodes.push(src, filter, windGain, hum, humGain);
    } else if (mode === "gordys") {
      // Quiet empty soundstage room tone + warm low-passed VHS tape hiss (no high-pitched whine)
      const hiss = this.ctx.createBufferSource();
      hiss.buffer = this.createNoiseBuffer(3);
      hiss.loop = true;
      const hissFilter = this.ctx.createBiquadFilter();
      hissFilter.type = "lowpass";
      hissFilter.frequency.value = 460;
      const hissGain = this.ctx.createGain();
      hissGain.gain.value = 0.1;

      const hum = this.ctx.createOscillator();
      hum.type = "sine";
      hum.frequency.value = 60;
      const humGain = this.ctx.createGain();
      humGain.gain.value = 0.035;

      hiss.connect(hissFilter).connect(hissGain).connect(this.master);
      hum.connect(humGain).connect(this.master);
      hiss.start(now);
      hum.start(now);
      this.ambientNodes.push(hiss, hissFilter, hissGain, hum, humGain);
    } else if (mode === "jupiters") {
      // Dusty carnival wind + distant organ drone
      const drone = this.ctx.createOscillator();
      drone.type = "triangle";
      drone.frequency.value = 146.83; // D3
      const droneGain = this.ctx.createGain();
      droneGain.gain.value = 0.05;
      drone.connect(droneGain).connect(this.master);
      drone.start(now);
      this.ambientNodes.push(drone, droneGain);
    } else if (mode === "sky-deep") {
      // Vast abyssal high-altitude wind + haunting harmonic fifth drone
      const src = this.ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(3);
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 190;

      const windGain = this.ctx.createGain();
      windGain.gain.value = 0.28;

      const subA = this.ctx.createOscillator();
      subA.type = "sine";
      subA.frequency.value = 46.25; // F#1
      const subB = this.ctx.createOscillator();
      subB.type = "triangle";
      subB.frequency.value = 69.3; // C#2
      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.08;

      src.connect(filter).connect(windGain).connect(this.master);
      subA.connect(subGain).connect(this.master);
      subB.connect(subGain).connect(this.master);
      src.start(now);
      subA.start(now);
      subB.start(now);
      this.ambientNodes.push(src, filter, windGain, subA, subB, subGain);
    } else if (mode === "oprah") {
      // Clean, hyper-modern 2026 minimalist studio shimmer (zero analog noise)
      const padA = this.ctx.createOscillator();
      padA.type = "sine";
      padA.frequency.value = 110; // A2
      const padB = this.ctx.createOscillator();
      padB.type = "sine";
      padB.frequency.value = 164.81; // E3
      const padC = this.ctx.createOscillator();
      padC.type = "sine";
      padC.frequency.value = 329.63; // E4

      const padGain = this.ctx.createGain();
      padGain.gain.value = 0.032;

      padA.connect(padGain).connect(this.master);
      padB.connect(padGain).connect(this.master);
      padC.connect(padGain).connect(this.master);
      padA.start(now);
      padB.start(now);
      padC.start(now);
      this.ambientNodes.push(padA, padB, padC, padGain);
    }
  }

  playClick(freq = 620, duration = 0.025) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + duration);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + duration);
  }

  playProjectorClack() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.032);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.036);
  }

  playSitcomSting(detuneCents = 0) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const notes = [261.63, 329.63, 392.0, 523.25];
    notes.forEach((hz, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(hz, now + idx * 0.06);
      osc.detune.setValueAtTime(detuneCents, now + idx * 0.06);
      osc.detune.linearRampToValueAtTime(detuneCents - 180, now + idx * 0.06 + 0.45);
      gain.gain.setValueAtTime(0.08, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.48);
      osc.connect(gain).connect(this.master);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.5);
    });
  }

  playCoinDrop() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    [1318.5, 1975.5, 2637.0].forEach((hz, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(hz, now + i * 0.055);
      gain.gain.setValueAtTime(0.12, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.24);
      osc.connect(gain).connect(this.master);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.26);
    });
  }

  playLowPulse() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(52, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.8);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.86);
  }

  playBalloonPop() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(0.25);
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.14);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(now);
    src.stop(now + 0.18);
  }

  setDuck(ducked) {
    if (!this.ctx || !this.enabled || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(ducked ? 0.04 : 0.32, now, 0.08);
  }

  playEmpPowerDown() {
    if (!this.ctx || !this.enabled) return;
    this.stopAmbient();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(22, now + 0.72);
    const lpf = this.ctx.createBiquadFilter();
    lpf.type = "lowpass";
    lpf.frequency.setValueAtTime(420, now);
    lpf.frequency.exponentialRampToValueAtTime(60, now + 0.72);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
    osc.connect(lpf).connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  playApertureVortex() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;

    // Rising wind vortex
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(3.2);
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(120, now);
    bp.frequency.exponentialRampToValueAtTime(1100, now + 2.4);
    bp.Q.value = 2.4;
    const wGain = this.ctx.createGain();
    wGain.gain.setValueAtTime(0.02, now);
    wGain.gain.linearRampToValueAtTime(0.45, now + 2.3);
    wGain.gain.exponentialRampToValueAtTime(0.001, now + 2.9);
    src.connect(bp).connect(wGain).connect(this.master);
    src.start(now);
    src.stop(now + 3.0);

    // Sub-bass swell
    const sub = this.ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(38, now);
    sub.frequency.linearRampToValueAtTime(64, now + 2.4);
    const sGain = this.ctx.createGain();
    sGain.gain.setValueAtTime(0.01, now);
    sGain.gain.linearRampToValueAtTime(0.32, now + 2.3);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
    sub.connect(sGain).connect(this.master);
    sub.start(now);
    sub.stop(now + 2.85);
  }

  /**
   * 65mm Hand-Crank / Lawnmower-Start Flywheel Engine
   * Continuously revs up with crank level (0..1) and sputters down to 0 when neglected.
   */
  startCrankEngine() {
    this.ensureUnlocked();
    if (!this.ctx || !this.enabled) return;
    if (this.crankEngine) return;

    const now = this.ctx.currentTime;

    // Primary sawtooth gear-train oscillator
    const motorOsc = this.ctx.createOscillator();
    motorOsc.type = "sawtooth";
    motorOsc.frequency.setValueAtTime(24, now);

    // Sub-harmonic mechanical chug
    const chugOsc = this.ctx.createOscillator();
    chugOsc.type = "triangle";
    chugOsc.frequency.setValueAtTime(12, now);

    // Sputter LFO modulating filter & amplitude like a lawnmower starter
    const lfo = this.ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(7, now);
    const lfoDepth = this.ctx.createGain();
    lfoDepth.gain.setValueAtTime(90, now);

    const lpf = this.ctx.createBiquadFilter();
    lpf.type = "lowpass";
    lpf.frequency.setValueAtTime(160, now);
    lpf.Q.value = 3.2;
    lfo.connect(lfoDepth).connect(lpf.frequency);

    // Mechanical transport hiss/gear whir
    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = this.createNoiseBuffer(2);
    noiseSrc.loop = true;
    const noiseBp = this.ctx.createBiquadFilter();
    noiseBp.type = "bandpass";
    noiseBp.frequency.setValueAtTime(420, now);
    noiseBp.Q.value = 1.8;
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);

    const outGain = this.ctx.createGain();
    outGain.gain.setValueAtTime(0.0001, now);

    motorOsc.connect(lpf);
    chugOsc.connect(lpf);
    lpf.connect(outGain);
    noiseSrc.connect(noiseBp).connect(noiseGain).connect(outGain);
    outGain.connect(this.master);

    motorOsc.start(now);
    chugOsc.start(now);
    lfo.start(now);
    noiseSrc.start(now);

    this.crankEngine = {
      motorOsc,
      chugOsc,
      lfo,
      lfoDepth,
      lpf,
      noiseSrc,
      noiseBp,
      noiseGain,
      outGain
    };
  }

  updateCrankEngine(level) {
    if (!this.ctx || !this.enabled) return;
    const lv = Math.max(0, Math.min(1, level));
    if (lv <= 0.005) {
      if (this.crankEngine) {
        const now = this.ctx.currentTime;
        this.crankEngine.outGain.gain.setTargetAtTime(0.0001, now, 0.05);
        this.crankEngine.motorOsc.frequency.setTargetAtTime(18, now, 0.06);
        this.crankEngine.chugOsc.frequency.setTargetAtTime(9, now, 0.06);
      }
      return;
    }

    if (!this.crankEngine) this.startCrankEngine();
    if (!this.crankEngine) return;

    const now = this.ctx.currentTime;
    const e = this.crankEngine;
    // Pitch climbs from heavy sputtering chug (32Hz) to tight 24fps flywheel whir (148Hz)
    const motorHz = 32 + Math.pow(lv, 1.25) * 116;
    const chugHz = motorHz * 0.5;
    const lfoHz = 7.5 + lv * 22;
    const cutoff = 180 + lv * 980;
    const vol = 0.03 + lv * 0.24;

    e.motorOsc.frequency.setTargetAtTime(motorHz, now, 0.055);
    e.chugOsc.frequency.setTargetAtTime(chugHz, now, 0.055);
    e.lfo.frequency.setTargetAtTime(lfoHz, now, 0.06);
    e.lpf.frequency.setTargetAtTime(cutoff, now, 0.055);
    e.noiseBp.frequency.setTargetAtTime(360 + lv * 1450, now, 0.06);
    e.noiseGain.gain.setTargetAtTime(0.06 + lv * 0.16, now, 0.06);
    e.outGain.gain.setTargetAtTime(vol, now, 0.045);
  }

  pulseCrankPull(level) {
    this.ensureUnlocked();
    if (!this.ctx || !this.enabled) return;
    const lv = Math.max(0, Math.min(1, level));
    const now = this.ctx.currentTime;

    // Ratchet pawl catch + starter cord yank transient
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    const startHz = 115 + lv * 240;
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(startHz * 0.42, now + 0.075);

    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(520 + lv * 900, now);
    bp.Q.value = 1.6;

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(bp).connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  stallCrankEngine() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(68, now);
    osc.frequency.exponentialRampToValueAtTime(22, now + 0.24);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.28);
    this.updateCrankEngine(0);
  }

  stopCrankEngine() {
    if (!this.crankEngine) return;
    const e = this.crankEngine;
    this.crankEngine = null;
    try {
      e.motorOsc.stop();
      e.chugOsc.stop();
      e.lfo.stop();
      e.noiseSrc.stop();
    } catch {
      // Ignore already stopped nodes
    }
    [e.motorOsc, e.chugOsc, e.lfo, e.lfoDepth, e.lpf, e.noiseSrc, e.noiseBp, e.noiseGain, e.outGain].forEach(
      (n) => {
        try {
          n.disconnect();
        } catch {
          // Ignore already disconnected nodes
        }
      }
    );
  }

  playShutterLock() {
    this.ensureUnlocked();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;

    // Crisp 65mm mechanical focal-plane shutter snap
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(0.2);
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.exponentialRampToValueAtTime(240, now + 0.12);
    bp.Q.value = 1.4;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.5, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(bp).connect(nGain).connect(this.master);
    src.start(now);
    src.stop(now + 0.16);

    // Heavy metallic lock thud
    const thud = this.ctx.createOscillator();
    const tGain = this.ctx.createGain();
    thud.type = "sine";
    thud.frequency.setValueAtTime(140, now);
    thud.frequency.exponentialRampToValueAtTime(36, now + 0.34);
    tGain.gain.setValueAtTime(0.32, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    thud.connect(tGain).connect(this.master);
    thud.start(now);
    thud.stop(now + 0.4);
  }

  playGlassTap() {
    this.ensureUnlocked();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playBroadcastBreach() {
    this.ensureUnlocked();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    // Bright digital flash chime ascending into modern clarity
    [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(hz, now + i * 0.045);
      gain.gain.setValueAtTime(0.11, now + i * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.42);
      osc.connect(gain).connect(this.master);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.45);
    });
  }
}

export const audio = new AnalogAudioEngine();
