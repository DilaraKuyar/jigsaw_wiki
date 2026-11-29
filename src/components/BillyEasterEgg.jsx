import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const BILLY_STILL_URL = 'https://image.tmdb.org/t/p/w1280/dr46plQD6sDp1Y9JHUvLPnKr58.jpg';

/**
 * Realistic drop-by-drop blood splatter & dripping canvas over 5 seconds.
 */
function BloodCanvasOverlay({ onDone }) {
  const canvasRef = useRef(null);
  const [textVisible, setTextVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const width = window.innerWidth;
    const height = window.innerHeight;
    const startTime = performance.now();
    const FLOOD_DURATION = 5000;
    const HOLD_UNTIL = 5600;
    const FADE_DONE = 6400;

    const drips = [];
    let lastSpawn = startTime;
    let rafId = null;

    const spawnDrop = (progress) => {
      const x = Math.random() * width;
      const y = Math.random() * height * (0.15 + progress * 0.85);
      const baseR = 4 + Math.random() * (10 + progress * 34);

      const drawBlotch = (cx, cy, r, alpha) => {
        const grad = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
        grad.addColorStop(0, `rgba(178, 18, 26, ${alpha})`);
        grad.addColorStop(0.55, `rgba(118, 8, 14, ${alpha})`);
        grad.addColorStop(1, `rgba(54, 3, 7, ${alpha * 0.96})`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 195, 195, ${alpha * 0.18})`;
        ctx.beginPath();
        ctx.ellipse(cx - r * 0.28, cy - r * 0.28, r * 0.24, r * 0.14, -0.5, 0, Math.PI * 2);
        ctx.fill();
      };

      drawBlotch(x, y, baseR, 0.92);

      const splashCount = 2 + Math.floor(Math.random() * 5);
      for (let i = 0; i < splashCount; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const dist = baseR * (1.1 + Math.random() * 1.9);
        const sr = Math.max(1.4, baseR * (0.12 + Math.random() * 0.24));
        drawBlotch(x + Math.cos(angle) * dist, y + Math.sin(angle) * dist, sr, 0.85);
      }

      if (drips.length < 95 && (Math.random() < 0.55 || progress > 0.35)) {
        drips.push({
          x,
          y: y + baseR * 0.4,
          r: Math.max(2.2, Math.min(baseR * 0.42, 11)),
          vy: 0.45 + Math.random() * (1.4 + progress * 2.6),
          life: 60 + Math.random() * 180,
        });
      }
    };

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / FLOOD_DURATION);

      if (elapsed < FLOOD_DURATION) {
        const intervalMs = Math.max(12, 220 * Math.pow(1 - progress, 2.2));
        if (now - lastSpawn >= intervalMs) {
          const burst = progress < 0.25 ? 1 : progress < 0.55 ? 2 : progress < 0.8 ? 5 : 11;
          for (let i = 0; i < burst; i += 1) {
            spawnDrop(progress);
          }
          lastSpawn = now;
        }

        for (let i = drips.length - 1; i >= 0; i -= 1) {
          const d = drips[i];
          d.y += d.vy;
          d.vy *= 0.996;
          d.life -= 1;

          ctx.fillStyle = 'rgba(112, 8, 14, 0.88)';
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();

          if (d.life <= 0 || d.y > height + 30) {
            drips.splice(i, 1);
          }
        }

        if (progress > 0.72) {
          const sealAlpha = ((progress - 0.72) / 0.28) * 0.085;
          ctx.fillStyle = `rgba(74, 4, 9, ${sealAlpha})`;
          ctx.fillRect(0, 0, width, height);
        }
      }

      if (elapsed >= 3400) setTextVisible(true);
      if (elapsed >= HOLD_UNTIL) setFadingOut(true);
      if (elapsed >= FADE_DONE) {
        onDone();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    spawnDrop(0);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [onDone]);

  return (
    <div
      aria-live="polite"
      onClick={onDone}
      className={`fixed inset-0 z-[999] overflow-hidden cursor-pointer transition-opacity duration-700 ${
        fadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div
        className={`pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center transition-opacity duration-700 ${
          textVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="font-cinzel text-3xl font-black tracking-[0.22em] text-[#FAF6E8]/92 uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)] sm:text-6xl">
          Oh yes… there will be blood.
        </span>
      </div>
    </div>
  );
}

/**
 * Hidden site-wide keyboard Easter eggs (ignored inside form inputs):
 * - "billy"     -> Billy puppet fullscreen flash
 * - "blood"     -> Drop-by-drop 5s blood pool splatter
 * - "gameover"  -> Heavy blackout + GAME OVER slam
 * - "spiral"    -> Animated crimson Jigsaw spiral
 * - "jigsaw"    -> 3-second green CRT surveillance camera filter
 * - "liveordie" -> Make Your Choice (LIVE / DIE) modal
 */
export default function BillyEasterEgg() {
  const [billyVisible, setBillyVisible] = useState(false);
  const [bloodKey, setBloodKey] = useState(0);
  const [bloodVisible, setBloodVisible] = useState(false);
  const [gameOverVisible, setGameOverVisible] = useState(false);
  const [spiralKey, setSpiralKey] = useState(0);
  const [spiralVisible, setSpiralVisible] = useState(false);
  const [crtVisible, setCrtVisible] = useState(false);
  const [choiceVisible, setChoiceVisible] = useState(false);

  const bufferRef = useRef('');
  const timersRef = useRef({});

  const schedule = (name, fn, ms) => {
    if (timersRef.current[name]) window.clearTimeout(timersRef.current[name]);
    timersRef.current[name] = window.setTimeout(fn, ms);
  };

  const triggerGameOver = () => {
    setGameOverVisible(false);
    window.requestAnimationFrame(() => setGameOverVisible(true));
    schedule('gameover', () => setGameOverVisible(false), 2250);
  };

  useEffect(() => {
    const isTypingInField = (target) => {
      if (!target) return false;
      const tag = target.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable
      );
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setChoiceVisible(false);
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingInField(event.target)) return;
      if (event.key.length !== 1) return;

      const ch = event.key.toLowerCase().replace('ı', 'i');
      if (!/^[a-z]$/.test(ch)) return;

      bufferRef.current = (bufferRef.current + ch).slice(-12);

      schedule('reset', () => {
        bufferRef.current = '';
      }, 2800);

      const buf = bufferRef.current;

      if (buf.endsWith('billy')) {
        bufferRef.current = '';
        setBillyVisible(true);
        schedule('billy', () => setBillyVisible(false), 1350);
      } else if (buf.endsWith('blood')) {
        bufferRef.current = '';
        setBloodKey((k) => k + 1);
        setBloodVisible(true);
      } else if (buf.endsWith('gameover')) {
        bufferRef.current = '';
        triggerGameOver();
      } else if (buf.endsWith('spiral')) {
        bufferRef.current = '';
        setSpiralKey((k) => k + 1);
        setSpiralVisible(true);
        schedule('spiral', () => setSpiralVisible(false), 2350);
      } else if (buf.endsWith('jigsaw')) {
        bufferRef.current = '';
        setCrtVisible(true);
        schedule('crt', () => setCrtVisible(false), 3200);
      } else if (buf.endsWith('liveordie')) {
        bufferRef.current = '';
        setChoiceVisible(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      Object.values(timersRef.current).forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <>
      {/* 1. BILLY */}
      {billyVisible &&
        createPortal(
          <div
            aria-live="assertive"
            className="fixed inset-0 z-[1000] flex items-center justify-center overflow-hidden bg-black pointer-events-none"
          >
            <img
              src={BILLY_STILL_URL}
              alt="Billy the puppet"
              className="sawx-pig-lunge h-full w-full object-cover select-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at center, transparent 28%, rgba(90, 6, 6, 0.5) 75%, rgba(0, 0, 0, 0.94) 100%)',
              }}
            />
            <div className="absolute inset-x-0 bottom-[13%] flex justify-center px-4 text-center">
              <span className="font-cinzel text-3xl font-black tracking-[0.2em] text-[#FAF6E8] uppercase drop-shadow-[0_0_26px_rgba(220,24,24,0.95)] sm:text-6xl">
                I want to play a game.
              </span>
            </div>
          </div>,
          document.body
        )}

      {/* 2. BLOOD */}
      {bloodVisible &&
        createPortal(
          <BloodCanvasOverlay key={bloodKey} onDone={() => setBloodVisible(false)} />,
          document.body
        )}

      {/* 3. GAMEOVER */}
      {gameOverVisible &&
        createPortal(
          <div
            aria-live="assertive"
            onClick={() => setGameOverVisible(false)}
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-black cursor-pointer"
          >
            <div className="easter-gameover-slam text-center px-6">
              <p className="font-mono-saw text-xs font-bold tracking-[0.35em] text-[#b82026] uppercase mb-3">
                The door slams shut
              </p>
              <span className="font-cinzel text-5xl font-black tracking-[0.22em] text-[#FAF6E8] uppercase drop-shadow-[0_0_32px_rgba(185,24,24,0.8)] sm:text-8xl">
                GAME OVER
              </span>
            </div>
          </div>,
          document.body
        )}

      {/* 4. SPIRAL */}
      {spiralVisible &&
        createPortal(
          <div
            aria-hidden="true"
            key={spiralKey}
            className="fixed inset-0 z-[999] flex items-center justify-center bg-black/75 pointer-events-none"
          >
            <svg viewBox="0 0 320 320" className="h-72 w-72 sm:h-96 sm:w-96 overflow-visible">
              <path
                d="M160 160
                   m0 -4
                   a4 4 0 1 1 -8 0
                   a12 12 0 1 1 24 0
                   a24 24 0 1 1 -48 0
                   a38 38 0 1 1 76 0
                   a54 54 0 1 1 -108 0
                   a72 72 0 1 1 144 0
                   a92 92 0 1 1 -184 0
                   a114 114 0 1 1 228 0"
                fill="none"
                stroke="#c91822"
                strokeWidth="7"
                strokeLinecap="round"
                className="easter-spiral-path drop-shadow-[0_0_18px_rgba(220,24,32,0.85)]"
              />
            </svg>
          </div>,
          document.body
        )}

      {/* 5. JIGSAW — 3s Green CRT Surveillance Camera Mode */}
      {crtVisible &&
        createPortal(
          <div
            aria-live="polite"
            className="fixed inset-0 z-[998] pointer-events-none"
            style={{
              backgroundColor: 'rgba(12, 48, 18, 0.24)',
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.34) 0px, rgba(0, 0, 0, 0.34) 1px, transparent 1px, transparent 3px)',
              boxShadow: 'inset 0 0 120px rgba(0, 12, 2, 0.85)',
            }}
          >
            <div className="flex items-center justify-between p-5 font-mono-saw text-xs font-bold tracking-[0.2em] text-[#8dff9a] drop-shadow-[0_0_8px_rgba(80,255,100,0.75)] sm:p-8 sm:text-sm">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#e02424] animate-pulse" />
                REC &middot; CAM 01 // BATHROOM
              </span>
              <span>ARCHIVE FEED</span>
            </div>
          </div>,
          document.body
        )}

      {/* 6. LIVEORDIE — Make Your Choice Modal */}
      {choiceVisible &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="live-or-die-title"
            onClick={() => setChoiceVisible(false)}
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/82 p-4 backdrop-blur-xs"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-sm border border-[#782E28] bg-[#0b0e0b] p-7 text-center text-[#FAF6E8] shadow-[0_0_50px_rgba(120,42,37,0.45)] space-y-5"
            >
              <p className="font-mono-saw text-[11px] font-bold tracking-[0.26em] text-[#e9c389] uppercase">
                Live or Die
              </p>
              <h2
                id="live-or-die-title"
                className="font-cinzel text-2xl font-black tracking-[0.14em] uppercase sm:text-3xl"
              >
                Make Your Choice
              </h2>
              <div className="flex items-center justify-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setChoiceVisible(false)}
                  className="cursor-pointer rounded-xs border border-[#3a4a3a] bg-[#142014] px-6 py-2.5 font-cinzel text-sm font-bold tracking-[0.18em] text-[#FAF6E8] uppercase transition-colors hover:border-[#8dff9a] hover:bg-[#1d301d]"
                >
                  Live
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChoiceVisible(false);
                    triggerGameOver();
                  }}
                  className="cursor-pointer rounded-xs border border-[#a8362e] bg-[#782E28] px-6 py-2.5 font-cinzel text-sm font-bold tracking-[0.18em] text-[#FAF6E8] uppercase transition-colors hover:bg-[#9c231c]"
                >
                  Die
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
