const MUTE_KEY = 'bq_sfx_muted';

export function isSfxMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSfxMuted(muted) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {}
}

function getCtx() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  return Ctx ? new Ctx() : null;
}

export function playSequence(notes = [], type = 'triangle', volume = 0.08) {
  if (isSfxMuted()) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;

    let time = ctx.currentTime;
    notes.forEach(({ freq, dur = 0.12, gap = 0.02 }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + dur);
      time += dur + gap;
    });
  } catch {}
}

export function playArrival() {
  playSequence(
    [
      { freq: 523.25, dur: 0.1 },
      { freq: 659.25, dur: 0.14 }
    ],
    'sine',
    0.09
  );
}

export function playWin() {
  playSequence(
    [
      { freq: 523.25, dur: 0.09 },
      { freq: 659.25, dur: 0.09 },
      { freq: 783.99, dur: 0.09 },
      { freq: 1046.5, dur: 0.2 }
    ],
    'triangle',
    0.1
  );
}

export function playWrong() {
  playSequence(
    [
      { freq: 220, dur: 0.14 },
      { freq: 185, dur: 0.2 }
    ],
    'sawtooth',
    0.05
  );
}