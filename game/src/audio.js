// Tiny WebAudio synth: no audio files, no network. All sounds are short
// oscillator envelopes. Audio starts only after a user gesture (the browser
// requires it); a muted flag keeps the title screen silent.
export function createAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    scanTick() { tone(880, 0.07, 'sine', 0.05); },
    scanDone() { tone(523, 0.12, 'sine', 0.12); setTimeout(() => tone(784, 0.22, 'sine', 0.12), 90); },
    thrust() { tone(90, 0.12, 'sawtooth', 0.03, 70); },
    bump() { tone(140, 0.15, 'square', 0.08, 60); },
    flareWarn() { tone(440, 0.18, 'triangle', 0.1, 660); setTimeout(() => tone(440, 0.18, 'triangle', 0.1, 660), 200); },
    coin() { tone(1318, 0.1, 'sine', 0.09); setTimeout(() => tone(1760, 0.16, 'sine', 0.09), 80); },
    victory() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sine', 0.12), i * 130)); },
    defeat() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.1), i * 160)); },
  };
}
