// Soft room tone, built on first use (needs a click to start audio anyway).
let audio = null;
export function toggleSound() {
  if (!audio) {
    const ctx = new AudioContext(), out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3; }
    const n = ctx.createBufferSource(); n.buffer = buf; n.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; n.connect(f).connect(out); n.start();
    for (const fr of [110, 164.8, 220]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = fr; og.gain.value = .015; o.connect(og).connect(out); o.start(); }
    audio = { ctx, out, on: false };
  }
  audio.on = !audio.on;
  if (audio.on) audio.ctx.resume();
  audio.out.gain.setTargetAtTime(audio.on ? .5 : 0, audio.ctx.currentTime, .4);
  if (!audio.on) setTimeout(() => !audio.on && audio.ctx.suspend(), 1500);
  return audio.on;
}
