export enum DifficultyLevel {
  Foundation = 1,
  Upbeat = 2,
  Sixteenth = 3
}

export interface Preset {
  id: string;
  name: string;
  pattern: boolean[];
  level: DifficultyLevel;
  timeSignature?: TimeSignature;
  description?: string;
}

export interface AudioMixerState {
  metronomeVolume: number;
  rhythmVolume: number;
  backingVolume: number;
}

export type RhythmSoundType = 'clap' | 'kick' | 'rim' | 'hihat' | 'snare' | 'conga' | 'cowbell' | 'shaker';

export type AppMode = 'free' | 'game' | 'game-play';

export type TimeSignature = 3 | 4 | 6;

export interface ChordInfo {
  id: string;
  name: string;
  symbol: string;
  numerals: string;
  key: string;
  mode: string;
  frequencies: number[][];  // [root, third, fifth, seventh?] per beat in bar
  color: string;
  description: string;
}
