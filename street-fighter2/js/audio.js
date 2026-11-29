// =============================================================================
// AUDIO.JS — Motor de Audio Retro 8-Bits / 16-Bits (Web Audio API)
// Himno Nacional del Ecuador ("Salve, Oh Patria") + Banda Sonora de Combate
// =============================================================================

const F_NOTES = {
  'C2': 65.41, 'C#2': 69.30, 'D2': 73.42, 'Eb2': 77.78, 'E2': 82.41, 'F2': 87.31, 'F#2': 92.50, 'G2': 98.00, 'Ab2': 103.83, 'A2': 110.00, 'Bb2': 116.54, 'B2': 123.47,
  'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'Eb3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'Ab3': 207.65, 'A3': 220.00, 'Bb3': 233.08, 'B3': 246.94,
  'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'Eb4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'Ab4': 415.30, 'A4': 440.00, 'Bb4': 466.16, 'B4': 493.88,
  'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'Eb5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'Ab5': 830.61, 'A5': 880.00, 'Bb5': 932.33, 'B5': 987.77,
  'C6': 1046.50
};

const RetroAudio = {
  ctx: null,
  masterGain: null,
  isMuted: false,
  currentTrack: null,
  schedulerTimer: null,
  nextStepTime: 0,
  currentStep: 0,
  noiseBuffer: null,

  init() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.65, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
      this.crearBufferRuido();
    }
  },

  resumeAudio() {
    try {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      if (this.currentTrack && !this.schedulerTimer) {
        if (this.currentTrack === 'select') this.startSelectBGM();
        else if (this.currentTrack === 'fight') this.startFightBGM();
      }
    } catch (e) { }
  },

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.65, this.ctx.currentTime);
    }
    return this.isMuted;
  },

  crearBufferRuido() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 1.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  },

  playTone(time, freq, type, duration, vol) {
    if (this.isMuted || !this.ctx || !freq) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + duration);
    } catch (e) { }
  },

  playKick(time) {
    if (this.isMuted || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, time);
      osc.frequency.exponentialRampToValueAtTime(35, time + 0.08);
      gain.gain.setValueAtTime(0.4, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + 0.09);
    } catch (e) { }
  },

  playSnare(time) {
    if (this.isMuted || !this.ctx || !this.noiseBuffer) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(900, time);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.22, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(time);
      src.stop(time + 0.12);

      const osc = this.ctx.createOscillator();
      const oGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, time);
      osc.frequency.exponentialRampToValueAtTime(80, time + 0.07);
      oGain.gain.setValueAtTime(0.18, time);
      oGain.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
      osc.connect(oGain);
      oGain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + 0.07);
    } catch (e) { }
  },

  playHiHat(time, isOpen = false) {
    if (this.isMuted || !this.ctx || !this.noiseBuffer) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(5000, time);
      const gain = this.ctx.createGain();
      const dur = isOpen ? 0.08 : 0.035;
      gain.gain.setValueAtTime(isOpen ? 0.12 : 0.07, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(time);
      src.stop(time + dur);
    } catch (e) { }
  },

  startSelectBGM() {
    this.init();
    if (this.currentTrack === 'select' && this.schedulerTimer) return;
    this.stopBGM();
    this.currentTrack = 'select';
    this.currentStep = 0;
    this.nextStepTime = this.ctx ? this.ctx.currentTime + 0.05 : 0;
    this.schedulerTimer = setInterval(() => this.programarPasoBGM(), 40);
  },

  startFightBGM() {
    this.init();
    if (this.currentTrack === 'fight' && this.schedulerTimer) return;
    this.stopBGM();
    this.currentTrack = 'fight';
    this.currentStep = 0;
    this.nextStepTime = this.ctx ? this.ctx.currentTime + 0.05 : 0;
    this.schedulerTimer = setInterval(() => this.programarPasoBGM(), 40);
  },

  stopBGM() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.currentTrack = null;
  },

  programarPasoBGM() {
    if (!this.ctx || !this.currentTrack) return;
    if (this.ctx.state === 'suspended') return;

    const lookahead = 0.16;
    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      if (this.currentTrack === 'select') {
        this.despacharPasoHimnoEcuador(this.currentStep, this.nextStepTime);
        const stepDur = (60 / 108) / 4; // Tempo marcial solemne 8-bits (108 BPM)
        this.nextStepTime += stepDur;
        this.currentStep = (this.currentStep + 1) % 128;
      } else if (this.currentTrack === 'fight') {
        this.despacharPasoFight(this.currentStep, this.nextStepTime);
        const stepDur = (60 / 128) / 4; // 128 BPM
        this.nextStepTime += stepDur;
        this.currentStep = (this.currentStep + 1) % 128;
      }
    }
  },

  // Himno Nacional del Ecuador ("Salve, Oh Patria") en 8-bits
  despacharPasoHimnoEcuador(step, time) {
    // Línea melódica principal en onda cuadrada 8-bits (Coro completo)
    const melody = {
      // Fanfarria inicial
      0: 'G4', 2: 'C5', 4: 'E5', 8: 'G5',
      // "¡Sal-ve, oh Pa-tria, mil ve-ces! ¡Oh Pa-tria!"
      14: 'G4', 16: 'C5', 20: 'E5', 22: 'D5', 24: 'C5', 26: 'B4', 28: 'A4', 30: 'G4', 32: 'G4',
      // "¡Glo-ria a ti! ¡Glo-ria a ti!"
      40: 'A4', 42: 'B4', 44: 'C5', 48: 'B4', 50: 'C5', 52: 'D5',
      // "Ya tu pe-cho, tu pe-cho re-bo-sa"
      56: 'E5', 58: 'E5', 60: 'F5', 62: 'E5', 64: 'D5', 66: 'C5', 68: 'B4', 70: 'A4', 72: 'G4',
      // "Go-zo y paz, ya tu pe-cho re-bo-sa;"
      76: 'F4', 78: 'G4', 80: 'A4', 82: 'B4', 84: 'C5', 86: 'D5', 88: 'E5', 90: 'D5', 92: 'C5', 94: 'B4',
      // "Y tu fren-te, tu fren-te ra-dio-sa"
      96: 'C5', 98: 'D5', 100: 'E5', 102: 'G5', 104: 'F5', 106: 'E5', 108: 'D5', 110: 'C5', 112: 'B4', 114: 'A4',
      // "Más que el sol con-tem-pla-mos lu-cir."
      116: 'G4', 118: 'A4', 120: 'B4', 121: 'C5', 122: 'D5', 123: 'E5', 124: 'D5', 125: 'C5', 126: 'C5'
    };

    if (melody[step] && F_NOTES[melody[step]]) {
      const freq = F_NOTES[melody[step]];
      this.playTone(time, freq, 'square', 0.24, 0.16);
      this.playTone(time, freq * 0.5, 'triangle', 0.24, 0.11);
    }

    // Bajo marcial sinfónico 8-bits
    const bassMap = {
      0: 'C3', 8: 'G2', 16: 'C3', 24: 'F2', 32: 'C3',
      40: 'F2', 44: 'C3', 48: 'G2', 52: 'G2',
      56: 'C3', 64: 'G2', 72: 'C3',
      76: 'F2', 84: 'C3', 92: 'G2',
      96: 'C3', 104: 'F2', 112: 'G2',
      116: 'G2', 120: 'G2', 124: 'C3'
    };
    if (bassMap[step] && F_NOTES[bassMap[step]]) {
      this.playTone(time, F_NOTES[bassMap[step]], 'triangle', 0.35, 0.24);
    }

    // Redoble de tambor marcial 8-bits
    if (step % 8 === 0) this.playKick(time);
    if (step % 8 === 4 || step === 12 || step === 13 || step === 127) this.playSnare(time);
  },

  despacharPasoFight(step, time) {
    const bassPattern = [
      'E2', 'E2', 'G2', 'E2', 'A2', 'E2', 'B2', 'A2', 'E2', 'E2', 'G2', 'E2', 'A2', 'G2', 'F#2', 'D2',
      'E2', 'E2', 'G2', 'E2', 'A2', 'E2', 'B2', 'A2', 'E2', 'E2', 'G2', 'E2', 'D2', 'D2', 'E2', 'G2',
      'C2', 'C2', 'E2', 'C2', 'D2', 'D2', 'F#2', 'D2', 'E2', 'E2', 'G2', 'E2', 'A2', 'G2', 'F#2', 'D2',
      'C2', 'C2', 'E2', 'C2', 'D2', 'D2', 'F#2', 'D2', 'E2', 'E2', 'E2', 'E2', 'G2', 'A2', 'B2', 'D3',
      'C2', 'C2', 'E2', 'C2', 'D2', 'D2', 'F#2', 'D2', 'E2', 'E2', 'G2', 'E2', 'A2', 'G2', 'F#2', 'D2',
      'C2', 'C2', 'E2', 'C2', 'D2', 'D2', 'F#2', 'D2', 'E2', 'E2', 'G2', 'E2', 'A2', 'G2', 'F#2', 'D2',
      'C2', 'C2', 'E2', 'C2', 'D2', 'D2', 'F#2', 'D2', 'E2', 'E2', 'G2', 'E2', 'A2', 'G2', 'F#2', 'D2',
      'C2', 'C2', 'E2', 'C2', 'D2', 'D2', 'F#2', 'D2', 'E2', 'E2', 'E2', 'E2', 'G2', 'A2', 'B2', 'D3'
    ];
    const bNote = bassPattern[step];
    if (bNote && F_NOTES[bNote]) {
      this.playTone(time, F_NOTES[bNote], 'sawtooth', 0.11, 0.22);
    }

    const leadNotes = {
      0: 'B4', 4: 'A4', 8: 'G4', 12: 'A4',
      16: 'B4', 20: 'D5', 24: 'B4', 28: 'A4',
      32: 'G4', 36: 'A4', 40: 'B4', 44: 'D5',
      48: 'E5', 56: 'D5', 60: 'B4',
      64: 'E5', 68: 'D5', 72: 'B4', 76: 'D5',
      80: 'E5', 84: 'G5', 88: 'F#5', 92: 'D5',
      96: 'E5', 100: 'D5', 104: 'B4', 108: 'A4',
      112: 'G4', 116: 'E4', 120: 'G4', 124: 'A4'
    };
    if (leadNotes[step] && F_NOTES[leadNotes[step]]) {
      const freq = F_NOTES[leadNotes[step]];
      this.playTone(time, freq, 'square', 0.28, 0.18);
      this.playTone(time, freq * 0.5, 'triangle', 0.28, 0.12);
    }

    if (step % 4 === 0) this.playKick(time);
    if (step % 8 === 4) this.playSnare(time);
    if (step % 2 === 0) this.playHiHat(time, step % 4 === 2);
  },

  play(freq, type = 'square', duration = 0.08, vol = 0.14) {
    if (this.isMuted) return;
    this.init();
    if (this.ctx) {
      this.playTone(this.ctx.currentTime, freq, type, duration, vol);
    }
  },
  cursor() { this.play(440, 'triangle', 0.05, 0.12); },
  confirm() {
    this.play(523, 'square', 0.09, 0.18);
    setTimeout(() => this.play(659, 'square', 0.14, 0.18), 85);
  },
  attack() { this.play(260, 'sawtooth', 0.07, 0.16); },
  hit() { this.play(130, 'square', 0.15, 0.24); },
  special(charId) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      switch (charId) {
        case 'alfaro':
        case 'calderon':
          this.playTone(now, 460, 'sawtooth', 0.22, 0.24);
          this.playTone(now + 0.06, 220, 'sawtooth', 0.18, 0.2);
          break;
        case 'saenz':
        case 'ruminahui':
          this.playTone(now, 160, 'sawtooth', 0.24, 0.28);
          this.playTone(now + 0.06, 420, 'square', 0.2, 0.24);
          break;
        case 'espejo':
          this.playTone(now, 880, 'square', 0.08, 0.22);
          this.playTone(now + 0.06, 320, 'sawtooth', 0.12, 0.22);
          this.playTone(now + 0.12, 740, 'square', 0.1, 0.22);
          break;
        case 'atahualpa':
          this.playTone(now, 587.33, 'triangle', 0.28, 0.3);
          this.playTone(now + 0.06, 1174.66, 'sine', 0.24, 0.25);
          break;
        case 'amaguana':
          this.playTone(now, 90, 'sine', 0.26, 0.35);
          this.playTone(now + 0.08, 180, 'sawtooth', 0.18, 0.25);
          break;
        case 'matilde':
          this.playTone(now, 659.25, 'sine', 0.25, 0.26);
          this.playTone(now + 0.07, 1318.5, 'triangle', 0.2, 0.22);
          break;
        default:
          this.fireball();
      }
    } catch (e) {
      this.fireball();
    }
  },
  fireball() { this.play(240, 'sawtooth', 0.22, 0.2); },
  specialHit() {
    this.play(90, 'sawtooth', 0.26, 0.3);
    setTimeout(() => this.play(60, 'square', 0.2, 0.25), 60);
  },
  jump() { this.play(280, 'sine', 0.14, 0.14); },
  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.play(freq, 'square', 0.18, 0.22), idx * 110);
    });
  }
};

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', () => RetroAudio.resumeAudio(), { once: false });
  window.addEventListener('pointerdown', () => RetroAudio.resumeAudio(), { once: false });
}
