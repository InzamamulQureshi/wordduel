import { useCallback, useEffect, useRef, useState } from 'react';

const MUTE_KEY = 'wordduel_muted';

/** Retro 8-bit chiptune arcade synthesizer using Web Audio API. */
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
    (
      freq: number,
      duration: number,
      type: OscillatorType = 'square',
      delay = 0,
      gainPeak = 0.04,
    ) => {
      const ctx = getContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },
    [getContext],
  );

  // Classic coin-pickup arpeggio on accepted word
  const playAccepted = useCallback(() => {
    playTone(587.33, 0.06, 'square', 0, 0.032);
    playTone(880, 0.11, 'square', 0.055, 0.035);
  }, [playTone]);

  // Descending retro buzzer on penalty / mistake
  const playPenalty = useCallback(() => {
    playTone(220, 0.1, 'sawtooth', 0, 0.045);
    playTone(155.56, 0.18, 'sawtooth', 0.09, 0.045);
  }, [playTone]);

  // Crisp arcade blip for low-time countdown
  const playTick = useCallback(() => {
    playTone(987.77, 0.035, 'square', 0, 0.025);
  }, [playTone]);

  // Chiptune victory fanfare vs power-down loss jingle
  const playGameOver = useCallback(
    (won: boolean) => {
      if (won) {
        playTone(523.25, 0.09, 'square', 0, 0.035);
        playTone(659.25, 0.09, 'square', 0.085, 0.035);
        playTone(783.99, 0.09, 'square', 0.17, 0.035);
        playTone(1046.5, 0.24, 'square', 0.255, 0.04);
      } else {
        playTone(392.0, 0.12, 'triangle', 0, 0.06);
        playTone(329.63, 0.12, 'triangle', 0.11, 0.06);
        playTone(246.94, 0.24, 'triangle', 0.22, 0.06);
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
