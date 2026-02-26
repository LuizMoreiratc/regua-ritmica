import { AUDIO_CONSTANTS } from '../constants';
import { RhythmSoundType, ChordInfo } from '../types';

export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private nextNoteTime: number = 0.0;
  private current16thNote: number = 0;
  private totalSteps: number = 16;
  private timerID: number | undefined;
  private isPlaying: boolean = false;
  private pattern: boolean[] = Array(16).fill(false);
  private bpm: number = 100;

  private metronomeGain: number = 0.5;
  private rhythmGain: number = 0.7;
  private backingGain: number = 0.0;
  private rhythmType: RhythmSoundType = 'clap';
  private currentHarmony: ChordInfo | null = null;

  private onStepCallback: ((step: number) => void) | null = null;
  private currentBeatIndex: number = 0;

  constructor() {
    // Create AudioContext immediately (iOS fix: sync creation)
    try {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      this.audioContext = new AC();
    } catch (e) {
      console.warn('AudioContext creation failed', e);
    }
  }

  /**
   * iOS FIX: Call synchronously inside a click/touch handler (NO await before this).
   */
  public unlockAudio(): void {
    if (!this.audioContext) {
      try {
        const AC = window.AudioContext || (window as any).webkitAudioContext;
        this.audioContext = new AC();
      } catch (e) { return; }
    }

    // Resume synchronously — do NOT await
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume().catch(e => console.warn('resume failed', e));
    }

    // Play nearly-silent oscillator to wake DSP
    try {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      osc.frequency.value = 220;
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(this.audioContext.destination);
      osc.start(0);
      osc.stop(0.01);
    } catch (e) {}

    // HTML5 Audio unlock for iOS mute switch
    try {
      const audio = new Audio();
      audio.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      audio.volume = 0.001;
      audio.play().catch(() => {});
    } catch (e) {}
  }

  public setTotalSteps(steps: number) {
    this.totalSteps = steps;
    if (this.current16thNote >= this.totalSteps) this.current16thNote = 0;
  }

  public setCallback(callback: (step: number) => void) {
    this.onStepCallback = callback;
  }

  public setPattern(pattern: boolean[]) {
    this.pattern = [...pattern];
  }

  public setBPM(bpm: number) {
    this.bpm = bpm;
  }

  public setRhythmType(type: RhythmSoundType) {
    this.rhythmType = type;
  }

  public setHarmony(harmony: ChordInfo | null) {
    this.currentHarmony = harmony;
  }

  public setVolumes(metronome: number, rhythm: number, backing: number) {
    this.metronomeGain = metronome;
    this.rhythmGain = rhythm;
    this.backingGain = backing;
  }

  public start() {
    if (this.isPlaying) return;
    if (!this.audioContext) return;

    this.isPlaying = true;
    this.current16thNote = 0;
    this.currentBeatIndex = 0;
    this.nextNoteTime = this.audioContext.currentTime + 0.05;
    this.scheduler();
  }

  public stop() {
    this.isPlaying = false;
    window.clearTimeout(this.timerID);
  }

  private nextNote() {
    const secondsPerBeat = 60.0 / this.bpm;
    this.nextNoteTime += secondsPerBeat / 4;
    this.current16thNote++;
    if (this.current16thNote >= this.totalSteps) {
      this.current16thNote = 0;
      this.currentBeatIndex = (this.currentBeatIndex + 1) % 4;
    }
  }

  private scheduler() {
    if (!this.audioContext) return;
    while (this.nextNoteTime < this.audioContext.currentTime + AUDIO_CONSTANTS.SCHEDULE_AHEAD_TIME) {
      this.scheduleNote(this.current16thNote, this.nextNoteTime);
      this.nextNote();
    }
    if (this.isPlaying) {
      this.timerID = window.setTimeout(() => this.scheduler(), AUDIO_CONSTANTS.LOOKAHEAD);
    }
  }

  private scheduleNote(beatNumber: number, time: number) {
    if (this.onStepCallback) {
      const delay = Math.max(0, (time - this.audioContext!.currentTime) * 1000);
      setTimeout(() => {
        if (this.isPlaying && this.onStepCallback) this.onStepCallback(beatNumber);
      }, delay);
    }

    if (!this.audioContext) return;

    // Metronome
    if (beatNumber % 4 === 0) {
      this.playMetronomeClick(time, beatNumber === 0 ? 1500 : 1000);
    }

    // Rhythm
    if (this.pattern[beatNumber]) {
      this.playRhythm(time);
    }

    // Backing
    if (this.backingGain > 0 && this.currentHarmony && beatNumber % 4 === 0) {
      const beatIdx = Math.floor(beatNumber / 4) % 4;
      const chord = this.currentHarmony.frequencies[beatIdx] || this.currentHarmony.frequencies[0];
      this.playBackingChord(time, chord);
    }
  }

  private playRhythm(time: number) {
    switch (this.rhythmType) {
      case 'kick': return this.playKick(time);
      case 'rim': return this.playRim(time);
      case 'hihat': return this.playHihat(time);
      case 'snare': return this.playSnare(time);
      case 'conga': return this.playConga(time);
      case 'cowbell': return this.playCowbell(time);
      case 'shaker': return this.playShaker(time);
      default: return this.playClap(time);
    }
  }

  private playMetronomeClick(time: number, freq: number) {
    if (!this.audioContext) return;
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(this.metronomeGain, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    osc.connect(gain);
    gain.connect(this.audioContext.destination);
    osc.start(time);
    osc.stop(time + 0.06);
  }

  private playClap(time: number) {
    if (!this.audioContext) return;
    const bufSize = this.audioContext.sampleRate * 0.1;
    const buffer = this.audioContext.createBuffer(1, bufSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = this.audioContext.createBufferSource();
    noise.buffer = buffer;
    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    filter.Q.value = 0.5;
    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(this.rhythmGain, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.audioContext.destination);
    noise.start(time);
    noise.stop(time + 0.1);
  }

  private playKick(time: number) {
    if (!this.audioContext) return;
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    osc.frequency.setValueAtTime(160, time);
    osc.frequency.exponentialRampToValueAtTime(0.001, time + 0.4);
    gain.gain.setValueAtTime(this.rhythmGain, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.4);
    osc.connect(gain);
    gain.connect(this.audioContext.destination);
    osc.start(time);
    osc.stop(time + 0.4);
  }

  private playRim(time: number) {
    if (!this.audioContext) return;
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    osc.type = 'triangle';
    osc.frequency.value = 900;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(this.rhythmGain * 0.8, time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    osc.connect(gain);
    gain.connect(this.audioContext.destination);
    osc.start(time);
    osc.stop(time + 0.06);
  }

  private playHihat(time: number) {
    if (!this.audioContext) return;
    const bufSize = this.audioContext.sampleRate * 0.05;
    const buffer = this.audioContext.createBuffer(1, bufSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = this.audioContext.createBufferSource();
    noise.buffer = buffer;
    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7000;
    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(this.rhythmGain * 0.6, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.audioContext.destination);
    noise.start(time);
    noise.stop(time + 0.05);
  }

  private playSnare(time: number) {
    if (!this.audioContext) return;
    // Tone layer
    const osc = this.audioContext.createOscillator();
    const oscGain = this.audioContext.createGain();
    osc.frequency.setValueAtTime(250, time);
    osc.frequency.exponentialRampToValueAtTime(100, time + 0.1);
    oscGain.gain.setValueAtTime(this.rhythmGain * 0.5, time);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    osc.connect(oscGain);
    oscGain.connect(this.audioContext.destination);
    osc.start(time);
    osc.stop(time + 0.1);
    // Noise layer
    const bufSize = this.audioContext.sampleRate * 0.15;
    const buffer = this.audioContext.createBuffer(1, bufSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = this.audioContext.createBufferSource();
    noise.buffer = buffer;
    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3000;
    filter.Q.value = 0.7;
    const noiseGain = this.audioContext.createGain();
    noiseGain.gain.setValueAtTime(this.rhythmGain * 0.7, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.audioContext.destination);
    noise.start(time);
    noise.stop(time + 0.15);
  }

  private playConga(time: number) {
    if (!this.audioContext) return;
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(250, time);
    osc.frequency.exponentialRampToValueAtTime(180, time + 0.15);
    gain.gain.setValueAtTime(this.rhythmGain * 0.9, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
    osc.connect(gain);
    gain.connect(this.audioContext.destination);
    osc.start(time);
    osc.stop(time + 0.25);
  }

  private playCowbell(time: number) {
    if (!this.audioContext) return;
    const freqs = [562, 845];
    freqs.forEach(freq => {
      if (!this.audioContext) return;
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(this.rhythmGain * 0.3, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
      osc.connect(gain);
      gain.connect(this.audioContext.destination);
      osc.start(time);
      osc.stop(time + 0.35);
    });
  }

  private playShaker(time: number) {
    if (!this.audioContext) return;
    const bufSize = this.audioContext.sampleRate * 0.06;
    const buffer = this.audioContext.createBuffer(1, bufSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const t = i / this.audioContext.sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 30);
    }
    const noise = this.audioContext.createBufferSource();
    noise.buffer = buffer;
    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 5000;
    filter.Q.value = 2;
    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(this.rhythmGain * 0.5, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.audioContext.destination);
    noise.start(time);
    noise.stop(time + 0.07);
  }

  private playBackingChord(time: number, chord: number[]) {
    if (!this.audioContext) return;
    const duration = (60 / this.bpm) * 4;
    chord.forEach(freq => {
      if (!this.audioContext) return;
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const vol = this.backingGain * 0.25;
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.08);
      gain.gain.linearRampToValueAtTime(vol * 0.6, time + 0.5);
      gain.gain.linearRampToValueAtTime(0, time + duration);
      osc.connect(gain);
      gain.connect(this.audioContext.destination);
      osc.start(time);
      osc.stop(time + duration + 0.05);
    });
  }
}

export const audioEngine = new AudioEngine();
