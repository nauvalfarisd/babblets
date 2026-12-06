// Efek suara (WebAudio) dan pelafalan (Web Speech API)
const Sfx = (() => {
  let ctx = null;
  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', vol = 0.15, delay = 0, slideTo = null) {
    const c = ac();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }
  const on = () => Store.data.sound !== false;
  return {
    unlock() { ac(); },
    click() { if (on()) tone(520, 0.06, 'triangle', 0.08); },
    correct() { if (!on()) return; tone(660, 0.1, 'triangle', 0.15); tone(990, 0.16, 'triangle', 0.15, 0.09); },
    wrong() { if (!on()) return; tone(220, 0.25, 'sawtooth', 0.08, 0, 120); },
    coin() { if (!on()) return; tone(988, 0.08, 'square', 0.06); tone(1318, 0.18, 'square', 0.06, 0.07); },
    win() { if (!on()) return; [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.14, i * 0.1)); },
    lose() { if (!on()) return; [392, 330, 262].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.14)); },
    pull() { if (!on()) return; for (let i = 0; i < 6; i++) tone(400 + i * 90, 0.07, 'square', 0.05, i * 0.05); },
    reveal(rarity) {
      if (!on()) return;
      if (rarity === 'common') { tone(784, 0.15, 'triangle', 0.12); return; }
      const seq = rarity === 'legendary' ? [784, 988, 1175, 1568, 1976] : [784, 988, 1318];
      seq.forEach((f, i) => tone(f, 0.2, 'triangle', 0.13, i * 0.08));
    }
  };
})();

const Speech = (() => {
  const ok = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  let voices = [];
  function load() { if (ok) voices = speechSynthesis.getVoices(); }
  if (ok) { load(); speechSynthesis.onvoiceschanged = load; }
  function voiceFor(lang) {
    const l = lang.toLowerCase();
    return voices.find(v => v.lang.replace('_', '-').toLowerCase() === l)
      || voices.find(v => v.lang.toLowerCase().startsWith(l.slice(0, 2)));
  }
  return {
    available: ok,
    speak(text, lang) {
      if (!ok || !text) return false;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      const v = voiceFor(lang);
      if (v) u.voice = v;
      u.rate = 0.9;
      speechSynthesis.speak(u);
      return true;
    }
  };
})();
