// Every sound is synthesized with WebAudio at play time: no audio files,
// nothing to load. The context starts on the first user gesture (browser
// policy), and M mutes. All calls are safe before the context exists.

export function createSfx() {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.32;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, seconds, type, volume, slideTo) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + seconds);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + seconds + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    shoot() {
      tone(880, 0.07, 'square', 0.05, 420);
    },
    shatter() {
      tone(220, 0.16, 'sawtooth', 0.12, 60);
      tone(1240, 0.08, 'triangle', 0.06, 300);
    },
    core() {
      tone(1320, 0.09, 'sine', 0.09, 1760);
    },
    graze() {
      tone(1980, 0.05, 'sine', 0.04, 2400);
    },
    dash() {
      tone(300, 0.14, 'triangle', 0.08, 900);
    },
    powerup() {
      tone(660, 0.09, 'square', 0.07);
      setTimeout(() => tone(990, 0.12, 'square', 0.07), 70);
    },
    hurt() {
      tone(160, 0.3, 'sawtooth', 0.16, 40);
    },
    aegisBreak() {
      tone(740, 0.18, 'triangle', 0.12, 180);
    },
    waveClear() {
      tone(523, 0.1, 'square', 0.07);
      setTimeout(() => tone(784, 0.14, 'square', 0.07), 90);
    },
    gameOver() {
      tone(392, 0.22, 'triangle', 0.12);
      setTimeout(() => tone(262, 0.34, 'triangle', 0.12, 130), 180);
    },
  };
}
