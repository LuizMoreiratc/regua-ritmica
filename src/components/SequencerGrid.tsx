import React from 'react';
import { SequencerStep } from './SequencerStep';
import { TimeSignature } from '../types';
import { COLORS } from '../constants';

interface SequencerGridProps {
  pattern: boolean[];
  currentStep: number;
  isPlaying: boolean;
  timeSignature: TimeSignature;
  onToggleStep: (index: number) => void;
}

export const SequencerGrid: React.FC<SequencerGridProps> = ({
  pattern,
  currentStep,
  isPlaying,
  timeSignature,
  onToggleStep,
}) => {
  const beats = Array.from({ length: timeSignature }, (_, i) => i);
  const beatNums = ['1', '2', '3', '4', '5', '6'];

  return (
    <div className="w-full select-none">
      {/* Beat number labels */}
      <div className="flex w-full mb-1 px-1">
        {beats.map((beatIndex) => (
          <div
            key={beatIndex}
            className="flex-1 flex items-center justify-start pl-1"
          >
            <span
              className="text-[11px] font-bold tracking-widest"
              style={{
                color: currentStep === beatIndex * 4 && isPlaying ? COLORS.tempo : '#334155',
                fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif",
              }}
            >
              {beatNums[beatIndex]}
            </span>
          </div>
        ))}
      </div>

      {/* Color legend bar */}
      <div className="flex w-full mb-3 gap-px px-1">
        {beats.map((beatIndex) => (
          <div key={beatIndex} className="flex flex-1 gap-px">
            {[0, 1, 2, 3].map((offset) => {
              const type = ['tempo', 'subI', 'contratempo', 'subNa'][offset];
              const color = {
                tempo: COLORS.tempo,
                subI: COLORS.subI,
                contratempo: COLORS.contratempo,
                subNa: COLORS.subNa,
              }[type as string];
              return (
                <div
                  key={offset}
                  className="flex-1 h-0.5 rounded-full opacity-30"
                  style={{ background: color }}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Sequencer steps */}
      <div className="flex w-full items-stretch">
        {beats.map((beatIndex) => {
          const baseIndex = beatIndex * 4;
          return (
            <div
              key={beatIndex}
              className="flex flex-1 relative"
              style={{
                borderRight: beatIndex < beats.length - 1 ? '1px solid #1e293b' : 'none',
              }}
            >
              {[0, 1, 2, 3].map((offset) => {
                const stepIndex = baseIndex + offset;
                return (
                  <div key={stepIndex} className="flex-1 min-w-0">
                    <SequencerStep
                      index={stepIndex}
                      isActive={pattern[stepIndex] ?? false}
                      isCurrent={currentStep === stepIndex}
                      isPlaying={isPlaying}
                      onToggle={onToggleStep}
                    />
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Ruler baseline */}
      <div
        className="w-full h-px mt-1 rounded-full"
        style={{ background: 'linear-gradient(90deg, #334155, #1e293b, #334155)' }}
      />
    </div>
  );
};
