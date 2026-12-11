import { useCallback, useEffect, useRef, useState } from 'react';

const MUTE_KEY = 'wordduel_muted';

export function useSound() {
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(MUTE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, []);

  const getContext = useCallback((): AudioContext | null => {
    if (muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume();
    }
    return ctxRef.current;
  }, [muted]);

  const playTone = useCallback(
    (freq: number, duration: number, type: OscillatorType = 'sine', delay = 0, gainPeak = 0.08) => {
      const ctx = getContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },
    [getContext],
  );

  const playAccepted = useCallback(() => {
    playTone(523.25, 0.1, 'sine', 0, 0.08);
    playTone(659.25, 0.14, 'sine', 0.07, 0.09);
  }, [playTone]);

  const playPenalty = useCallback(() => {
    playTone(220, 0.12, 'triangle', 0, 0.09);
    playTone(164.81, 0.18, 'triangle', 0.09, 0.09);
  }, [playTone]);

  const playTick = useCallback(() => {
    playTone(880, 0.045, 'sine', 0, 0.04);
  }, [playTone]);

  const playGameOver = useCallback(
    (won: boolean) => {
      if (won) {
        playTone(523.25, 0.11, 'sine', 0, 0.08);
        playTone(659.25, 0.11, 'sine', 0.09, 0.08);
        playTone(783.99, 0.22, 'sine', 0.18, 0.1);
      } else {
        playTone(329.63, 0.14, 'triangle', 0, 0.08);
        playTone(261.63, 0.22, 'triangle', 0.12, 0.08);
      }
    },
    [playTone],
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(MUTE_KEY, String(next));
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  }, []);

  return { muted, toggleMute, playAccepted, playPenalty, playTick, playGameOver };
}
