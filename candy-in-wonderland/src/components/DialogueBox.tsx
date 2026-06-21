import React, { useEffect, useState, useRef } from 'react';
import type { DialogueLine } from '../game/types';

const CAT_STYLE: Record<string, { color: string; bg: string }> = {
  'VERIFIED RECORD':  { color: '#4ADE80', bg: 'rgba(74,222,128,0.12)' },
  'PUBLIC STATEMENT': { color: '#60A5FA', bg: 'rgba(96,165,250,0.12)' },
  'MEDIA REPORT':     { color: '#FBBF24', bg: 'rgba(251,191,36,0.12)' },
  'ALLEGATION':       { color: '#F87171', bg: 'rgba(248,113,113,0.12)' },
  'RUMOR':            { color: '#FB923C', bg: 'rgba(251,146,60,0.12)' },
  'CONTRADICTION':    { color: '#C084FC', bg: 'rgba(192,132,252,0.12)' },
  'UNPROVEN THEORY':  { color: '#94A3B8', bg: 'rgba(148,163,184,0.12)' },
  'SYMBOLIC CLUE':    { color: '#E879F9', bg: 'rgba(232,121,249,0.12)' },
  'WONDERLAND CLUE':  { color: '#D5B3FF', bg: 'rgba(213,179,255,0.12)' },
};

interface DialogueBoxProps {
  lines: DialogueLine[];
  index: number;
  textSpeed: number;
  onAdvance: () => void;
}

export function DialogueBox({ lines, index, textSpeed, onAdvance }: DialogueBoxProps) {
  const line = lines[index];
  const [displayedText, setDisplayedText] = useState('');
  const [done, setDone] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const charRef = useRef(0);

  useEffect(() => {
    setDisplayedText('');
    setDone(false);
    charRef.current = 0;
    if (!line) return;
    const delay = Math.max(10, 60 - textSpeed);
    const tick = () => {
      charRef.current++;
      setDisplayedText(line.text.slice(0, charRef.current));
      if (charRef.current < line.text.length) {
        timerRef.current = setTimeout(tick, delay);
      } else {
        setDone(true);
      }
    };
    timerRef.current = setTimeout(tick, delay);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [line, textSpeed]);

  const handleClick = () => {
    if (!done) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setDisplayedText(line.text);
      setDone(true);
    } else {
      onAdvance();
    }
  };

  if (!line) return null;
  const cat = line.category ? (CAT_STYLE[line.category] ?? { color: '#AAA', bg: 'rgba(170,170,170,0.1)' }) : null;

  return (
    <div
      onClick={handleClick}
      style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        background: 'rgba(3,1,12,0.96)',
        borderTop: '2px solid rgba(155,89,182,0.65)',
        zIndex: 30,
        fontFamily: '"Courier New", Courier, monospace',
        cursor: 'pointer',
        backdropFilter: 'blur(6px)',
        boxShadow: '0 -4px 20px rgba(100,0,200,0.2)',
      }}
    >
      {/* Top decorative border accent */}
      <div style={{
        height: 3,
        background: 'linear-gradient(to right, transparent 5%, rgba(155,89,182,0.7) 25%, rgba(180,120,255,0.5) 50%, rgba(100,200,255,0.4) 70%, transparent 95%)',
      }} />

      <div style={{ padding: '12px 14px 10px' }}>
        {/* Main content row: portrait + text */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 8 }}>

          {/* Portrait box */}
          <div style={{
            flexShrink: 0,
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
          }}>
            <div style={{
              width: 70, height: 70,
              background: 'rgba(20,8,50,0.9)',
              border: '1px solid rgba(155,89,182,0.6)',
              borderRadius: 6,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden',
              boxShadow: '0 0 10px rgba(100,0,200,0.3)',
            }}>
              <PortraitCanvas speaker={line.speaker} />
            </div>
            {/* Speaker name below portrait */}
            <div style={{
              color: '#FFD700',
              fontSize: 9, fontWeight: 'bold', letterSpacing: 1.5,
              textShadow: '0 0 8px rgba(255,215,0,0.5)',
              textAlign: 'center', maxWidth: 70,
            }}>
              {line.speaker.toUpperCase()}
            </div>
          </div>

          {/* Dialogue text */}
          <div style={{ flex: 1, paddingTop: 4 }}>
            <div style={{
              color: 'rgba(255,255,255,0.92)',
              fontSize: 13, lineHeight: 1.65,
              minHeight: 60,
              textShadow: '0 1px 2px rgba(0,0,0,0.8)',
            }}>
              {displayedText}
              {!done && (
                <span style={{
                  display: 'inline-block', width: 2, height: 13,
                  background: 'rgba(255,255,255,0.7)',
                  marginLeft: 1, verticalAlign: 'middle',
                  animation: 'dialogueCursor 0.6s ease-in-out infinite',
                }} />
              )}
            </div>
          </div>
        </div>

        {/* Bottom row: category + prompt */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
          {/* Clue category */}
          {cat && line.category ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 10 }}>📋</span>
              <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 8, letterSpacing: 1 }}>CLUE CATEGORY</span>
              <span style={{
                color: cat.color, background: cat.bg,
                border: `1px solid ${cat.color}55`,
                borderRadius: 3, padding: '1px 7px',
                fontSize: 9, fontWeight: 'bold', letterSpacing: 1,
              }}>
                {line.category}
              </span>
            </div>
          ) : <div />}

          {/* Continue prompt */}
          <div style={{
            color: done ? 'rgba(255,255,255,0.55)' : 'transparent',
            fontSize: 9, letterSpacing: 1,
            transition: 'color 0.3s',
            animation: done ? 'dialoguePulse 1.2s ease-in-out infinite' : 'none',
          }}>
            Tap / Press Interact ▶
          </div>
        </div>
      </div>

      <style>{`
        @keyframes dialogueCursor {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes dialoguePulse {
          0%, 100% { opacity: 0.55; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// ── Portrait Canvas renderer ──────────────────────────────────────────────────
function PortraitCanvas({ speaker }: { speaker: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const W = 68, H = 68;
    canvas.width = W;
    canvas.height = H;
    ctx.clearRect(0, 0, W, H);

    const sl = speaker.toLowerCase();
    const hash = speaker.split('').reduce((a, c) => a + c.charCodeAt(0), 0);

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, `hsl(${260 + (hash % 60)}, 45%, 16%)`);
    bg.addColorStop(1, `hsl(${240 + (hash % 40)}, 35%, 8%)`);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Skin tone based on speaker
    const skinTone =
      sl === 'candy' ? '#7D4E24' :
      sl === 'witness' ? '#8D5524' :
      sl === 'scholar' ? '#C68642' :
      sl === 'wanderer' ? '#6B3F1E' :
      sl.includes('boss') ? '#3A1A5E' :
      `hsl(${(hash * 13) % 30 + 18}, 55%, 42%)`;

    const hairColor =
      sl === 'candy' ? '#0D0D0D' :
      sl === 'scholar' ? '#2A1A00' :
      `hsl(${(hash * 7) % 30 + 10}, 30%, 12%)`;

    const outfitColor =
      sl === 'candy' ? '#5B21B6' :
      sl === 'witness' ? '#374151' :
      sl === 'scholar' ? '#1E3A5F' :
      `hsl(${(hash * 23) % 360}, 40%, 28%)`;

    // Outfit / body
    ctx.fillStyle = outfitColor;
    ctx.fillRect(10, 46, 48, 22);

    // Collar/shirt
    ctx.fillStyle = `hsl(${(hash * 17) % 360}, 30%, 50%)`;
    ctx.fillRect(26, 44, 16, 6);

    // Head
    ctx.fillStyle = skinTone;
    ctx.beginPath();
    ctx.ellipse(34, 38, 16, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = hairColor;
    if (sl === 'candy') {
      // Afro
      ctx.beginPath();
      ctx.ellipse(34, 22, 19, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(34, 28, 16, 12, 0, 0, Math.PI);
      ctx.fill();
    } else if (sl === 'scholar') {
      // Academic flat top
      ctx.fillRect(18, 18, 32, 14);
      ctx.beginPath();
      ctx.arc(34, 22, 16, Math.PI, Math.PI * 2);
      ctx.fill();
      // Hat brim
      ctx.fillStyle = '#1A0A00';
      ctx.fillRect(14, 18, 40, 4);
    } else {
      // Standard hair
      ctx.beginPath();
      ctx.arc(34, 24, 15, Math.PI * 0.85, Math.PI * 2.15);
      ctx.fill();
      ctx.fillRect(20, 20, 28, 12);
    }

    // Eyes
    const eyeY = 36;
    ctx.fillStyle = '#FFF8F0';
    ctx.fillRect(22, eyeY, 8, 5);
    ctx.fillRect(38, eyeY, 8, 5);
    ctx.fillStyle = '#1A0800';
    ctx.fillRect(24, eyeY + 1, 4, 3);
    ctx.fillRect(40, eyeY + 1, 4, 3);
    // Whites highlight
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(25, eyeY + 1, 2, 1);
    ctx.fillRect(41, eyeY + 1, 2, 1);

    // Nose
    ctx.fillStyle = `hsl(${skinTone}, 50%, 30%)`;
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(32, 42, 4, 3);

    // Mouth
    const mouthColor = sl === 'candy' ? '#CC3366' : '#7D3030';
    ctx.fillStyle = mouthColor;
    ctx.fillRect(27, 46, 14, 3);

    // Frame border glow
    ctx.strokeStyle = 'rgba(155,89,182,0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
  }, [speaker]);

  return <canvas ref={canvasRef} style={{ display: 'block', width: 68, height: 68 }} />;
}
