import React from 'react';
import { AudioMixerState, RhythmSoundType } from '../types';
import { cn } from '../lib/utils';

interface MixerProps {
  mixerState: AudioMixerState;
  rhythmType: RhythmSoundType;
  onChange: (key: keyof AudioMixerState, value: number) => void;
  onTypeChange: (type: RhythmSoundType) => void;
}

const TIMBRES: { id: RhythmSoundType; label: string; emoji: string }[] = [
  { id: 'clap', label: 'Palma', emoji: '👏' },
  { id: 'kick', label: 'Bumbo', emoji: '🥁' },
  { id: 'snare', label: 'Caixa', emoji: '🪘' },
  { id: 'rim', label: 'Rim', emoji: '🔵' },
  { id: 'hihat', label: 'Hi-Hat', emoji: '🎩' },
  { id: 'conga', label: 'Conga', emoji: '🪶' },
  { id: 'cowbell', label: 'Cowbell', emoji: '🔔' },
  { id: 'shaker', label: 'Shaker', emoji: '✨' },
];

const SliderRow: React.FC<{
  label: string;
  value: number;
  onChange: (v: number) => void;
  color: string;
}> = ({ label, value, onChange, color }) => (
  <div className="flex items-center gap-3">
    <span
      className="text-[10px] font-bold uppercase tracking-widest w-20 flex-shrink-0"
      style={{ color: '#475569', fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif" }}
    >
      {label}
    </span>
    <div className="relative flex-1 h-8 flex items-center">
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(90deg, ${color} 0%, ${color} ${value * 100}%, #1e293b ${value * 100}%, #1e293b 100%)`,
          WebkitAppearance: 'none',
        }}
      />
    </div>
    <span
      className="text-[11px] font-bold w-8 text-right"
      style={{ color: '#475569', fontFamily: "'SF Mono', 'Fira Code', monospace" }}
    >
      {Math.round(value * 100)}
    </span>
  </div>
);

export const Mixer: React.FC<MixerProps> = ({ mixerState, rhythmType, onChange, onTypeChange }) => {
  return (
    <div
      className="rounded-2xl p-5 space-y-5"
      style={{ background: '#060b12', border: '1px solid #1e293b' }}
    >
      {/* Timbre selector */}
      <div>
        <p
          className="text-[10px] font-bold uppercase tracking-[0.2em] mb-3"
          style={{ color: '#334155', fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif" }}
        >
          Timbre
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          {TIMBRES.map((t) => {
            const isSelected = rhythmType === t.id;
            return (
              <button
                key={t.id}
                onClick={() => onTypeChange(t.id)}
                className="rounded-xl py-2 px-1 flex flex-col items-center gap-1 transition-all duration-150 active:scale-95"
                style={{
                  background: isSelected ? '#0ea5e910' : '#080d14',
                  border: `1px solid ${isSelected ? '#0ea5e9' : '#1e293b'}`,
                  boxShadow: isSelected ? '0 0 10px #0ea5e920' : 'none',
                }}
              >
                <span className="text-base leading-none">{t.emoji}</span>
                <span
                  className="text-[9px] font-bold"
                  style={{
                    color: isSelected ? '#0ea5e9' : '#475569',
                    fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif",
                  }}
                >
                  {t.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Volume sliders */}
      <div>
        <p
          className="text-[10px] font-bold uppercase tracking-[0.2em] mb-3"
          style={{ color: '#334155', fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif" }}
        >
          Volumes
        </p>
        <div className="space-y-3">
          <SliderRow
            label="Metrônomo"
            value={mixerState.metronomeVolume}
            onChange={(v) => onChange('metronomeVolume', v)}
            color="#38BDF8"
          />
          <SliderRow
            label="Ritmo"
            value={mixerState.rhythmVolume}
            onChange={(v) => onChange('rhythmVolume', v)}
            color="#F87171"
          />
          <SliderRow
            label="Backing"
            value={mixerState.backingVolume}
            onChange={(v) => onChange('backingVolume', v)}
            color="#A78BFA"
          />
        </div>
      </div>
    </div>
  );
};
