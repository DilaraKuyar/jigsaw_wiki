import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'jigsaw-soundtrack-muted';
const SOUNDTRACK_SRC = '/media/audio/soundtrack.mp3';
const DEFAULT_VOLUME = 0.28;

const SoundtrackContext = createContext({
  isMuted: false,
  isPlaying: false,
  toggleMute: () => {},
  startSoundtrack: () => {},
});

export function SoundtrackProvider({ active, children }) {
  const audioRef = useRef(null);
  const [isMuted, setIsMuted] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isPlaying, setIsPlaying] = useState(false);

  const attemptPlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return Promise.resolve(false);
    audio.volume = DEFAULT_VOLUME;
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
