import React from 'react';
import { cn } from '../lib/utils';
import { COLORS } from '../constants';

interface SequencerStepProps {
  index: number;
  isActive: boolean;
  isCurrent: boolean;
  isPlaying: boolean;
  onToggle: (index: number) => void;
}

const getStepType = (index: number): 'tempo' | 'contratempo' | 'subI' | 'subNa' => {
  const pos = index % 4;
  if (pos === 0) return 'tempo';
  if (pos === 1) return 'subI';
  if (pos === 2) return 'contratempo';
  return 'subNa';
};

const STEP_LABELS = ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a'];

export const SequencerStep: React.FC<SequencerStepProps> = ({
  index,
  isActive,
  isCurrent,
  isPlaying,
  onToggle,
}) => {
  const stepType = getStepType(index);
  const activeColor = {
    tempo: COLORS.tempo,
    subI: COLORS.subI,
    contratempo: COLORS.contratempo,
    subNa: COLORS.subNa,
  }[stepType];

  const isBeat = stepType === 'tempo';
  const label = STEP_LABELS[index % 16];

  return (
    <button
      onClick={() => onToggle(index)}
      className={cn(
        'relative flex flex-col items-center justify-center transition-all duration-100 select-none',
        'touch-manipulation focus:outline-none',
        isBeat ? 'h-16' : 'h-12',
      )}
      style={{
        paddingBottom: '2px',
      }}
    >
      {/* Step pill */}
      <div
        className={cn(
          'relative rounded-md transition-all duration-100',
          isBeat ? 'w-full h-12' : 'w-[85%] h-8',
          'flex items-center justify-center',
        )}
        style={{
          background: isActive
            ? activeColor
            : isCurrent && isPlaying
            ? `${activeColor}30`
            : isBeat
            ? '#0f172a'
            : '#0a0f1a',
          border: isActive
            ? `1px solid ${activeColor}`
            : isCurrent && isPlaying
            ? `1px solid ${activeColor}60`
            : isBeat
            ? '1px solid #1e293b'
            : '1px solid #111827',
          boxShadow: isActive
            ? `0 0 10px ${activeColor}60, inset 0 1px 0 rgba(255,255,255,0.1)`
            : isCurrent && isPlaying
            ? `0 0 6px ${activeColor}30`
            : 'none',
        }}
      >
        {isBeat && (
          <span
            className="text-[10px] font-bold tracking-wider uppercase"
            style={{
              color: isActive ? 'rgba(255,255,255,0.9)' : isCurrent ? activeColor : '#334155',
              fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif",
            }}
          >
            {label}
          </span>
        )}
      </div>

      {/* Beat marker line underneath for beats */}
      {isBeat && (
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-2"
          style={{ background: isActive ? activeColor : '#1e293b' }}
        />
      )}
    </button>
  );
};
