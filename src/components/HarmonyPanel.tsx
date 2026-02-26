import React from 'react';
import { ChordInfo } from '../types';
import { HARMONIES } from '../constants';
import { cn } from '../lib/utils';

interface HarmonyPanelProps {
  selectedHarmony: ChordInfo | null;
  currentBeat: number;
  isPlaying: boolean;
  backingVolume: number;
  onChange: (harmony: ChordInfo | null) => void;
}

const BEAT_NAMES = ['1', '2', '3', '4'];
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function freqToNote(freq: number): string {
  const semitones = Math.round(12 * Math.log2(freq / 261.63));
  const noteIndex = ((semitones % 12) + 12) % 12;
  return NOTE_NAMES[noteIndex];
}

export const HarmonyPanel: React.FC<HarmonyPanelProps> = ({
  selectedHarmony,
  currentBeat,
  isPlaying,
  backingVolume,
  onChange,
}) => {
  const beatIndex = Math.floor(currentBeat / 4) % 4;
  const activeChordFreqs = selectedHarmony?.frequencies[beatIndex];
  const activeNotes = activeChordFreqs?.map(freqToNote) ?? [];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3
            className="text-xs font-bold uppercase tracking-[0.2em]"
            style={{ color: '#64748b', fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif" }}
          >
            Harmonia · Backing
          </h3>
          {selectedHarmony && (
            <p className="text-xs mt-0.5" style={{ color: '#475569' }}>
              {selectedHarmony.numerals}
            </p>
          )}
        </div>
        {selectedHarmony && (
          <button
            onClick={() => onChange(null)}
            className="text-xs px-2 py-1 rounded-md transition-colors"
            style={{ color: '#64748b', background: '#0f172a', border: '1px solid #1e293b' }}
          >
            Off
          </button>
        )}
      </div>

      {/* Active chord display */}
      {selectedHarmony && backingVolume > 0 && (
        <div
          className="rounded-xl p-4"
          style={{ background: '#080d14', border: '1px solid #1e293b' }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ background: selectedHarmony.color }}
            />
            <span
              className="text-sm font-bold"
              style={{ color: selectedHarmony.color, fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif" }}
            >
              {selectedHarmony.name}
            </span>
            <span className="text-xs" style={{ color: '#334155' }}>
              {selectedHarmony.mode}
            </span>
          </div>

          {/* Beat chord display */}
          <div className="flex gap-2">
            {BEAT_NAMES.map((beat, idx) => {
              const chordFreqs = selectedHarmony.frequencies[idx] || [];
              const notes = chordFreqs.map(freqToNote);
              const isCurrentBeat = isPlaying && beatIndex === idx;
              return (
                <div
                  key={beat}
                  className="flex-1 rounded-lg p-2 transition-all duration-150"
                  style={{
                    background: isCurrentBeat ? `${selectedHarmony.color}18` : '#0a0f1a',
                    border: `1px solid ${isCurrentBeat ? selectedHarmony.color + '60' : '#1e293b'}`,
                    boxShadow: isCurrentBeat ? `0 0 12px ${selectedHarmony.color}30` : 'none',
                  }}
                >
                  <div
                    className="text-[10px] font-bold mb-1"
                    style={{ color: isCurrentBeat ? selectedHarmony.color : '#334155' }}
                  >
                    {beat}
                  </div>
                  <div className="flex flex-wrap gap-0.5">
                    {notes.slice(0, 3).map((note, ni) => (
                      <span
                        key={ni}
                        className="text-[9px] font-bold px-1 rounded"
                        style={{
                          color: isCurrentBeat ? 'white' : '#64748b',
                          background: isCurrentBeat ? `${selectedHarmony.color}40` : '#111827',
                        }}
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Harmony grid */}
      <div className="grid grid-cols-3 gap-2">
        {HARMONIES.map((h) => {
          const isSelected = selectedHarmony?.id === h.id;
          return (
            <button
              key={h.id}
              onClick={() => onChange(isSelected ? null : h)}
              className="rounded-xl p-3 text-left transition-all duration-150 active:scale-95"
              style={{
                background: isSelected ? `${h.color}18` : '#080d14',
                border: `1px solid ${isSelected ? h.color + '80' : '#1e293b'}`,
                boxShadow: isSelected ? `0 0 14px ${h.color}25` : 'none',
              }}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <div
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ background: h.color }}
                />
                <span
                  className="text-[11px] font-bold truncate"
                  style={{
                    color: isSelected ? h.color : '#94a3b8',
                    fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif",
                  }}
                >
                  {h.name}
                </span>
              </div>
              <div
                className="text-[9px] truncate"
                style={{ color: '#334155' }}
              >
                {h.key} · {h.mode}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
