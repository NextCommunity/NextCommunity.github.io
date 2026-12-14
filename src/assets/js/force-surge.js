"use strict";

/* Force Surge SOUND - NextCommunity
 * Sirf cinematic sound. Koi visual nahi (visual rank-surge.js karta hai).
 *
 * API:
 *   ForceSurgeFX.sound(times)  -> times = ms offsets (har tick ka)
 *   ForceSurgeFX.testSound()
 */
(() => {
  const MASTER_VOLUME = 0.9; // Sound zyada loud ya kam lage toh yahan change karo
  const DEFAULT_COUNT = 9;
  const START_MS = 200;
  const STEP_MS = 450;
  const NOTES = [
    293.66, 349.23, 392, 440, 493.88, 523.25, 587.33, 659.25, 783.99,
  ];
  const BRAAM_FREQUENCIES = [36.71, 73.42, 73.9, 110];
  const HIGH_PARTIALS = [311.13, 466.16, 622.25, 932.33, 1244.51];
  const CHORD_FREQUENCIES = [146.83, 174.61, 220, 293.66];
  const SHIMMER_FREQUENCIES = [1174.66, 1396.91, 1760];

  let sharedCtx = null;
  let cachedBuffers = null;

  function makeTimes(count = DEFAULT_COUNT) {
    return Array.from(
      { length: count },
      (_, index) => START_MS + index * STEP_MS,
    );
  }

  const logAudioError = (error) => {
    console.warn("[ForceSurge] Audio resume failed:", error);
  };

  /* ---------------- Shared AudioContext ---------------- */

  function getAudioContext() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;

    if (!sharedCtx || sharedCtx.state === "closed") {
      sharedCtx = new AudioCtor();
    }
    return sharedCtx;
  }

  function resumeIfSuspended(ctx) {
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(logAudioError);
    }
  }

  function unlockAudio() {
    resumeIfSuspended(getAudioContext());
  }

  document.addEventListener("pointerdown", unlockAudio, { passive: true });
  document.addEventListener("keydown", unlockAudio);

  /* ---------------- Cached buffers (click par stall nahi hoga) ---------------- */

  function createImpulse(ctx) {
    const length = Math.floor(ctx.sampleRate * 2.8);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      for (let index = 0; index < length; index++) {
        data[index] = (Math.random() * 2 - 1) * (1 - index / length) ** 2.4;
      }
    }
    return impulse;
  }

  function createNoise(ctx) {
    const length = Math.floor(ctx.sampleRate * 4);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let index = 0; index < length; index++) {
      data[index] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function getBuffers(ctx) {
    if (cachedBuffers?.ctx !== ctx) {
      cachedBuffers = {
        ctx,
        impulse: createImpulse(ctx),
        noise: createNoise(ctx),
      };
    }
    return cachedBuffers;
  }

  /* ---------------- Low-level voices ---------------- */

  function applyEnvelope(param, startAt, attack, peak, duration) {
    const attackTime = Math.min(attack, duration * 0.9);
    param.setValueAtTime(0.0001, startAt);
    param.exponentialRampToValueAtTime(
      Math.max(peak, 0.0002),
      startAt + attackTime,
    );
    param.exponentialRampToValueAtTime(0.0001, startAt + duration);
  }

  function createLowpassFilter(ctx, options) {
    const { lowpass, lowpassEnd, at, duration } = options;
    const filter = ctx.createBiquadFilter();

    filter.type = "lowpass";
    filter.Q.value = 0.7;
    filter.frequency.setValueAtTime(lowpass, at);

    if (lowpassEnd) {
      filter.frequency.exponentialRampToValueAtTime(lowpassEnd, at + duration);
    }
    return filter;
  }

  function routeThroughFilter(ctx, source, target, options) {
    if (!options.lowpass) {
      source.connect(target);
      return;
    }

    const filter = createLowpassFilter(ctx, options);
    source.connect(filter);
    filter.connect(target);
  }

  function scheduleTone(ctx, bus, options) {
    const {
      frequency,
      endFrequency,
      at,
      duration,
      type = "sine",
      volume,
      attack = 0.01,
      detune = 0,
    } = options;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.detune.value = detune;
    osc.frequency.setValueAtTime(frequency, at);

    if (endFrequency) {
      osc.frequency.exponentialRampToValueAtTime(endFrequency, at + duration);
    }

    applyEnvelope(gain.gain, at, attack, volume, duration);
    routeThroughFilter(ctx, osc, gain, options);

    gain.connect(bus);
    osc.start(at);
    osc.stop(at + duration + 0.05);
  }

  function scheduleNoise(ctx, bus, noiseBuffer, options) {
    const {
      at,
      duration,
      from,
      to,
      volume,
      filterType = "bandpass",
      q = 0.9,
      attack = 0.01,
      startOffset = Math.random() * 0.5,
    } = options;

    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    source.buffer = noiseBuffer;
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + duration);

    applyEnvelope(gain.gain, at, attack, volume, duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    source.start(at, startOffset);
    source.stop(at + duration + 0.05);
  }

  function scheduleZap(ctx, bus, at, volume, duration = 0.2) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const steps = 12;

    osc.type = "sawtooth";
    for (let step = 0; step < steps; step++) {
      osc.frequency.setValueAtTime(
        160 + Math.random() * 3400,
        at + (duration / steps) * step,
      );
    }

    filter.type = "highpass";
    filter.frequency.value = 900;

    applyEnvelope(gain.gain, at, 0.003, volume, duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    osc.start(at);
    osc.stop(at + duration + 0.05);
  }

  function scheduleBell(ctx, bus, at, frequency, volume, duration = 1.1) {
    const carrier = ctx.createOscillator();
    const modulator = ctx.createOscillator();
    const modulationGain = ctx.createGain();
    const gain = ctx.createGain();

    carrier.type = "sine";
    modulator.type = "sine";
    carrier.frequency.setValueAtTime(frequency, at);
    modulator.frequency.setValueAtTime(frequency * 2.4, at);

    modulationGain.gain.setValueAtTime(frequency * 0.7, at);
    modulationGain.gain.exponentialRampToValueAtTime(
      0.0001,
      at + duration * 0.75,
    );

    modulator.connect(modulationGain);
    modulationGain.connect(carrier.frequency);

    applyEnvelope(gain.gain, at, 0.004, volume, duration);

    carrier.connect(gain);
    gain.connect(bus);

    carrier.start(at);
    modulator.start(at);
    carrier.stop(at + duration + 0.05);
    modulator.stop(at + duration + 0.05);
  }

  /* ---------------- Synth helpers (ek hi ctx + bus par) ---------------- */

  function createSynth(ctx, bus, noiseBuffer) {
    const tone = (options) => scheduleTone(ctx, bus, options);
    const noise = (options) => scheduleNoise(ctx, bus, noiseBuffer, options);
    const zap = (at, volume, duration) =>
      scheduleZap(ctx, bus, at, volume, duration);
    const bell = (at, frequency, volume, duration) =>
      scheduleBell(ctx, bus, at, frequency, volume, duration);

    const impact = (at, power) => {
      tone({
        frequency: 105,
        endFrequency: 26,
        at,
        duration: 1.5,
        volume: 0.75 * power,
        attack: 0.004,
      });
      tone({
        frequency: 52,
        endFrequency: 23,
        at,
        duration: 1.8,
        volume: 0.45 * power,
        attack: 0.008,
      });
      noise({
        at,
        duration: 0.75,
        from: 1900,
        to: 55,
        volume: 0.2 * power,
        filterType: "lowpass",
        attack: 0.003,
      });
      noise({
        at,
        duration: 0.12,
        from: 6000,
        to: 1200,
        volume: 0.06 * power,
        filterType: "highpass",
        attack: 0.002,
      });
    };

    const braam = (at, duration, volume) => {
      BRAAM_FREQUENCIES.forEach((frequency, index) => {
        tone({
          frequency,
          at,
          duration,
          type: "sawtooth",
          volume: volume * (index === 0 ? 1 : 0.6),
          attack: 0.04,
          detune: index % 2 === 0 ? -9 : 9,
          lowpass: 1500,
          lowpassEnd: 110,
        });
      });
    };

    return { tone, noise, zap, bell, impact, braam };
  }

  /* ---------------- Output chain (limiter + master + reverb) ---------------- */

  function createOutputChain(ctx, start, end) {
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.knee.value = 10;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.2;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, start);
    master.gain.exponentialRampToValueAtTime(MASTER_VOLUME, start + 0.03);
    master.gain.setValueAtTime(MASTER_VOLUME, end - 0.7);
    master.gain.exponentialRampToValueAtTime(0.0001, end);

    limiter.connect(master);
    master.connect(ctx.destination);
    return limiter;
  }

  function connectReverb(ctx, bus, impulse, output) {
    const reverb = ctx.createConvolver();
    reverb.buffer = impulse;

    const send = ctx.createGain();
    send.gain.value = 0.5;

    const returnGain = ctx.createGain();
    returnGain.gain.value = 0.32;

    bus.connect(send);
    send.connect(reverb);
    reverb.connect(returnGain);
    returnGain.connect(output);
  }

  /* ---------------- Sound sections ---------------- */

  function scheduleOpening(synth, start) {
    synth.impact(start, 0.8);
    synth.braam(start + 0.02, 1.5, 0.045);
    synth.zap(start + 0.02, 0.07, 0.22);

    synth.tone({
      frequency: 41.2,
      at: start + 0.1,
      duration: 4.5,
      type: "sine",
      volume: 0.07,
      attack: 0.5,
    });
    synth.tone({
      frequency: 61.7,
      at: start + 0.1,
      duration: 4.4,
      type: "triangle",
      volume: 0.02,
      attack: 0.7,
      lowpass: 500,
    });
  }

  function scheduleRiser(synth, riserAt, riserDur) {
    const attack = riserDur * 0.9;

    synth.noise({
      at: riserAt,
      duration: riserDur,
      from: 160,
      to: 7000,
      volume: 0.1,
      q: 1.1,
      attack,
    });
    synth.tone({
      frequency: 55,
      endFrequency: 330,
      at: riserAt,
      duration: riserDur,
      type: "sawtooth",
      volume: 0.05,
      attack,
      lowpass: 300,
      lowpassEnd: 5200,
    });
    synth.tone({
      frequency: 220,
      endFrequency: 880,
      at: riserAt,
      duration: riserDur,
      type: "sine",
      volume: 0.02,
      attack: riserDur * 0.88,
    });
  }

  function scheduleCrackles(synth, from, duration) {
    for (let index = 0; index < 18; index++) {
      const crackleDuration = 0.025 + Math.random() * 0.05;
      const frequency = 2500 + Math.random() * 5000;

      synth.noise({
        at: from + Math.random() * duration,
        duration: crackleDuration,
        from: frequency,
        to: frequency,
        volume: 0.02 + Math.random() * 0.035,
        filterType: "highpass",
        attack: 0.002,
        startOffset: Math.random() * 3,
      });
    }
  }

  function scheduleCards(synth, start, times) {
    times.forEach((time, index) => {
      const at = start + time / 1000;
      const note = NOTES[index % NOTES.length];

      synth.noise({
        at: at - 0.1,
        duration: 0.4,
        from: 300,
        to: 5000,
        volume: 0.07,
        q: 1.2,
        attack: 0.22,
      });
      synth.tone({
        frequency: 90 + (index % 5) * 6,
        endFrequency: 42,
        at,
        duration: 0.28,
        volume: 0.2,
        attack: 0.004,
      });
      synth.bell(at + 0.07, note, 0.1, 1);
      synth.tone({
        frequency: note * 2,
        at: at + 0.07,
        duration: 0.45,
        type: "triangle",
        volume: 0.025,
      });
      synth.zap(at + 0.01, 0.022, 0.14);
    });
  }

  function scheduleFinalHit(synth, hitAt) {
    synth.impact(hitAt, 1);
    synth.braam(hitAt, 2.2, 0.055);
    synth.zap(hitAt, 0.05, 0.3);

    HIGH_PARTIALS.forEach((frequency, index) => {
      synth.tone({
        frequency,
        at: hitAt,
        duration: 0.9 - index * 0.1,
        type: "sine",
        volume: 0.028 - index * 0.003,
        attack: 0.003,
      });
    });

    CHORD_FREQUENCIES.forEach((frequency) => {
      [-8, 8].forEach((detune) => {
        synth.tone({
          frequency,
          at: hitAt,
          duration: 2.1,
          type: "sawtooth",
          volume: 0.014,
          attack: 0.05,
          detune,
          lowpass: 2400,
          lowpassEnd: 220,
        });
      });
    });

    SHIMMER_FREQUENCIES.forEach((frequency, index) => {
      synth.bell(hitAt + 0.06 + index * 0.08, frequency, 0.018, 1.4);
    });

    synth.noise({
      at: hitAt,
      duration: 1.8,
      from: 2600,
      to: 180,
      volume: 0.045,
      filterType: "lowpass",
      attack: 0.01,
    });
  }

  function schedulePowerDown(synth, at) {
    synth.tone({
      frequency: 190,
      endFrequency: 28,
      at,
      duration: 0.7,
      type: "sawtooth",
      volume: 0.07,
      attack: 0.01,
      lowpass: 1600,
      lowpassEnd: 70,
    });
    synth.tone({
      frequency: 60,
      endFrequency: 30,
      at,
      duration: 0.4,
      volume: 0.18,
      attack: 0.005,
    });
    synth.noise({
      at,
      duration: 0.65,
      from: 3600,
      to: 90,
      volume: 0.06,
      filterType: "lowpass",
      attack: 0.02,
    });
  }

  /* ---------------- Main ---------------- */

  function playSound(times) {
    const ctx = getAudioContext();
    if (!ctx) return;
    resumeIfSuspended(ctx);

    const { impulse, noise: noiseBuffer } = getBuffers(ctx);

    const start = ctx.currentTime + 0.05;
    const hitAt = start + times[times.length - 1] / 1000;
    const powerDown = hitAt + 0.6;
    const end = Math.max(start + 5.15, powerDown + 1.0);

    const output = createOutputChain(ctx, start, end);
    const bus = ctx.createGain();
    bus.connect(output);
    connectReverb(ctx, bus, impulse, output);

    const synth = createSynth(ctx, bus, noiseBuffer);
    const riserAt = start + 0.1;
    const riserDur = hitAt - riserAt;

    scheduleOpening(synth, start);
    scheduleRiser(synth, riserAt, riserDur);
    scheduleCrackles(synth, riserAt, riserDur);
    scheduleCards(synth, start, times);
    scheduleFinalHit(synth, hitAt);
    schedulePowerDown(synth, powerDown);
  }

  window.ForceSurgeFX = {
    sound(times) {
      unlockAudio();
      playSound(times?.length ? times : makeTimes());
    },

    testSound() {
      unlockAudio();
      playSound(makeTimes());
    },
  };
})();
