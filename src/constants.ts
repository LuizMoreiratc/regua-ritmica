import { DifficultyLevel, Preset, ChordInfo } from './types';

export const COLORS = {
  tempo: '#38BDF8',
  contratempo: '#F87171',
  subI: '#FBBF24',
  subNa: '#6B7280',
  inactive: '#1e293b',
};

export const EMPTY_PATTERN = Array(24).fill(false);

const createPattern = (indices: number[], totalSteps: number = 16): boolean[] => {
  const p = Array(totalSteps).fill(false);
  indices.forEach(i => { if (i >= 0 && i < totalSteps) p[i] = true; });
  return p;
};

const toBoolPattern = (arr: number[]): boolean[] => arr.map(n => n === 1);

// ============================================================
// 15 HARMONIAS / BACKING TRACKS
// ============================================================
export const HARMONIES: ChordInfo[] = [
  {
    id: 'c-major',
    name: 'Dó Maior',
    symbol: 'C',
    numerals: 'I – IV – V – I',
    key: 'C',
    mode: 'Maior',
    frequencies: [
      [261.63, 329.63, 392.00], // C
      [349.23, 440.00, 523.25], // F
      [392.00, 493.88, 587.33], // G
      [261.63, 329.63, 392.00], // C
    ],
    color: '#38BDF8',
    description: 'Progressão clássica em Dó Maior'
  },
  {
    id: 'a-minor',
    name: 'Lá Menor',
    symbol: 'Am',
    numerals: 'Im – VIIb – VIb – V',
    key: 'Am',
    mode: 'Menor Natural',
    frequencies: [
      [220.00, 261.63, 329.63], // Am
      [246.94, 293.66, 369.99], // Bm7b5 → G
      [196.00, 246.94, 293.66], // G (VIb)
      [329.63, 415.30, 493.88], // E (V)
    ],
    color: '#A78BFA',
    description: 'Menor natural com dominante'
  },
  {
    id: 'g-major',
    name: 'Sol Maior',
    symbol: 'G',
    numerals: 'I – V – VIm – IV',
    key: 'G',
    mode: 'Maior',
    frequencies: [
      [196.00, 246.94, 293.66], // G
      [293.66, 369.99, 440.00], // D
      [329.63, 392.00, 493.88], // Em
      [174.61, 220.00, 261.63], // C
    ],
    color: '#34D399',
    description: 'I-V-vi-IV, a mais popular do pop'
  },
  {
    id: 'blues-e',
    name: 'Blues em Mi',
    symbol: 'E Blues',
    numerals: 'I7 – IV7 – I7 – V7',
    key: 'E',
    mode: 'Blues',
    frequencies: [
      [164.81, 207.65, 246.94, 293.66], // E7
      [164.81, 207.65, 246.94, 293.66], // E7
      [138.59, 174.61, 207.65, 246.94], // A7 (simplified)
      [185.00, 233.08, 277.18, 311.13], // B7
    ],
    color: '#FB923C',
    description: '12 bar blues vibe em Mi'
  },
  {
    id: 'dorian-d',
    name: 'Ré Dórico',
    symbol: 'Dm Dorian',
    numerals: 'Im7 – IV7 – Im7 – IV7',
    key: 'D',
    mode: 'Dórico',
    frequencies: [
      [146.83, 174.61, 220.00, 261.63], // Dm7
      [196.00, 246.94, 293.66, 369.99], // G7
      [146.83, 174.61, 220.00, 261.63], // Dm7
      [196.00, 246.94, 293.66, 369.99], // G7
    ],
    color: '#60A5FA',
    description: 'Modal dórico tipo jazz-funk'
  },
  {
    id: 'phrygian-e',
    name: 'Mi Frígio',
    symbol: 'E Phryg',
    numerals: 'Im – IIb – IIIb – Im',
    key: 'E',
    mode: 'Frígio',
    frequencies: [
      [164.81, 196.00, 246.94], // Em
      [174.61, 207.65, 261.63], // F
      [196.00, 233.08, 293.66], // G
      [164.81, 196.00, 246.94], // Em
    ],
    color: '#F472B6',
    description: 'Frígio flamenco e metal'
  },
  {
    id: 'jazz-ii-v-i',
    name: 'Jazz II-V-I',
    symbol: 'Dm7-G7-Cmaj7',
    numerals: 'IIm7 – V7 – Imaj7 – Imaj7',
    key: 'C Jazz',
    mode: 'Jazz Maior',
    frequencies: [
      [146.83, 174.61, 220.00, 261.63], // Dm7
      [196.00, 246.94, 293.66, 369.99], // G7
      [261.63, 329.63, 392.00, 493.88], // Cmaj7
      [261.63, 329.63, 392.00, 493.88], // Cmaj7
    ],
    color: '#FBBF24',
    description: 'Cadência jazz clássica II-V-I'
  },
  {
    id: 'latin-montuno',
    name: 'Latin Montuno',
    symbol: 'Fm-Bb-Eb-C',
    numerals: 'Im – IV – VIIb – V',
    key: 'F',
    mode: 'Menor',
    frequencies: [
      [174.61, 207.65, 261.63], // Fm
      [233.08, 293.66, 349.23], // Bb
      [311.13, 369.99, 466.16], // Eb
      [261.63, 329.63, 392.00], // C
    ],
    color: '#F97316',
    description: 'Progressão salsa / latin'
  },
  {
    id: 'bossa-nova',
    name: 'Bossa Nova',
    symbol: 'Imaj7-IVmaj7',
    numerals: 'Imaj7 – IVmaj7 – IIm7 – V7',
    key: 'D',
    mode: 'Maior Jazz',
    frequencies: [
      [293.66, 369.99, 440.00, 554.37], // Dmaj7
      [246.94, 311.13, 369.99, 493.88], // Bm7
      [220.00, 277.18, 329.63, 415.30], // Am7 → Gmaj7
      [196.00, 246.94, 293.66, 369.99], // G7
    ],
    color: '#2DD4BF',
    description: 'Leve e sofisticada, estilo brasileiro'
  },
  {
    id: 'funk-groove',
    name: 'Funk Groove',
    symbol: 'E9-A9',
    numerals: 'I9 – IV9 – I9 – I9',
    key: 'E',
    mode: 'Mixolídio',
    frequencies: [
      [164.81, 207.65, 246.94, 293.66, 370.00], // E9
      [138.59, 174.61, 207.65, 246.94, 311.13], // A9
      [164.81, 207.65, 246.94, 293.66, 370.00], // E9
      [164.81, 207.65, 246.94, 293.66, 370.00], // E9
    ],
    color: '#A3E635',
    description: 'Groove funk tipo James Brown'
  },
  {
    id: 'lydian-f',
    name: 'Fá Lídio',
    symbol: 'Fmaj7#11',
    numerals: 'Imaj7#11 – II – Imaj7#11 – II',
    key: 'F',
    mode: 'Lídio',
    frequencies: [
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [196.00, 246.94, 293.66, 369.99], // G
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [233.08, 293.66, 349.23, 440.00], // G2
    ],
    color: '#818CF8',
    description: 'Etéreo e cinematográfico'
  },
  {
    id: 'flamenco-am',
    name: 'Flamenco',
    symbol: 'Am-G-F-E',
    numerals: 'Im – VIIb – VIb – V',
    key: 'Am',
    mode: 'Frígio Dominante',
    frequencies: [
      [220.00, 261.63, 329.63], // Am
      [196.00, 246.94, 293.66], // G
      [174.61, 220.00, 261.63], // F
      [164.81, 207.65, 246.94], // E
    ],
    color: '#FCA5A5',
    description: 'Cadência andaluza clássica'
  },
  {
    id: 'gospel-iv-i',
    name: 'Gospel',
    symbol: 'IV-I',
    numerals: 'IV – I – IIm7 – V7',
    key: 'Bb',
    mode: 'Gospel',
    frequencies: [
      [233.08, 293.66, 349.23], // Eb (IV)
      [233.08, 293.66, 349.23], // Bb (I)
      [220.00, 261.63, 329.63], // Cm7 (IIm)
      [246.94, 311.13, 369.99], // F7 (V7)
    ],
    color: '#FDE68A',
    description: 'IV-I típico do gospel e soul'
  },
  {
    id: 'reggae-one-drop',
    name: 'Reggae',
    symbol: 'I-IV-I-V',
    numerals: 'I – IV – I – V',
    key: 'A',
    mode: 'Maior',
    frequencies: [
      [220.00, 277.18, 329.63], // A
      [174.61, 220.00, 261.63], // D (IV)
      [220.00, 277.18, 329.63], // A
      [246.94, 311.13, 369.99], // E (V)
    ],
    color: '#86EFAC',
    description: 'One drop reggae roots'
  },
  {
    id: 'modal-cm',
    name: 'Modal Dó',
    symbol: 'Cm7 modal',
    numerals: 'Im7 – IIm7b5 – Im7 – Im7',
    key: 'C',
    mode: 'Menor Harmônico',
    frequencies: [
      [261.63, 311.13, 392.00, 466.16], // Cm7
      [277.18, 329.63, 392.00, 493.88], // D°
      [261.63, 311.13, 392.00, 466.16], // Cm7
      [261.63, 329.63, 392.00, 493.88], // C-Cmaj7 blend
    ],
    color: '#C4B5FD',
    description: 'Menor harmônico contemplativo'
  },
];

// ============================================================
// LEVEL 1: TEMPOS (Downbeats)
// ============================================================
const LEVEL_1_EXERCISES: Preset[] = [
  { id: 'l1-01', name: 'Tempo 1', level: DifficultyLevel.Foundation, pattern: createPattern([0]) },
  { id: 'l1-02', name: 'Tempo 2', level: DifficultyLevel.Foundation, pattern: createPattern([4]) },
  { id: 'l1-03', name: 'Tempo 3', level: DifficultyLevel.Foundation, pattern: createPattern([8]) },
  { id: 'l1-04', name: 'Tempo 4', level: DifficultyLevel.Foundation, pattern: createPattern([12]) },
  { id: 'l1-05', name: '1 + 2', level: DifficultyLevel.Foundation, pattern: createPattern([0, 4]) },
  { id: 'l1-06', name: '1 + 3', level: DifficultyLevel.Foundation, pattern: createPattern([0, 8]) },
  { id: 'l1-07', name: '1 + 4', level: DifficultyLevel.Foundation, pattern: createPattern([0, 12]) },
  { id: 'l1-08', name: '2 + 3', level: DifficultyLevel.Foundation, pattern: createPattern([4, 8]) },
  { id: 'l1-09', name: '2 + 4', level: DifficultyLevel.Foundation, pattern: createPattern([4, 12]) },
  { id: 'l1-10', name: '3 + 4', level: DifficultyLevel.Foundation, pattern: createPattern([8, 12]) },
  { id: 'l1-11', name: '1+2+3', level: DifficultyLevel.Foundation, pattern: createPattern([0, 4, 8]) },
  { id: 'l1-12', name: '1+2+4', level: DifficultyLevel.Foundation, pattern: createPattern([0, 4, 12]) },
  { id: 'l1-13', name: '1+3+4', level: DifficultyLevel.Foundation, pattern: createPattern([0, 8, 12]) },
  { id: 'l1-14', name: '2+3+4', level: DifficultyLevel.Foundation, pattern: createPattern([4, 8, 12]) },
  { id: 'l1-15', name: '1+2+3+4', level: DifficultyLevel.Foundation, pattern: createPattern([0, 4, 8, 12]) },
];

// ============================================================
// LEVEL 2: CONTRATEMPOS (Eighth notes with offbeats)
// ============================================================
const rawLevel2 = [
  // Intro: só tempos + 1 contratempo
  { id: 1, p: [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0], name: 'Só Tempos' },
  { id: 2, p: [1,0,1,0, 1,0,0,0, 1,0,0,0, 1,0,0,0], name: '1& no 1' },
  { id: 3, p: [1,0,0,0, 1,0,1,0, 1,0,0,0, 1,0,0,0], name: '& no 2' },
  { id: 4, p: [1,0,0,0, 1,0,0,0, 1,0,1,0, 1,0,0,0], name: '& no 3' },
  { id: 5, p: [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,1,0], name: '& no 4' },
  // Dois contratempos
  { id: 6, p: [1,0,1,0, 1,0,1,0, 1,0,0,0, 1,0,0,0], name: '& 1,2' },
  { id: 7, p: [1,0,1,0, 1,0,0,0, 1,0,1,0, 1,0,0,0], name: '& 1,3' },
  { id: 8, p: [1,0,1,0, 1,0,0,0, 1,0,0,0, 1,0,1,0], name: '& 1,4' },
  { id: 9, p: [1,0,0,0, 1,0,1,0, 1,0,1,0, 1,0,0,0], name: '& 2,3' },
  { id: 10, p: [1,0,0,0, 1,0,1,0, 1,0,0,0, 1,0,1,0], name: '& 2,4' },
  { id: 11, p: [1,0,0,0, 1,0,0,0, 1,0,1,0, 1,0,1,0], name: '& 3,4' },
  // Três contratempos
  { id: 12, p: [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,0,0], name: '& 1,2,3' },
  { id: 13, p: [1,0,1,0, 1,0,1,0, 1,0,0,0, 1,0,1,0], name: '& 1,2,4' },
  { id: 14, p: [1,0,1,0, 1,0,0,0, 1,0,1,0, 1,0,1,0], name: '& 1,3,4' },
  { id: 15, p: [1,0,0,0, 1,0,1,0, 1,0,1,0, 1,0,1,0], name: '& 2,3,4' },
  // Todos os contratempos
  { id: 16, p: [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0], name: '& Todos' },
  // Upbeat (começa no contratempo)
  { id: 17, p: [0,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0], name: 'Upbeat 1' },
  { id: 18, p: [0,0,1,0, 0,0,1,0, 1,0,1,0, 1,0,1,0], name: 'Upbeat 1+2' },
  { id: 19, p: [1,0,1,0, 0,0,1,0, 1,0,0,0, 0,0,1,0], name: 'Alternado A' },
  { id: 20, p: [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0], name: 'Só &s' },
  { id: 21, p: [1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,1,0], name: 'Clave 2-4' },
  { id: 22, p: [0,0,1,0, 1,0,0,0, 0,0,1,0, 1,0,0,0], name: 'Clave &1,3' },
];

const LEVEL_2_EXERCISES: Preset[] = rawLevel2.map(ex => ({
  id: `l2-${ex.id}`,
  name: ex.name,
  level: DifficultyLevel.Upbeat,
  pattern: toBoolPattern(ex.p),
}));

// ============================================================
// LEVEL 3: SUBDIVISÕES (16th notes)
// ============================================================
const rawLevel3 = [
  // Introdução às subdivisões
  { id: 1,  p: [1,1,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0], name: '1ei no 1' },
  { id: 2,  p: [1,0,0,0, 1,1,0,0, 1,0,0,0, 1,0,0,0], name: '1ei no 2' },
  { id: 3,  p: [1,0,0,0, 1,0,0,0, 1,1,0,0, 1,0,0,0], name: '1ei no 3' },
  { id: 4,  p: [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,1,0,0], name: '1ei no 4' },
  // 1 e & (sem na)
  { id: 5,  p: [1,1,1,0, 1,0,0,0, 1,0,0,0, 1,0,0,0], name: '1e& no 1' },
  { id: 6,  p: [1,0,0,0, 1,1,1,0, 1,0,0,0, 1,0,0,0], name: '1e& no 2' },
  { id: 7,  p: [1,0,0,0, 1,0,0,0, 1,1,1,0, 1,0,0,0], name: '1e& no 3' },
  { id: 8,  p: [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,1,1,0], name: '1e& no 4' },
  // 1 e & a (todos os 4)
  { id: 9,  p: [1,1,1,1, 1,0,0,0, 1,0,0,0, 1,0,0,0], name: '1e&a no 1' },
  { id: 10, p: [1,0,0,0, 1,1,1,1, 1,0,0,0, 1,0,0,0], name: '1e&a no 2' },
  { id: 11, p: [1,1,1,1, 1,1,1,1, 1,0,0,0, 1,0,0,0], name: '1e&a 1+2' },
  { id: 12, p: [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1], name: 'Colcheias 16' },
  // Sub específicas
  { id: 13, p: [1,1,0,0, 1,1,0,0, 1,1,0,0, 1,1,0,0], name: '1e cada' },
  { id: 14, p: [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0], name: '1& cada' },
  { id: 15, p: [1,0,0,1, 1,0,0,1, 1,0,0,1, 1,0,0,1], name: '1a cada' },
  { id: 16, p: [0,1,1,0, 0,1,1,0, 0,1,1,0, 0,1,1,0], name: 'e& cada' },
  { id: 17, p: [0,0,1,1, 0,0,1,1, 0,0,1,1, 0,0,1,1], name: '&a cada' },
  { id: 18, p: [0,1,0,1, 0,1,0,1, 0,1,0,1, 0,1,0,1], name: 'ea cada' },
  // Mistos
  { id: 19, p: [1,1,0,0, 1,0,1,0, 1,0,0,1, 1,1,1,1], name: 'Escada cres.' },
  { id: 20, p: [1,1,1,1, 1,0,0,1, 1,0,1,0, 1,1,0,0], name: 'Escada desc.' },
  { id: 21, p: [1,0,1,1, 1,0,0,0, 1,0,1,1, 1,0,0,0], name: '1&a / 1 alt.' },
  { id: 22, p: [0,1,1,0, 1,0,0,1, 0,1,1,0, 1,0,0,1], name: 'e& / 1a alt.' },
  { id: 23, p: [1,1,1,1, 0,1,1,0, 1,0,0,1, 0,0,1,1], name: 'Políritmico' },
  { id: 24, p: [0,1,0,1, 0,1,0,1, 0,1,0,1, 0,1,0,1], name: 'Ghost Notes' },
];

const LEVEL_3_EXERCISES: Preset[] = rawLevel3.map(ex => ({
  id: `l3-${ex.id}`,
  name: ex.name,
  level: DifficultyLevel.Sixteenth,
  pattern: toBoolPattern(ex.p),
}));

export const CAMPAIGN_LEVEL_INFO = {
  1: { title: 'Fundamentos dos Tempos', subtitle: '15 exercícios' },
  2: { title: 'Contratempos', subtitle: '22 exercícios' },
  3: { title: 'Subdivisões 16avos', subtitle: '24 exercícios' },
};

export const CAMPAIGN_LEVELS = {
  1: LEVEL_1_EXERCISES,
  2: LEVEL_2_EXERCISES,
  3: LEVEL_3_EXERCISES,
};

export const PRESETS: Preset[] = [
  ...LEVEL_1_EXERCISES,
  ...LEVEL_2_EXERCISES,
  ...LEVEL_3_EXERCISES,
];

export const AUDIO_CONSTANTS = {
  LOOKAHEAD: 25.0,
  SCHEDULE_AHEAD_TIME: 0.1,
  NOTE_LENGTH: 0.05,
};
