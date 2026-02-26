import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SequencerGrid } from './components/SequencerGrid';
import { Mixer } from './components/Mixer';
import { HarmonyPanel } from './components/HarmonyPanel';
import { audioEngine } from './services/audioEngine';
import { CAMPAIGN_LEVELS, CAMPAIGN_LEVEL_INFO, HARMONIES, COLORS } from './constants';
import { DifficultyLevel, AudioMixerState, RhythmSoundType, AppMode, TimeSignature, Preset, ChordInfo } from './types';

const App: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(80);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [timeSignature, setTimeSignature] = useState<TimeSignature>(4);
  const [pattern, setPattern] = useState<boolean[]>(Array(16).fill(false));
  const [selectedPresetId, setSelectedPresetId] = useState<string>('custom');
  const [rhythmType, setRhythmType] = useState<RhythmSoundType>('clap');
  const [appMode, setAppMode] = useState<AppMode>('free');
  const [selectedCampaignLevel, setSelectedCampaignLevel] = useState<number>(1);
  const [selectedHarmony, setSelectedHarmony] = useState<ChordInfo | null>(null);
  const [activeTab, setActiveTab] = useState<'sequencer' | 'mixer' | 'harmony'>('sequencer');
  const [mixerState, setMixerState] = useState<AudioMixerState>({
    metronomeVolume: 0.6,
    rhythmVolume: 0.8,
    backingVolume: 0.0,
  });

  const getTotalSteps = (ts: TimeSignature) => ts * 4;

  // Init audio callback
  useEffect(() => {
    audioEngine.setCallback((step) => setCurrentStep(step));
    audioEngine.setPattern(pattern);

    // Global unlock on any interaction
    const unlock = () => {
      audioEngine.unlockAudio();
      document.removeEventListener('click', unlock);
      document.removeEventListener('touchstart', unlock);
    };
    document.addEventListener('click', unlock);
    document.addEventListener('touchstart', unlock);
    return () => {
      document.removeEventListener('click', unlock);
      document.removeEventListener('touchstart', unlock);
    };
  }, []);

  useEffect(() => { audioEngine.setPattern(pattern); }, [pattern]);
  useEffect(() => { audioEngine.setBPM(bpm); }, [bpm]);
  useEffect(() => { audioEngine.setRhythmType(rhythmType); }, [rhythmType]);
  useEffect(() => { audioEngine.setHarmony(selectedHarmony); }, [selectedHarmony]);
  useEffect(() => {
    audioEngine.setVolumes(mixerState.metronomeVolume, mixerState.rhythmVolume, mixerState.backingVolume);
  }, [mixerState]);

  useEffect(() => {
    const steps = getTotalSteps(timeSignature);
    if (pattern.length !== steps) {
      const newPattern = Array(steps).fill(false);
      for (let i = 0; i < Math.min(pattern.length, steps); i++) newPattern[i] = pattern[i];
      setPattern(newPattern);
      audioEngine.setTotalSteps(steps);
    }
  }, [timeSignature]);

  // iOS-safe play toggle: call unlockAudio synchronously (no await)
  const handleTogglePlay = () => {
    if (isPlaying) {
      audioEngine.stop();
      setIsPlaying(false);
      setCurrentStep(-1);
    } else {
      audioEngine.unlockAudio(); // sync, no await — iOS fix
      audioEngine.start();
      setIsPlaying(true);
    }
  };

  const handleToggleStep = useCallback((index: number) => {
    setPattern(prev => {
      const np = [...prev];
      np[index] = !np[index];
      return np;
    });
    setSelectedPresetId('custom');
  }, []);

  const loadPreset = (preset: Preset) => {
    const ts = preset.timeSignature || 4;
    setTimeSignature(ts);
    audioEngine.setTotalSteps(getTotalSteps(ts));
    setPattern(preset.pattern);
    setSelectedPresetId(preset.id);
    if (appMode === 'game') setAppMode('game-play' as AppMode);
  };

  const handleClearPattern = () => {
    const steps = getTotalSteps(timeSignature);
    setPattern(Array(steps).fill(false));
    setSelectedPresetId('custom');
  };

  const currentBeat = currentStep >= 0 ? currentStep : 0;

  // ── RENDER LEVEL SELECTOR ──
  const renderLevelSelector = () => {
    const exercises = CAMPAIGN_LEVELS[selectedCampaignLevel as keyof typeof CAMPAIGN_LEVELS] || [];
    return (
      <div className="space-y-5">
        {/* Level tabs */}
        <div
          className="flex p-1 rounded-2xl gap-1"
          style={{ background: '#060b12', border: '1px solid #1e293b' }}
        >
          {[1, 2, 3].map(lvl => {
            const info = CAMPAIGN_LEVEL_INFO[lvl as keyof typeof CAMPAIGN_LEVEL_INFO];
            const isActive = selectedCampaignLevel === lvl;
            return (
              <button
                key={lvl}
                onClick={() => setSelectedCampaignLevel(lvl)}
                className="flex-1 py-3 rounded-xl transition-all duration-200"
                style={{
                  background: isActive ? '#0ea5e9' : 'transparent',
                  color: isActive ? 'white' : '#475569',
                  boxShadow: isActive ? '0 0 20px #0ea5e940' : 'none',
                }}
              >
                <div className="text-xs font-bold" style={{ fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif" }}>
                  Nível {lvl}
                </div>
                <div className="text-[9px] opacity-70 mt-0.5" style={{ fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif" }}>
                  {info.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Level title */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: '#334155' }}>
            {CAMPAIGN_LEVEL_INFO[selectedCampaignLevel as keyof typeof CAMPAIGN_LEVEL_INFO]?.title}
          </p>
        </div>

        {/* Exercise grid */}
        <div className="grid grid-cols-3 gap-2">
          {exercises.map((ex) => {
            const isSelected = selectedPresetId === ex.id;
            return (
              <button
                key={ex.id}
                onClick={() => loadPreset(ex)}
                className="rounded-xl p-3 text-left transition-all duration-150 active:scale-95"
                style={{
                  background: isSelected ? '#0ea5e912' : '#060b12',
                  border: `1px solid ${isSelected ? '#0ea5e9' : '#1e293b'}`,
                  boxShadow: isSelected ? '0 0 14px #0ea5e920' : 'none',
                }}
              >
                <div
                  className="text-xs font-bold mb-1 truncate"
                  style={{
                    color: isSelected ? '#0ea5e9' : '#94a3b8',
                    fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif",
                  }}
                >
                  {ex.name}
                </div>
                <div className="flex gap-px mt-2">
                  {ex.pattern.slice(0, 16).map((active, i) => {
                    const type = ['tempo', 'subI', 'contratempo', 'subNa'][i % 4];
                    const color = {
                      tempo: COLORS.tempo,
                      subI: COLORS.subI,
                      contratempo: COLORS.contratempo,
                      subNa: COLORS.subNa,
                    }[type];
                    return (
                      <div
                        key={i}
                        className="flex-1 rounded-sm"
                        style={{
                          height: i % 4 === 0 ? '8px' : '5px',
                          background: active ? color : '#1e293b',
                          opacity: active ? 1 : 0.5,
                        }}
                      />
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      className="min-h-screen w-full pb-24 overflow-x-hidden"
      style={{ background: '#020609', color: '#e2e8f0' }}
    >
      {/* ── HEADER ── */}
      <header className="px-5 pt-safe pt-6 pb-4 flex justify-between items-center sticky top-0 z-30 backdrop-blur-xl"
        style={{ background: 'rgba(2,6,9,0.85)', borderBottom: '1px solid #1e293b' }}
      >
        <div className="flex items-center gap-3">
          {/* Logo mark */}
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #0ea5e9, #38BDF8)',
              boxShadow: '0 0 20px #0ea5e940',
            }}
          >
            <div className="flex gap-[2px] items-end h-4">
              {[2, 4, 3, 4, 2].map((h, i) => (
                <div
                  key={i}
                  className="w-[2px] rounded-full bg-white"
                  style={{ height: `${h * 3}px`, opacity: 0.9 }}
                />
              ))}
            </div>
          </div>
          <div>
            <h1
              className="text-lg font-bold leading-none tracking-tight"
              style={{ fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif", letterSpacing: '-0.02em' }}
            >
              Régua Rítmica
            </h1>
            <p className="text-[10px] mt-0.5 font-medium tracking-[0.15em] uppercase" style={{ color: '#334155' }}>
              v2.0
            </p>
          </div>
        </div>

        {/* BPM control */}
        <div
          className="flex items-center gap-2 rounded-xl px-3 py-2"
          style={{ background: '#060b12', border: '1px solid #1e293b' }}
        >
          <button
            onClick={() => setBpm(b => Math.max(40, b - 5))}
            className="w-6 h-6 rounded-lg flex items-center justify-center text-sm font-bold transition-colors hover:bg-white/5 active:scale-90"
            style={{ color: '#475569' }}
          >
            −
          </button>
          <div className="text-center min-w-[44px]">
            <div
              className="text-lg font-bold leading-none"
              style={{ fontFamily: "'SF Mono', 'Fira Code', monospace", color: '#e2e8f0' }}
            >
              {bpm}
            </div>
            <div className="text-[9px] uppercase tracking-widest mt-0.5" style={{ color: '#334155' }}>bpm</div>
          </div>
          <button
            onClick={() => setBpm(b => Math.min(200, b + 5))}
            className="w-6 h-6 rounded-lg flex items-center justify-center text-sm font-bold transition-colors hover:bg-white/5 active:scale-90"
            style={{ color: '#475569' }}
          >
            +
          </button>
        </div>
      </header>

      <main className="px-5 pt-5 space-y-5">

        {/* ── MODE SWITCHER ── */}
        <div
          className="flex p-1 rounded-2xl gap-1"
          style={{ background: '#060b12', border: '1px solid #1e293b' }}
        >
          {(['free', 'game'] as const).map(mode => {
            const isActive = appMode === mode || (appMode === 'game-play' && mode === 'game');
            const label = mode === 'free' ? '✦ Modo Livre' : '◈ Lições';
            return (
              <button
                key={mode}
                onClick={() => setAppMode(mode)}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-200"
                style={{
                  background: isActive ? '#0f172a' : 'transparent',
                  color: isActive ? '#38BDF8' : '#334155',
                  border: isActive ? '1px solid #1e293b' : '1px solid transparent',
                  fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif",
                  letterSpacing: '-0.01em',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* ── LIÇÕES VIEW ── */}
        {(appMode === 'game' || appMode === 'game-play') && appMode !== 'free' && renderLevelSelector()}

        {/* ── SEQUENCER + MIXER (free or game-play) ── */}
        {(appMode === 'free' || appMode === 'game-play') && (
          <>
            {/* Play + time sig */}
            <div className="flex gap-3 items-stretch">
              {/* Time signature */}
              <div
                className="flex flex-col items-center justify-center rounded-xl px-3 gap-1"
                style={{ background: '#060b12', border: '1px solid #1e293b' }}
              >
                <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: '#334155' }}>Comp.</span>
                <div className="flex gap-1">
                  {([3, 4, 6] as TimeSignature[]).map(ts => (
                    <button
                      key={ts}
                      onClick={() => {
                        if (appMode !== 'free') return;
                        setTimeSignature(ts);
                      }}
                      disabled={appMode !== 'free'}
                      className="text-xs font-bold px-1.5 py-0.5 rounded-md transition-all"
                      style={{
                        background: timeSignature === ts ? '#38BDF8' : 'transparent',
                        color: timeSignature === ts ? '#020609' : appMode === 'free' ? '#475569' : '#1e293b',
                      }}
                    >
                      {ts}/4
                    </button>
                  ))}
                </div>
              </div>

              {/* Play button */}
              <button
                onClick={handleTogglePlay}
                className="flex-1 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-95"
                style={{
                  background: isPlaying
                    ? 'linear-gradient(135deg, #1e293b, #0f172a)'
                    : 'linear-gradient(135deg, #0ea5e9, #38BDF8)',
                  color: isPlaying ? '#38BDF8' : '#020609',
                  border: isPlaying ? '1px solid #38BDF8' : '1px solid transparent',
                  boxShadow: isPlaying ? '0 0 20px #38BDF820' : '0 0 30px #0ea5e940',
                  fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif",
                  letterSpacing: '-0.01em',
                  minHeight: '52px',
                }}
              >
                {isPlaying ? (
                  <>
                    <span className="text-xl">◼</span>
                    <span>STOP</span>
                  </>
                ) : (
                  <>
                    <span className="text-xl">▶</span>
                    <span>PLAY</span>
                  </>
                )}
              </button>
            </div>

            {/* BPM Slider */}
            <div className="space-y-2">
              <div className="flex justify-between" style={{ color: '#334155' }}>
                <span className="text-[10px] font-bold uppercase tracking-widest">Lento · 40</span>
                <span className="text-[10px] font-bold uppercase tracking-widest">200 · Presto</span>
              </div>
              <div className="relative h-6 flex items-center">
                <input
                  type="range"
                  min="40"
                  max="200"
                  value={bpm}
                  onChange={e => setBpm(Number(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(90deg, #38BDF8 0%, #38BDF8 ${((bpm - 40) / 160) * 100}%, #1e293b ${((bpm - 40) / 160) * 100}%, #1e293b 100%)`,
                    WebkitAppearance: 'none',
                  }}
                />
              </div>
            </div>

            {/* Tab selector */}
            <div
              className="flex p-1 rounded-xl gap-1"
              style={{ background: '#060b12', border: '1px solid #1e293b' }}
            >
              {[
                { id: 'sequencer', label: 'Régua' },
                { id: 'mixer', label: 'Mixer' },
                { id: 'harmony', label: 'Harmonia' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className="flex-1 py-2 rounded-lg text-xs font-bold transition-all duration-150"
                  style={{
                    background: activeTab === tab.id ? '#0f172a' : 'transparent',
                    color: activeTab === tab.id ? '#38BDF8' : '#334155',
                    border: activeTab === tab.id ? '1px solid #1e293b' : '1px solid transparent',
                    fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* SEQUENCER TAB */}
            {activeTab === 'sequencer' && (
              <div
                className="rounded-2xl p-4"
                style={{ background: '#060b12', border: '1px solid #1e293b' }}
              >
                {/* Header */}
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <p
                      className="text-[10px] font-bold uppercase tracking-[0.2em]"
                      style={{ color: '#334155', fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif" }}
                    >
                      {appMode === 'game-play' ? 'Exercício' : 'Sequenciador'}
                    </p>
                    {selectedPresetId !== 'custom' && (
                      <p className="text-xs mt-0.5 font-semibold" style={{ color: '#38BDF8' }}>
                        {[...CAMPAIGN_LEVELS[1], ...CAMPAIGN_LEVELS[2], ...CAMPAIGN_LEVELS[3]].find(p => p.id === selectedPresetId)?.name}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Legend */}
                    <div className="flex gap-2 mr-1">
                      {[
                        { color: COLORS.tempo, label: '1' },
                        { color: COLORS.subI, label: 'e' },
                        { color: COLORS.contratempo, label: '&' },
                        { color: COLORS.subNa, label: 'a' },
                      ].map(l => (
                        <div key={l.label} className="flex items-center gap-1">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: l.color }} />
                          <span className="text-[9px] font-bold" style={{ color: '#334155' }}>{l.label}</span>
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={handleClearPattern}
                      className="text-[10px] px-2 py-1 rounded-lg transition-colors"
                      style={{ color: '#475569', background: '#0a0f1a', border: '1px solid #1e293b' }}
                    >
                      Limpar
                    </button>
                  </div>
                </div>

                <SequencerGrid
                  pattern={pattern}
                  currentStep={currentStep}
                  isPlaying={isPlaying}
                  timeSignature={timeSignature}
                  onToggleStep={handleToggleStep}
                />
              </div>
            )}

            {/* MIXER TAB */}
            {activeTab === 'mixer' && (
              <Mixer
                mixerState={mixerState}
                rhythmType={rhythmType}
                onChange={(k, v) => setMixerState(p => ({ ...p, [k]: v }))}
                onTypeChange={setRhythmType}
              />
            )}

            {/* HARMONY TAB */}
            {activeTab === 'harmony' && (
              <div
                className="rounded-2xl p-5"
                style={{ background: '#060b12', border: '1px solid #1e293b' }}
              >
                <HarmonyPanel
                  selectedHarmony={selectedHarmony}
                  currentBeat={currentBeat}
                  isPlaying={isPlaying}
                  backingVolume={mixerState.backingVolume}
                  onChange={(h) => {
                    setSelectedHarmony(h);
                    if (h && mixerState.backingVolume === 0) {
                      setMixerState(p => ({ ...p, backingVolume: 0.5 }));
                    }
                  }}
                />
                {selectedHarmony && (
                  <div className="mt-4 pt-4" style={{ borderTop: '1px solid #1e293b' }}>
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#334155' }}>
                      Volume Backing
                    </p>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={mixerState.backingVolume}
                        onChange={e => setMixerState(p => ({ ...p, backingVolume: parseFloat(e.target.value) }))}
                        className="flex-1 h-1.5 rounded-full appearance-none cursor-pointer"
                        style={{
                          background: `linear-gradient(90deg, #A78BFA 0%, #A78BFA ${mixerState.backingVolume * 100}%, #1e293b ${mixerState.backingVolume * 100}%, #1e293b 100%)`,
                          WebkitAppearance: 'none',
                        }}
                      />
                      <span className="text-xs font-bold w-8 text-right" style={{ color: '#475569', fontFamily: "'SF Mono', monospace" }}>
                        {Math.round(mixerState.backingVolume * 100)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* ── BOTTOM NAV ── */}
      <div
        className="fixed bottom-0 left-0 right-0 px-5 py-3 flex justify-around items-center z-50 backdrop-blur-xl"
        style={{ background: 'rgba(2,6,9,0.92)', borderTop: '1px solid #1e293b' }}
      >
        <button
          onClick={() => setAppMode('free')}
          className="flex flex-col items-center gap-1 transition-all px-6 py-1.5 rounded-xl active:scale-90"
          style={{
            color: appMode === 'free' ? '#38BDF8' : '#334155',
            background: appMode === 'free' ? '#38BDF810' : 'transparent',
          }}
        >
          <span className="text-xl leading-none">✦</span>
          <span
            className="text-[9px] font-bold uppercase tracking-widest"
            style={{ fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif" }}
          >
            Livre
          </span>
        </button>

        <button
          onClick={() => setAppMode('game')}
          className="flex flex-col items-center gap-1 transition-all px-6 py-1.5 rounded-xl active:scale-90"
          style={{
            color: appMode === 'game' || appMode === 'game-play' ? '#38BDF8' : '#334155',
            background: appMode === 'game' || appMode === 'game-play' ? '#38BDF810' : 'transparent',
          }}
        >
          <span className="text-xl leading-none">◈</span>
          <span
            className="text-[9px] font-bold uppercase tracking-widest"
            style={{ fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif" }}
          >
            Lições
          </span>
        </button>
      </div>
    </div>
  );
};

export default App;
