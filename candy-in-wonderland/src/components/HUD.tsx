import React from 'react';
import type { Clue } from '../game/types';

interface HUDProps {
  hp: number;
  maxHp: number;
  clueCount: number;
  totalClues: number;
  levelName: string;
  levelSubtitle: string;
  levelNumber: number;
  objective: string;
  bossActive: boolean;
  bossHp: number;
  bossMaxHp: number;
  bossName: string;
  gateOpen: boolean;
  showGateMsg: boolean;
  onJournalOpen: () => void;
  onPause: () => void;
  newClue: Clue | null;
}

// Shared ornate panel style matching reference image
const ornatePanel = (extra?: React.CSSProperties): React.CSSProperties => ({
  background: 'rgba(3,1,12,0.88)',
  border: '1px solid rgba(200,170,100,0.55)',
  borderRadius: 4,
  backdropFilter: 'blur(3px)',
  position: 'relative',
  boxShadow: '0 0 0 1px rgba(0,0,0,0.8), inset 0 0 12px rgba(0,0,0,0.6), 0 2px 12px rgba(0,0,0,0.5)',
  ...extra,
});

// Corner decoration component
function Corners({ color = 'rgba(200,170,100,0.7)' }: { color?: string }) {
  const c: React.CSSProperties = { position: 'absolute', width: 6, height: 6, border: `1px solid ${color}` };
  return (
    <>
      <div style={{ ...c, top: 2, left: 2, borderRight: 'none', borderBottom: 'none' }} />
      <div style={{ ...c, top: 2, right: 2, borderLeft: 'none', borderBottom: 'none' }} />
      <div style={{ ...c, bottom: 2, left: 2, borderRight: 'none', borderTop: 'none' }} />
      <div style={{ ...c, bottom: 2, right: 2, borderLeft: 'none', borderTop: 'none' }} />
    </>
  );
}

export function HUD({
  hp, maxHp, clueCount, totalClues, levelName, levelSubtitle, levelNumber,
  objective, bossActive, bossHp, bossMaxHp, bossName,
  showGateMsg, onJournalOpen, onPause, newClue
}: HUDProps) {
  return (
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 20,
      fontFamily: '"Courier New", Courier, monospace',
    }}>

      {/* ── TOP-LEFT COLUMN ──────────────────────────────────────────────── */}
      <div style={{ position: 'absolute', top: 8, left: 8, display: 'flex', flexDirection: 'column', gap: 4, maxWidth: 148 }}>

        {/* Truth Meter */}
        <div style={ornatePanel({ padding: '4px 8px 5px' })}>
          <Corners />
          <div style={{
            color: 'rgba(220,190,120,0.7)', fontSize: 6, letterSpacing: 2,
            marginBottom: 4, textAlign: 'center',
          }}>
            TRUTH METER
          </div>
          <div style={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            {Array.from({ length: maxHp }, (_, i) => (
              <span key={i} style={{
                fontSize: 14, lineHeight: 1,
                filter: i < hp
                  ? 'drop-shadow(0 0 4px #FF2255) drop-shadow(0 0 2px #FF0033)'
                  : 'grayscale(1) opacity(0.2)',
                transition: 'filter 0.3s',
              }}>
                ❤️
              </span>
            ))}
          </div>
        </div>

        {/* Clues */}
        <div
          style={ornatePanel({ padding: '4px 8px', cursor: 'pointer', pointerEvents: 'all', display: 'flex', alignItems: 'center', gap: 6 })}
          onClick={onJournalOpen}
        >
          <Corners />
          <span style={{ fontSize: 12, filter: 'drop-shadow(0 0 3px rgba(255,215,0,0.6))' }}>🔍</span>
          <div>
            <div style={{ color: 'rgba(200,170,100,0.55)', fontSize: 6, letterSpacing: 1.5 }}>CLUES</div>
            <div style={{ color: '#FFD700', fontSize: 13, fontWeight: 'bold', lineHeight: 1, textShadow: '0 0 8px rgba(255,215,0,0.5)' }}>
              {clueCount}<span style={{ color: 'rgba(255,215,0,0.35)', fontSize: 9 }}>/{totalClues}</span>
            </div>
          </div>
        </div>

        {/* Objective */}
        <div style={ornatePanel({ padding: '5px 8px 6px' })}>
          <Corners color="rgba(180,140,255,0.5)" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 3 }}>
            <span style={{ color: '#FFD700', fontSize: 9, filter: 'drop-shadow(0 0 4px rgba(255,215,0,0.8))' }}>✦</span>
            <span style={{ color: '#FFD700', fontSize: 7, letterSpacing: 1.5, textShadow: '0 0 6px rgba(255,215,0,0.4)' }}>OBJECTIVE</span>
          </div>
          <div style={{
            color: 'rgba(240,230,255,0.82)', fontSize: 8, lineHeight: 1.45,
            display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {objective}
          </div>
        </div>
      </div>

      {/* ── TOP-CENTER: Logo + Location ──────────────────────────────────── */}
      <div style={{
        position: 'absolute', top: 8, left: '50%', transform: 'translateX(-50%)',
        textAlign: 'center', pointerEvents: 'none',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
      }}>
        {/* Title treatment */}
        <div style={{ position: 'relative', padding: '4px 16px 2px' }}>
          {/* Decorative top line */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center', marginBottom: 2 }}>
            <div style={{ width: 18, height: 1, background: 'rgba(200,160,255,0.4)' }} />
            <span style={{ color: 'rgba(200,160,255,0.55)', fontSize: 8 }}>✦</span>
            <span style={{ color: 'rgba(200,160,255,0.35)', fontSize: 7 }}>✦</span>
            <span style={{ color: 'rgba(200,160,255,0.55)', fontSize: 8 }}>✦</span>
            <div style={{ width: 18, height: 1, background: 'rgba(200,160,255,0.4)' }} />
          </div>
          {/* Title */}
          <div style={{
            color: '#D5B3FF',
            fontSize: 13, letterSpacing: 3, fontWeight: 'bold',
            textShadow: '0 0 12px rgba(170,80,255,1), 0 0 24px rgba(100,0,200,0.6), 0 0 40px rgba(100,0,200,0.3)',
            whiteSpace: 'nowrap',
          }}>
            CANDY IN WONDERLAND
          </div>
          {/* Decorative bottom line */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, justifyContent: 'center', marginTop: 2 }}>
            <div style={{ width: 24, height: 1, background: 'rgba(200,160,255,0.25)' }} />
            <span style={{ color: 'rgba(200,160,255,0.3)', fontSize: 7 }}>~</span>
            <div style={{ width: 30, height: 1, background: 'rgba(200,160,255,0.25)' }} />
            <span style={{ color: 'rgba(200,160,255,0.3)', fontSize: 7 }}>~</span>
            <div style={{ width: 24, height: 1, background: 'rgba(200,160,255,0.25)' }} />
          </div>
        </div>

        {/* Location badge */}
        <div style={ornatePanel({ padding: '4px 16px 5px', minWidth: 170 })}>
          <Corners color="rgba(200,170,100,0.6)" />
          <div style={{
            color: 'rgba(255,255,255,0.9)', fontSize: 11, fontWeight: 'bold',
            letterSpacing: 0.3, lineHeight: 1.4, textAlign: 'center',
          }}>
            {levelName} — {levelSubtitle}
          </div>
          <div style={{
            color: 'rgba(200,160,255,0.6)', fontSize: 8, letterSpacing: 2,
            textAlign: 'center', marginTop: 1,
          }}>
            ◆ Lv. {levelNumber} ◆
          </div>
        </div>
      </div>

      {/* ── TOP-RIGHT: Pause ─────────────────────────────────────────────── */}
      <div
        style={ornatePanel({
          position: 'absolute', top: 8, right: 8,
          width: 40, height: 40, pointerEvents: 'all', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'rgba(255,255,255,0.75)', fontSize: 16,
        })}
        onClick={onPause}
      >
        <Corners />
        <span style={{ letterSpacing: 2, fontWeight: 'bold' }}>⏸</span>
      </div>

      {/* ── GATE OPEN notification ───────────────────────────────────────── */}
      {showGateMsg && !bossActive && (
        <div style={{
          position: 'absolute', top: '38%', left: '50%', transform: 'translate(-50%, -50%)',
          ...ornatePanel({ border: '1px solid rgba(155,89,182,0.8)', padding: '12px 24px', textAlign: 'center' }),
          animation: 'hudFadeInOut 3.5s ease forwards',
        }}>
          <Corners color="rgba(155,89,182,0.8)" />
          <div style={{ color: '#D5B3FF', fontSize: 10, letterSpacing: 3, marginBottom: 4 }}>✦ THE GATE OPENS</div>
          <div style={{ color: 'white', fontSize: 13, fontWeight: 'bold' }}>Path to truth revealed…</div>
        </div>
      )}

      {/* ── BOSS HP bar ──────────────────────────────────────────────────── */}
      {bossActive && bossHp > 0 && (
        <div style={{
          position: 'absolute', bottom: 220, left: '50%', transform: 'translateX(-50%)',
          width: 260, ...ornatePanel({ border: '1px solid rgba(255,60,60,0.5)', padding: '8px 12px' }),
        }}>
          <Corners color="rgba(255,60,60,0.7)" />
          <div style={{ color: '#FF8888', fontSize: 9, letterSpacing: 2, marginBottom: 5 }}>
            ⚠ {bossName.toUpperCase()}
          </div>
          <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 3, height: 10, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${(bossHp / bossMaxHp) * 100}%`,
              background: 'linear-gradient(to right, #CC0000, #FF6666)',
              borderRadius: 3, transition: 'width 0.3s ease',
              boxShadow: '0 0 8px rgba(255,0,0,0.5)',
            }} />
          </div>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 8, marginTop: 3, textAlign: 'right' }}>
            {bossHp} / {bossMaxHp}
          </div>
        </div>
      )}

      {/* ── NEW CLUE popup ───────────────────────────────────────────────── */}
      {newClue && (
        <div style={{
          position: 'absolute', top: '32%', left: '50%', transform: 'translateX(-50%)',
          ...ornatePanel({ border: '1px solid rgba(255,215,0,0.6)', padding: '10px 20px', textAlign: 'center', minWidth: 210 }),
          animation: 'hudFadeInOut 3s ease forwards',
          boxShadow: '0 0 24px rgba(255,215,0,0.2)',
        }}>
          <Corners color="rgba(255,215,0,0.7)" />
          <div style={{ color: '#FFD700', fontSize: 8, letterSpacing: 2, marginBottom: 4 }}>✦ NEW CLUE COLLECTED ✦</div>
          <div style={{ color: 'white', fontSize: 13, fontWeight: 'bold', marginBottom: 5 }}>{newClue.title}</div>
          <div style={{
            display: 'inline-block',
            background: 'rgba(155,89,182,0.25)', border: '1px solid rgba(155,89,182,0.6)',
            borderRadius: 3, padding: '2px 8px',
            color: '#D5B3FF', fontSize: 8, letterSpacing: 1.5,
          }}>
            {newClue.category}
          </div>
        </div>
      )}

      <style>{`
        @keyframes hudFadeInOut {
          0%   { opacity: 0; transform: translate(-50%, -50%) scale(0.92); }
          15%  { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          75%  { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
