import React, { useEffect, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';
import { PixiGlow }   from '../game/PixiGlow';
import { AudioManager } from '../game/AudioManager';
import type { GameCallbacks } from '../game/GameEngine';
import type { LevelData } from '../game/types';

interface GameCanvasProps {
  level: LevelData;
  audio: AudioManager;
  callbacks: GameCallbacks;
  engineRef: React.MutableRefObject<GameEngine | null>;
}

export function GameCanvas({ level, audio, callbacks, engineRef }: GameCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const W = host.clientWidth;
    const H = host.clientHeight;

    // ── Canvas 2D — game logic + base rendering ─────────────────────────
    const canvas = document.createElement('canvas');
    canvas.width  = W;
    canvas.height = H;
    canvas.style.cssText = `
      position:absolute; inset:0;
      width:100%; height:100%;
      image-rendering:pixelated;
      cursor:crosshair;
      z-index:10;
    `;
    host.appendChild(canvas);

    // ── PixiJS — WebGL glow / atmosphere overlay ────────────────────────
    let pixi: PixiGlow | null = null;
    try {
      pixi = new PixiGlow(host, W, H);
    } catch (e) {
      console.warn('[PixiGlow] WebGL unavailable, running without glow layer:', e);
    }

    // ── Game engine ─────────────────────────────────────────────────────
    const engine = new GameEngine(canvas, audio, callbacks);
    if (pixi) engine.setPixiGlow(pixi);
    engineRef.current = engine;
    engine.loadLevel(level);
    engine.start();

    // ── Resize ──────────────────────────────────────────────────────────
    const resize = () => {
      const parent = host;
      const nW = parent.clientWidth;
      const nH = parent.clientHeight;
      canvas.width  = nW;
      canvas.height = nH;
      pixi?.resize(nW, nH);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    window.addEventListener('resize', resize);

    // ── Audio unlock ────────────────────────────────────────────────────
    const unlock = () => audio.resume();
    window.addEventListener('pointerdown', unlock, { once: true });

    return () => {
      engine.stop();
      engine.unbindKeys();
      engine.setPixiGlow(null);
      pixi?.destroy();
      if (host.contains(canvas)) host.removeChild(canvas);
      ro.disconnect();
      window.removeEventListener('resize', resize);
      engineRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  return (
    <div
      ref={hostRef}
      style={{ position: 'absolute', inset: 0 }}
    />
  );
}
