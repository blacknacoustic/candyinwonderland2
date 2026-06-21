import React, { useEffect, useRef, useState } from 'react';
import type { SaveProfile, GameSettings } from '../game/types';
import { loadProfiles, createNewProfile, saveProfile, deleteProfile } from '../game/SaveSystem';

interface MainMenuProps {
  onStartGame: (profile: SaveProfile) => void;
  onOptions?: () => void;
  settings: GameSettings;
  onSettingsChange: (s: GameSettings) => void;
}

export function MainMenu({ onStartGame, settings, onSettingsChange }: MainMenuProps) {
  const [screen, setScreen] = useState<'main' | 'profiles' | 'credits' | 'options'>('main');
  const [profiles, setProfiles] = useState<(SaveProfile | null)[]>(loadProfiles());
  const [newName, setNewName] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setPulse(p => !p), 800);
    return () => clearInterval(id);
  }, []);

  const handleSelectSlot = (i: number) => {
    const prof = profiles[i];
    if (prof) {
      onStartGame(prof);
    } else {
      setSelectedSlot(i);
    }
  };

  const handleCreateProfile = () => {
    if (!newName.trim() || selectedSlot === null) return;
    const prof = createNewProfile(selectedSlot, newName.trim());
    saveProfile(prof);
    setProfiles(loadProfiles());
    setNewName('');
    setSelectedSlot(null);
    onStartGame(prof);
  };

  const handleDeleteProfile = (e: React.MouseEvent, i: number) => {
    e.stopPropagation();
    deleteProfile(i);
    setProfiles(loadProfiles());
  };

  // ── OPTIONS SCREEN ──────────────────────────────────────────────────────
  if (screen === 'options') {
    return (
      <MenuWrapper>
        <div style={{ color: '#D5B3FF', fontSize: 11, letterSpacing: 3, marginBottom: 18, textAlign: 'center' }}>⚙ OPTIONS</div>

        <SectionLabel>AUDIO</SectionLabel>
        <VolRow label="MUSIC"
          value={settings.musicVolume} muted={settings.musicMuted}
          onVol={v => onSettingsChange({ ...settings, musicVolume: v })}
          onMute={() => onSettingsChange({ ...settings, musicMuted: !settings.musicMuted })}
        />
        <VolRow label="SFX"
          value={settings.sfxVolume} muted={settings.sfxMuted}
          onVol={v => onSettingsChange({ ...settings, sfxVolume: v })}
          onMute={() => onSettingsChange({ ...settings, sfxMuted: !settings.sfxMuted })}
        />

        <SectionLabel style={{ marginTop: 12 }}>GAMEPLAY</SectionLabel>
        <SettingRow label="TEXT SPEED">
          <input type="range" min={10} max={50} step={5} value={settings.textSpeed}
            onChange={e => onSettingsChange({ ...settings, textSpeed: Number(e.target.value) })}
            style={{ flex: 1, accentColor: '#9B59B6' }}
          />
          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 9, width: 30, textAlign: 'right' }}>
            {settings.textSpeed}
          </span>
        </SettingRow>
        <SettingRow label="CONTROLS">
          <ToggleBtn active={settings.mobileControls}
            onClick={() => onSettingsChange({ ...settings, mobileControls: !settings.mobileControls })}>
            {settings.mobileControls ? 'MOBILE ON' : 'MOBILE OFF'}
          </ToggleBtn>
        </SettingRow>
        <SettingRow label="AUTO-SAVE">
          <ToggleBtn active={settings.autoSave}
            onClick={() => onSettingsChange({ ...settings, autoSave: !settings.autoSave })}>
            {settings.autoSave ? 'ON' : 'OFF'}
          </ToggleBtn>
        </SettingRow>

        <div style={{ marginTop: 18 }}>
          <BackBtn onClick={() => setScreen('main')} />
        </div>
      </MenuWrapper>
    );
  }

  if (screen === 'profiles') {
    return (
      <MenuWrapper>
        <div style={{ color: '#D5B3FF', fontSize: 11, letterSpacing: 3, marginBottom: 16 }}>SELECT PROFILE</div>
        {profiles.map((prof, i) => (
          <div key={i} style={{ marginBottom: 10 }}>
            <div
              onClick={() => handleSelectSlot(i)}
              style={{
                background: 'rgba(155,89,182,0.1)',
                border: '1px solid rgba(155,89,182,0.4)',
                borderRadius: 6, padding: '10px 14px',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(155,89,182,0.2)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(155,89,182,0.1)'; }}
            >
              {prof ? (
                <>
                  <div>
                    <div style={{ color: 'white', fontSize: 12 }}>{prof.name}</div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 9, marginTop: 2 }}>
                      Level {prof.level} • {prof.clues.length} clues • {prof.truthFragments.length} fragments
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <span style={{ color: '#A0D468', fontSize: 10 }}>▶ CONTINUE</span>
                    <span
                      onClick={e => handleDeleteProfile(e, i)}
                      style={{ color: '#FF6666', fontSize: 10, cursor: 'pointer' }}
                      title="Delete profile"
                    >✕</span>
                  </div>
                </>
              ) : (
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, letterSpacing: 1 }}>
                  ＋ New Profile — Slot {i + 1}
                </div>
              )}
            </div>
            {selectedSlot === i && (
              <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                <input
                  autoFocus
                  placeholder="Enter your name…"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleCreateProfile(); if (e.key === 'Escape') setSelectedSlot(null); }}
                  style={{
                    flex: 1, padding: '6px 10px',
                    background: 'rgba(0,0,0,0.5)',
                    border: '1px solid rgba(155,89,182,0.5)',
                    color: 'white', borderRadius: 4,
                    fontFamily: 'inherit', fontSize: 11,
                    outline: 'none',
                  }}
                />
                <button
                  onClick={handleCreateProfile}
                  style={{
                    padding: '6px 14px',
                    background: 'rgba(155,89,182,0.3)',
                    border: '1px solid #9B59B6',
                    color: '#D5B3FF', borderRadius: 4,
                    cursor: 'pointer', fontFamily: 'inherit', fontSize: 11,
                  }}
                >START</button>
              </div>
            )}
          </div>
        ))}
        <BackBtn onClick={() => { setSelectedSlot(null); setScreen('main'); }} />
      </MenuWrapper>
    );
  }

  if (screen === 'credits') {
    return (
      <MenuWrapper>
        <div style={{ color: '#D5B3FF', fontSize: 11, letterSpacing: 3, marginBottom: 16 }}>CREDITS</div>
        <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, lineHeight: 2, textAlign: 'center' }}>
          <div style={{ color: '#FFD700', marginBottom: 8 }}>✦ CANDY IN WONDERLAND ✦</div>
          <div>A mystery-adventure about truth, courage,</div>
          <div>and the courage to separate rumor from record.</div>
          <div style={{ marginTop: 16, color: 'rgba(255,255,255,0.4)', fontSize: 9 }}>
            All characters and events are fictional.<br />
            Not every clue is proof.<br />
            Not every rumor is a record.
          </div>
          <div style={{ marginTop: 16, color: '#D5B3FF', fontSize: 10 }}>
            "Truth requires courage, evidence,<br />patience, and honesty."
          </div>
        </div>
        <div style={{ marginTop: 20 }}>
          <BackBtn onClick={() => setScreen('main')} />
        </div>
      </MenuWrapper>
    );
  }

  return (
    <MenuWrapper>
      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div style={{ color: 'rgba(155,89,182,0.6)', fontSize: 10, letterSpacing: 4, marginBottom: 6 }}>✦ ✦ ✦</div>
        <h1 style={{
          color: '#D5B3FF', fontSize: 'clamp(24px, 5vw, 36px)',
          fontWeight: 'bold', letterSpacing: 4, margin: 0,
          textShadow: '0 0 30px rgba(155,89,182,0.8), 0 0 60px rgba(155,89,182,0.4)',
        }}>
          CANDY IN
        </h1>
        <h1 style={{
          color: '#FFD700', fontSize: 'clamp(24px, 5vw, 36px)',
          fontWeight: 'bold', letterSpacing: 6, margin: 0,
          textShadow: '0 0 30px rgba(255,215,0,0.8)',
        }}>
          WONDERLAND
        </h1>
        <div style={{ color: 'rgba(155,89,182,0.6)', fontSize: 10, letterSpacing: 4, marginTop: 6 }}>✦ ✦ ✦</div>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 9, letterSpacing: 2, marginTop: 8 }}>
          A MYSTERY ADVENTURE IN 20 WONDERLAND STATES
        </div>
      </div>

      {/* Candy art */}
      <CandySprite />

      {/* Menu items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 240, margin: '20px auto 0' }}>
        <MenuBtn onClick={() => setScreen('profiles')} primary>▶ START GAME</MenuBtn>
        <MenuBtn onClick={() => setScreen('options')}>⚙ OPTIONS</MenuBtn>
        <MenuBtn onClick={() => setScreen('credits')}>✦ CREDITS</MenuBtn>
      </div>

      <div style={{
        marginTop: 20, textAlign: 'center',
        color: pulse ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.2)',
        fontSize: 10, letterSpacing: 2,
        transition: 'color 0.4s',
      }}>
        PRESS ANY KEY TO BEGIN
      </div>
    </MenuWrapper>
  );
}

function CandySprite() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const draw = () => {
      frame.current++;
      ctx.clearRect(0, 0, 100, 120);
      const x = 50, y = 70;
      const legOff = Math.sin(frame.current * 0.08) * 4;

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(x, y + 20, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Legs
      ctx.fillStyle = '#2C2C5E';
      ctx.fillRect(x - 10, y + 4, 9, 16 + legOff);
      ctx.fillRect(x + 1, y + 4, 9, 16 - legOff);

      // Body
      ctx.fillStyle = '#6C3483';
      ctx.fillRect(x - 12, y - 16, 24, 24);

      // Notebook
      ctx.fillStyle = '#FFD700';
      ctx.fillRect(x - 9, y - 12, 9, 12);
      ctx.fillStyle = '#8B7000';
      ctx.fillRect(x - 8, y - 10, 7, 1);
      ctx.fillRect(x - 8, y - 8, 7, 1);

      // Head
      ctx.fillStyle = '#5C3317';
      ctx.beginPath();
      ctx.arc(x, y - 24, 15, 0, Math.PI * 2);
      ctx.fill();

      // Afro
      ctx.fillStyle = '#1A0A00';
      ctx.beginPath();
      ctx.arc(x, y - 32, 16, 0, Math.PI, true);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - 12, y - 28, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 12, y - 28, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y - 38, 11, 0, Math.PI * 2);
      ctx.fill();

      // Face
      ctx.fillStyle = '#7A4520';
      ctx.beginPath();
      ctx.arc(x, y - 22, 11, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#2C1810';
      ctx.fillRect(x - 5, y - 25, 3, 3);
      ctx.fillRect(x + 2, y - 25, 3, 3);
      ctx.fillStyle = '#FFF';
      ctx.fillRect(x - 4, y - 25, 1, 2);
      ctx.fillRect(x + 3, y - 25, 1, 2);

      // Smile
      ctx.fillStyle = '#3D1C0A';
      ctx.fillRect(x - 3, y - 18, 6, 2);

      // Glow
      const glow = Math.sin(frame.current * 0.05) * 0.15 + 0.15;
      ctx.fillStyle = `rgba(155,89,182,${glow})`;
      ctx.beginPath();
      ctx.arc(x, y - 10, 40, 0, Math.PI * 2);
      ctx.fill();
    };

    const id = setInterval(draw, 50);
    draw();
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <canvas ref={canvasRef} width={100} height={120} style={{ display: 'block' }} />
    </div>
  );
}

function MenuWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'radial-gradient(ellipse at center, #0D0520 0%, #030108 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: '"Courier New", Courier, monospace',
    }}>
      {/* Stars */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        {Array.from({ length: 40 }, (_, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: `${(i * 37) % 100}%`,
            top: `${(i * 53) % 100}%`,
            width: 2, height: 2,
            background: `rgba(255,255,255,${0.2 + (i % 5) * 0.12})`,
            borderRadius: '50%',
          }} />
        ))}
      </div>
      <div style={{
        position: 'relative', zIndex: 1,
        width: '90%', maxWidth: 480,
        padding: '30px 24px',
      }}>
        {children}
      </div>
    </div>
  );
}

function MenuBtn({ children, onClick, primary }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: '100%', padding: '11px 0',
        background: primary ? 'rgba(155,89,182,0.25)' : 'transparent',
        border: `1px solid ${primary ? 'rgba(155,89,182,0.6)' : 'rgba(255,255,255,0.15)'}`,
        color: primary ? '#D5B3FF' : 'rgba(255,255,255,0.7)',
        borderRadius: 6, cursor: 'pointer',
        fontFamily: 'inherit', fontSize: 13, letterSpacing: 3,
        transition: 'all 0.15s',
      }}
      onMouseEnter={e => { (e.target as HTMLButtonElement).style.opacity = '0.8'; }}
      onMouseLeave={e => { (e.target as HTMLButtonElement).style.opacity = '1'; }}
    >
      {children}
    </button>
  );
}

function BackBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: '100%', padding: '9px 0', marginTop: 8,
        background: 'transparent',
        border: '1px solid rgba(255,255,255,0.15)',
        color: 'rgba(255,255,255,0.5)',
        borderRadius: 6, cursor: 'pointer',
        fontFamily: 'inherit', fontSize: 11, letterSpacing: 2,
      }}
    >
      ◀ BACK
    </button>
  );
}

function SectionLabel({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      color: 'rgba(255,255,255,0.35)', fontSize: 9, letterSpacing: 2, marginBottom: 8, ...style,
    }}>
      {children}
    </div>
  );
}

function VolRow({ label, value, muted, onVol, onMute }: {
  label: string; value: number; muted: boolean;
  onVol: (v: number) => void; onMute: () => void;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
      <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 9, letterSpacing: 1, width: 34, flexShrink: 0 }}>
        {label}
      </span>
      <input type="range" min={0} max={1} step={0.05} value={value}
        onChange={e => onVol(Number(e.target.value))}
        disabled={muted}
        style={{ flex: 1, accentColor: '#9B59B6', opacity: muted ? 0.35 : 1 }}
      />
      <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 9, width: 26, textAlign: 'right', flexShrink: 0 }}>
        {muted ? 'OFF' : `${Math.round(value * 100)}%`}
      </span>
      <button onClick={onMute} title={muted ? 'Unmute' : 'Mute'} style={{
        width: 26, height: 20, flexShrink: 0,
        background: muted ? 'rgba(200,50,50,0.25)' : 'rgba(155,89,182,0.15)',
        border: `1px solid ${muted ? 'rgba(200,50,50,0.5)' : 'rgba(155,89,182,0.35)'}`,
        color: muted ? '#FF8888' : '#9B59B6',
        borderRadius: 4, cursor: 'pointer', fontSize: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'inherit',
      }}>
        {muted ? '✕' : '♪'}
      </button>
    </div>
  );
}

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
      <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 9, letterSpacing: 1, width: 70, flexShrink: 0 }}>
        {label}
      </span>
      {children}
    </div>
  );
}

function ToggleBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} style={{
      padding: '4px 12px',
      background: active ? 'rgba(155,89,182,0.35)' : 'transparent',
      border: `1px solid ${active ? '#9B59B6' : 'rgba(255,255,255,0.2)'}`,
      color: active ? '#D5B3FF' : 'rgba(255,255,255,0.4)',
      borderRadius: 4, cursor: 'pointer',
      fontFamily: 'inherit', fontSize: 9, letterSpacing: 1,
    }}>
      {children}
    </button>
  );
}
