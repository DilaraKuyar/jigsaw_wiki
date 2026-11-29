import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'jigsaw-soundtrack-muted';
const SOUNDTRACK_SRC = '/media/audio/soundtrack.mp3';
const DEFAULT_VOLUME = 0.24;
const DUCKED_VOLUME = 0.04;

const SoundtrackContext = createContext({
  isMuted: false,
  isPlaying: false,
  toggleMute: () => {},
  startSoundtrack: () => {},
});

export function SoundtrackProvider({ active, children }) {
  const audioRef = useRef(null);
  const activeMediaRef = useRef(new Set());
  const fadeFrameRef = useRef(null);

  const [isMuted, setIsMuted] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isPlaying, setIsPlaying] = useState(false);

  const smoothSetVolume = useCallback((targetVolume, durationMs = 260) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeFrameRef.current) {
      window.cancelAnimationFrame(fadeFrameRef.current);
      fadeFrameRef.current = null;
    }
    const startVolume = audio.volume;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      audio.volume = Math.max(0, Math.min(1, startVolume + (targetVolume - startVolume) * progress));
      if (progress < 1) {
        fadeFrameRef.current = window.requestAnimationFrame(step);
      } else {
        fadeFrameRef.current = null;
      }
    };

    fadeFrameRef.current = window.requestAnimationFrame(step);
  }, []);

  const attemptPlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return Promise.resolve(false);
    const targetVol = activeMediaRef.current.size > 0 ? DUCKED_VOLUME : DEFAULT_VOLUME;
    audio.volume = targetVol;
    audio.muted = false;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      return playPromise
        .then(() => true)
        .catch(() => false);
    }
    return Promise.resolve(!audio.paused);
  }, []);

  const startSoundtrack = useCallback(() => {
    if (isMuted) return;
    attemptPlay();
  }, [attemptPlay, isMuted]);

  // Global audio ducking: whenever any tape (<audio>) or unmuted <video> plays anywhere in the app,
  // boost that tape to full volume (1.0) and smoothly duck the background soundtrack so speech is crystal clear.
  useEffect(() => {
    const isExternalAudibleMedia = (el) => {
      if (!el || el === audioRef.current) return false;
      if (el.tagName !== 'AUDIO' && el.tagName !== 'VIDEO') return false;
      // Ignore ambient background light-flickering loop on Saw I hero
      const src = el.currentSrc || el.getAttribute('src') || '';
      if (src.includes('light-flickering')) return false;
      return true;
    };

    const handleMediaPlay = (event) => {
      const el = event.target;
      if (!isExternalAudibleMedia(el)) return;
      if (el.muted) return;

      // Maximize tape/video clarity
      if (el.volume < 1) {
        try {
          el.volume = 1.0;
        } catch {
          // Ignore read-only volume on iOS Safari
        }
      }

      activeMediaRef.current.add(el);
      smoothSetVolume(DUCKED_VOLUME, 220);
    };

    const handleMediaStop = (event) => {
      const el = event.target;
      if (!activeMediaRef.current.has(el)) return;
      activeMediaRef.current.delete(el);
      // Clean up any detached elements
      for (const item of activeMediaRef.current) {
        if (!item.isConnected || item.paused || item.ended) {
          activeMediaRef.current.delete(item);
        }
      }
      if (activeMediaRef.current.size === 0) {
        smoothSetVolume(DEFAULT_VOLUME, 450);
      }
    };

    document.addEventListener('play', handleMediaPlay, true);
    document.addEventListener('pause', handleMediaStop, true);
    document.addEventListener('ended', handleMediaStop, true);

    return () => {
      document.removeEventListener('play', handleMediaPlay, true);
      document.removeEventListener('pause', handleMediaStop, true);
      document.removeEventListener('ended', handleMediaStop, true);
      if (fadeFrameRef.current) {
        window.cancelAnimationFrame(fadeFrameRef.current);
      }
    };
  }, [smoothSetVolume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!active || isMuted) {
      audio.pause();
      return;
    }

    let cancelled = false;
    let gestureAttached = false;

    const removeGestureListeners = () => {
      if (!gestureAttached) return;
      gestureAttached = false;
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };

    const handleFirstGesture = () => {
      removeGestureListeners();
      if (!cancelled) {
        attemptPlay();
      }
    };

    attemptPlay().then((started) => {
      if (!started && !cancelled) {
        gestureAttached = true;
        window.addEventListener('pointerdown', handleFirstGesture, { once: true });
        window.addEventListener('keydown', handleFirstGesture, { once: true });
      }
    });

    return () => {
      cancelled = true;
      removeGestureListeners();
    };
  }, [active, isMuted, attemptPlay]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    const shouldUnmute = isMuted || !isPlaying;

    if (shouldUnmute) {
      setIsMuted(false);
      try {
        localStorage.setItem(STORAGE_KEY, 'false');
      } catch {
        // Ignore storage errors in restricted environments.
      }
      if (active) {
        attemptPlay();
      }
    } else {
      setIsMuted(true);
      try {
        localStorage.setItem(STORAGE_KEY, 'true');
      } catch {
        // Ignore storage errors in restricted environments.
      }
      if (audio) {
        audio.pause();
      }
    }
  }, [active, attemptPlay, isMuted, isPlaying]);

  return (
    <SoundtrackContext.Provider
      value={{
        isMuted,
        isPlaying,
        toggleMute,
        startSoundtrack,
      }}
    >
      <audio
        ref={audioRef}
        src={SOUNDTRACK_SRC}
        loop
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      {children}
    </SoundtrackContext.Provider>
  );
}

export function useSoundtrack() {
  return useContext(SoundtrackContext);
}
