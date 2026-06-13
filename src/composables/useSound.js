let ctx = null;

function getCtx() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (ctx.state === 'suspended') {
    ctx.resume();
  }
  return ctx;
}

function play(freq, duration, type = 'sine', volume = 0.3) {
  const c = getCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime);
  gain.gain.setValueAtTime(volume, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(c.currentTime);
  osc.stop(c.currentTime + duration);
}

function playMulti(notes, type = 'sine', volume = 0.2) {
  notes.forEach(([freq, delay, dur]) => {
    setTimeout(() => play(freq, dur, type, volume), delay * 1000);
  });
}

export function useSound() {
  function select() {
    play(600, 0.08, 'sine', 0.15);
  }

  function move() {
    play(300, 0.12, 'triangle', 0.2);
  }

  function capture() {
    const c = getCtx();
    const now = c.currentTime;
    // Low thump
    const osc1 = c.createOscillator();
    const gain1 = c.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(200, now);
    osc1.frequency.exponentialRampToValueAtTime(80, now + 0.15);
    gain1.gain.setValueAtTime(0.4, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc1.connect(gain1);
    gain1.connect(c.destination);
    osc1.start(now);
    osc1.stop(now + 0.2);
    // Sparkle
    setTimeout(() => play(800, 0.1, 'sine', 0.12), 50);
    setTimeout(() => play(1200, 0.08, 'sine', 0.08), 100);
  }

  function king() {
    const c = getCtx();
    const now = c.currentTime;
    // Bright ascending chime
    [523, 659, 784, 1047].forEach((f, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.08);
      gain.gain.setValueAtTime(0.2, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.3);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.3);
    });
  }

  function invalid() {
    play(150, 0.2, 'square', 0.1);
  }

  function win() {
    const c = getCtx();
    const now = c.currentTime;
    // Fanfare
    const melody = [
      [523, 0, 0.15],
      [659, 0.15, 0.15],
      [784, 0.3, 0.15],
      [1047, 0.45, 0.3],
      [784, 0.8, 0.15],
      [1047, 1.0, 0.5]
    ];
    melody.forEach(([f, t, d]) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + t);
      gain.gain.setValueAtTime(0.25, now + t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + t);
      osc.stop(now + t + d);
    });
    // Chord pad
    [262, 330, 392, 523].forEach(f => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + 0.1);
      gain.gain.setValueAtTime(0.06, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + 0.1);
      osc.stop(now + 1.5);
    });
  }

  function chain() {
    play(660, 0.1, 'sine', 0.15);
    setTimeout(() => play(880, 0.1, 'sine', 0.15), 80);
    setTimeout(() => play(1100, 0.12, 'sine', 0.15), 160);
  }

  function click() {
    play(440, 0.05, 'sine', 0.1);
  }

  function turn() {
    play(400, 0.1, 'triangle', 0.08);
    setTimeout(() => play(500, 0.1, 'triangle', 0.08), 80);
  }

  return { select, move, capture, king, invalid, win, chain, click, turn };
}
