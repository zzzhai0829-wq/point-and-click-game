// Small synthesised sounds, all WebAudio, no files: a click blip, a pickup
// chime, a lock clunk and a little fanfare for the lit lamp. The context is
// created on the first user gesture, so nothing plays before the player acts.
export function createSound() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, at, dur, type, gain) {
    const c = ensure();
    if (!c || muted) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, c.currentTime + at);
    g.gain.exponentialRampToValueAtTime(gain, c.currentTime + at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + dur);
    osc.connect(g).connect(c.destination);
    osc.start(c.currentTime + at);
    osc.stop(c.currentTime + at + dur + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    click() {
      tone(660, 0, 0.07, 'triangle', 0.08);
    },
    pickup() {
      tone(523, 0, 0.12, 'sine', 0.12);
      tone(784, 0.09, 0.18, 'sine', 0.12);
    },
    clunk() {
      tone(140, 0, 0.16, 'square', 0.1);
      tone(90, 0.08, 0.2, 'square', 0.08);
    },
    fanfare() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.12));
      tone(1319, 0.5, 0.5, 'sine', 0.1);
    },
    meow() {
      tone(880, 0, 0.12, 'sine', 0.06);
      tone(1174, 0.1, 0.16, 'sine', 0.06);
    },
  };
}
