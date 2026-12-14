/* Force Surge FX - NextCommunity
 * Queue-based notification cards (one at a time, top-center).
 * Animates only transform + opacity. No backdrop-filter, no SVG blur, no mix-blend.
 *
 * API:
 *   ForceSurgeFX.play({ count, onStep(index) -> {name, color, emoji}, onDone() })
 *   ForceSurgeFX.stop()
 *   ForceSurgeFX.testSound()
 */
(function () {
  "use strict";

  /* ---------- Timing (ms). CSS durations se match rakhna ---------- */
  const DEFAULT_COUNT = 9;
  const START_MS = 200; // pehla card (impact ke turant baad)
  const STEP_MS = 450; // card-to-card gap (0.4–0.6s range)
  const OUT_MS = 320; // .fs-card--out duration (CSS)
  const LEAVE_MS = 380; // .fs-root--leave duration (CSS)
  const MASTER_VOLUME = 0.9; // sound loud/soft: yahan change karo

  const FALLBACK_COLORS = [
    "255, 196, 70",
    "70, 213, 255",
    "167, 139, 250",
    "255, 146, 72",
    "74, 211, 255",
  ];

  const BOLTS = [
    "M0 110 L70 92 L48 118 L120 100 L96 132 L170 116",
    "M600 70 L530 92 L552 66 L480 84 L504 56 L430 74",
    "M300 0 L292 46 L316 48 L304 96 L330 98 L318 140",
  ];

  let session = null;
  let sharedCtx = null;
  let cachedBuffers = null;

  const noop = function () {};

  /* ---------------- CSS load ---------------- */

  function injectCss() {
    if (document.querySelector("link[data-force-surge-css]")) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/assets/css/force-surge.css";
    link.setAttribute("data-force-surge-css", "");
    document.head.appendChild(link);
  }

  /* ---------------- Helpers ---------------- */

  // "#ff8800" -> "255, 136, 0" (rgba(var(--c), a) ke liye)
  function toRgbTriplet(color) {
    if (typeof color !== "string") return FALLBACK_COLORS[0];

    let hex = color.trim().replace("#", "");
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map(function (c) {
          return c + c;
        })
        .join("");
    }
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) return FALLBACK_COLORS[0];

    const n = parseInt(hex, 16);
    return ((n >> 16) & 255) + ", " + ((n >> 8) & 255) + ", " + (n & 255);
  }

  function resolveStep(index, data) {
    if (data && data.name) {
      return {
        name: String(data.name),
        rgb: toRgbTriplet(data.color),
        emoji: data.emoji || "⚡",
      };
    }
    return {
      name: "FORCE SURGE " + (index + 1),
      rgb: FALLBACK_COLORS[index % FALLBACK_COLORS.length],
      emoji: "⚡",
    };
  }

  function makeTimes(count) {
    const times = [];
    for (let i = 0; i < count; i++) times.push(START_MS + i * STEP_MS);
    return times;
  }

  /* ---------------- Shared AudioContext + cached buffers ---------------- */

  function getAudioContext() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;

    if (!sharedCtx || sharedCtx.state === "closed") {
      sharedCtx = new Ctx();
    }
    return sharedCtx;
  }

  function unlockAudio() {
    const c = getAudioContext();
    if (c && c.state === "suspended") c.resume().catch(noop);
  }

  document.addEventListener("pointerdown", unlockAudio, { passive: true });
  document.addEventListener("keydown", unlockAudio);

  // Reverb impulse + noise buffer ek hi baar bante hain (click par stall nahi hoga)
  function getBuffers(ctx) {
    if (cachedBuffers && cachedBuffers.ctx === ctx) return cachedBuffers;

    const impLen = Math.floor(ctx.sampleRate * 2.8);
    const impulse = ctx.createBuffer(2, impLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = impulse.getChannelData(ch);
      for (let i = 0; i < impLen; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / impLen, 2.4);
      }
    }

    const noiseLen = Math.floor(ctx.sampleRate * 4);
    const noise = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noise.getChannelData(0);
    for (let n = 0; n < noiseLen; n++) nd[n] = Math.random() * 2 - 1;

    cachedBuffers = { ctx: ctx, impulse: impulse, noise: noise };
    return cachedBuffers;
  }

  /* ---------------- Sound ---------------- */

  // times: har card ka offset (ms). Sound har card ke saath sync rehta hai.
  function playSound(times) {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume().catch(noop);

    const bufs = getBuffers(ctx);
    const noiseBuffer = bufs.noise;

    const start = ctx.currentTime + 0.05;
    const lastCard = times[times.length - 1] / 1000;
    const hitAt = start + lastCard; // final impact = last card
    const powerDown = hitAt + 0.6;
    const end = Math.max(start + 5.15, powerDown + 1.0);

    // Master chain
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

    const bus = ctx.createGain();
    bus.connect(limiter);

    // Reverb send/return
    const reverb = ctx.createConvolver();
    reverb.buffer = bufs.impulse;

    const revSend = ctx.createGain();
    revSend.gain.value = 0.5;
    const revReturn = ctx.createGain();
    revReturn.gain.value = 0.32;

    bus.connect(revSend);
    revSend.connect(reverb);
    reverb.connect(revReturn);
    revReturn.connect(limiter);

    function envelope(param, at, attack, peak, duration) {
      const a = Math.min(attack, duration * 0.9);
      param.setValueAtTime(0.0001, at);
      param.exponentialRampToValueAtTime(Math.max(peak, 0.0002), at + a);
      param.exponentialRampToValueAtTime(0.0001, at + duration);
    }

    function tone(o) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = o.type || "sine";
      osc.detune.value = o.detune || 0;
      osc.frequency.setValueAtTime(o.frequency, o.at);

      if (o.endFrequency) {
        osc.frequency.exponentialRampToValueAtTime(
          o.endFrequency,
          o.at + o.duration,
        );
      }

      envelope(
        gain.gain,
        o.at,
        o.attack != null ? o.attack : 0.01,
        o.volume,
        o.duration,
      );

      if (o.lowpass) {
        const f = ctx.createBiquadFilter();
        f.type = "lowpass";
        f.Q.value = 0.7;
        f.frequency.setValueAtTime(o.lowpass, o.at);
        if (o.lowpassEnd) {
          f.frequency.exponentialRampToValueAtTime(
            o.lowpassEnd,
            o.at + o.duration,
          );
        }
        osc.connect(f);
        f.connect(gain);
      } else {
        osc.connect(gain);
      }

      gain.connect(bus);
      osc.start(o.at);
      osc.stop(o.at + o.duration + 0.05);
    }

    function noise(o) {
      const src = ctx.createBufferSource();
      const f = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      src.buffer = noiseBuffer;
      f.type = o.filterType || "bandpass";
      f.Q.value = o.q || 0.9;
      f.frequency.setValueAtTime(o.from, o.at);
      f.frequency.exponentialRampToValueAtTime(o.to, o.at + o.duration);

      envelope(
        gain.gain,
        o.at,
        o.attack != null ? o.attack : 0.01,
        o.volume,
        o.duration,
      );

      src.connect(f);
      f.connect(gain);
      gain.connect(bus);
      src.start(o.at, Math.random() * 0.5);
      src.stop(o.at + o.duration + 0.05);
    }

    function zap(at, volume, duration = 0.2) {
      const osc = ctx.createOscillator();
      const f = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const steps = 12;

      osc.type = "sawtooth";
      for (let s = 0; s < steps; s++) {
        osc.frequency.setValueAtTime(
          160 + Math.random() * 3400,
          at + (duration / steps) * s,
        );
      }

      f.type = "highpass";
      f.frequency.value = 900;

      envelope(gain.gain, at, 0.003, volume, duration);

      osc.connect(f);
      f.connect(gain);
      gain.connect(bus);
      osc.start(at);
      osc.stop(at + duration + 0.05);
    }

    function bell(at, frequency, volume, duration = 1.1) {
      const carrier = ctx.createOscillator();
      const modulator = ctx.createOscillator();
      const mod = ctx.createGain();
      const gain = ctx.createGain();

      carrier.type = "sine";
      modulator.type = "sine";
      carrier.frequency.setValueAtTime(frequency, at);
      modulator.frequency.setValueAtTime(frequency * 2.4, at);

      mod.gain.setValueAtTime(frequency * 0.7, at);
      mod.gain.exponentialRampToValueAtTime(0.0001, at + duration * 0.75);

      modulator.connect(mod);
      mod.connect(carrier.frequency);

      envelope(gain.gain, at, 0.004, volume, duration);

      carrier.connect(gain);
      gain.connect(bus);
      carrier.start(at);
      modulator.start(at);
      carrier.stop(at + duration + 0.05);
      modulator.stop(at + duration + 0.05);
    }

    function impact(at, power) {
      tone({
        frequency: 105,
        endFrequency: 26,
        at: at,
        duration: 1.5,
        volume: 0.75 * power,
        attack: 0.004,
      });
      tone({
        frequency: 52,
        endFrequency: 23,
        at: at,
        duration: 1.8,
        volume: 0.45 * power,
        attack: 0.008,
      });
      noise({
        at: at,
        duration: 0.75,
        from: 1900,
        to: 55,
        volume: 0.2 * power,
        filterType: "lowpass",
        attack: 0.003,
      });
      noise({
        at: at,
        duration: 0.12,
        from: 6000,
        to: 1200,
        volume: 0.06 * power,
        filterType: "highpass",
        attack: 0.002,
      });
    }

    function braam(at, duration, volume) {
      [36.71, 73.42, 73.9, 110].forEach(function (f, i) {
        tone({
          frequency: f,
          at: at,
          duration: duration,
          type: "sawtooth",
          volume: volume * (i === 0 ? 1 : 0.6),
          attack: 0.04,
          detune: i % 2 === 0 ? -9 : 9,
          lowpass: 1500,
          lowpassEnd: 110,
        });
      });
    }

    /* ---- Opening impact ---- */
    impact(start, 0.8);
    braam(start + 0.02, 1.5, 0.045);
    zap(start + 0.02, 0.07, 0.22);

    tone({
      frequency: 41.2,
      at: start + 0.1,
      duration: 4.5,
      type: "sine",
      volume: 0.07,
      attack: 0.5,
    });
    tone({
      frequency: 61.7,
      at: start + 0.1,
      duration: 4.4,
      type: "triangle",
      volume: 0.02,
      attack: 0.7,
      lowpass: 500,
    });

    /* ---- Riser: last card tak build-up ---- */
    const riserAt = start + 0.1;
    const riserDur = hitAt - riserAt;

    noise({
      at: riserAt,
      duration: riserDur,
      from: 160,
      to: 7000,
      volume: 0.1,
      q: 1.1,
      attack: riserDur * 0.9,
    });
    tone({
      frequency: 55,
      endFrequency: 330,
      at: riserAt,
      duration: riserDur,
      type: "sawtooth",
      volume: 0.05,
      attack: riserDur * 0.9,
      lowpass: 300,
      lowpassEnd: 5200,
    });
    tone({
      frequency: 220,
      endFrequency: 880,
      at: riserAt,
      duration: riserDur,
      type: "sine",
      volume: 0.02,
      attack: riserDur * 0.88,
    });

    /* ---- Electric crackles ---- */
    for (let c = 0; c < 18; c++) {
      const cAt = riserAt + Math.random() * riserDur;
      const cDur = 0.025 + Math.random() * 0.05;

      const src = ctx.createBufferSource();
      const cf = ctx.createBiquadFilter();
      const cg = ctx.createGain();

      src.buffer = noiseBuffer;
      cf.type = "highpass";
      cf.frequency.value = 2500 + Math.random() * 5000;
      envelope(cg.gain, cAt, 0.002, 0.02 + Math.random() * 0.035, cDur);

      src.connect(cf);
      cf.connect(cg);
      cg.connect(bus);
      src.start(cAt, Math.random() * 3);
      src.stop(cAt + cDur + 0.02);
    }

    /* ---- Har card ka sound (cards ke saath sync) ---- */
    const notes = [
      293.66, 349.23, 392, 440, 493.88, 523.25, 587.33, 659.25, 783.99,
    ];

    times.forEach(function (t, index) {
      const at = start + t / 1000;
      const note = notes[index % notes.length];

      noise({
        at: at - 0.1,
        duration: 0.4,
        from: 300,
        to: 5000,
        volume: 0.07,
        q: 1.2,
        attack: 0.22,
      });
      tone({
        frequency: 90 + (index % 5) * 6,
        endFrequency: 42,
        at: at,
        duration: 0.28,
        volume: 0.2,
        attack: 0.004,
      });
      bell(at + 0.07, note, 0.1, 1);
      tone({
        frequency: note * 2,
        at: at + 0.07,
        duration: 0.45,
        type: "triangle",
        volume: 0.025,
      });
      zap(at + 0.01, 0.022, 0.14);
    });

    /* ---- Final hit (last card par) ---- */
    impact(hitAt, 1);
    braam(hitAt, 2.2, 0.055);
    zap(hitAt, 0.05, 0.3);

    [311.13, 466.16, 622.25, 932.33, 1244.51].forEach(function (f, i) {
      tone({
        frequency: f,
        at: hitAt,
        duration: 0.9 - i * 0.1,
        type: "sine",
        volume: 0.028 - i * 0.003,
        attack: 0.003,
      });
    });

    [146.83, 174.61, 220, 293.66].forEach(function (f) {
      [-8, 8].forEach(function (det) {
        tone({
          frequency: f,
          at: hitAt,
          duration: 2.1,
          type: "sawtooth",
          volume: 0.014,
          attack: 0.05,
          detune: det,
          lowpass: 2400,
          lowpassEnd: 220,
        });
      });
    });

    [1174.66, 1396.91, 1760].forEach(function (f, i) {
      bell(hitAt + 0.06 + i * 0.08, f, 0.018, 1.4);
    });

    noise({
      at: hitAt,
      duration: 1.8,
      from: 2600,
      to: 180,
      volume: 0.045,
      filterType: "lowpass",
      attack: 0.01,
    });

    /* ---- Power down ---- */
    tone({
      frequency: 190,
      endFrequency: 28,
      at: powerDown,
      duration: 0.7,
      type: "sawtooth",
      volume: 0.07,
      attack: 0.01,
      lowpass: 1600,
      lowpassEnd: 70,
    });
    tone({
      frequency: 60,
      endFrequency: 30,
      at: powerDown,
      duration: 0.4,
      volume: 0.18,
      attack: 0.005,
    });
    noise({
      at: powerDown,
      duration: 0.65,
      from: 3600,
      to: 90,
      volume: 0.06,
      filterType: "lowpass",
      attack: 0.02,
    });
  }

  /* ---------------- DOM builders ---------------- */

  function boltsSvg() {
    const paths = BOLTS.map(function (d) {
      return (
        '<path class="fs-bolt-glow" d="' +
        d +
        '"/><path class="fs-bolt-core" d="' +
        d +
        '"/>'
      );
    }).join("");

    return (
      '<svg viewBox="0 0 600 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      paths +
      "</svg>"
    );
  }

  // Static HTML sirf constant strings se banta hai (user data nahi)
  function buildRoot(times) {
    const root = document.createElement("div");
    root.className = "fs-root";
    root.setAttribute("aria-live", "polite");

    const lastMs = times[times.length - 1];

    root.innerHTML =
      '<div class="fs-frame" style="animation: fsShake 420ms linear ' +
      lastMs +
      'ms 1 both">' +
      '<div class="fs-tint"></div>' +
      '<div class="fs-flash"></div>' +
      '<div class="fs-flash" style="animation-delay: ' +
      lastMs +
      'ms"></div>' +
      '<div class="fs-bolts">' +
      boltsSvg() +
      "</div>" +
      '<div class="fs-stack"><div class="fs-aura"></div></div>' +
      "</div>";

    // Close button: sirf us card ko dismiss karega, queue chalti rahegi
    root.addEventListener("click", function (e) {
      const btn = e.target.closest ? e.target.closest(".fs-close") : null;
      if (btn) dismiss(btn.closest(".fs-card"));
    });

    return root;
  }

  function createCard(step) {
    const card = document.createElement("div");
    card.className = "fs-card fs-card--in";
    card.style.setProperty("--c", step.rgb);

    const icon = document.createElement("span");
    icon.className = "fs-icon";
    icon.textContent = step.emoji;

    const text = document.createElement("div");
    text.className = "fs-text";

    const kicker = document.createElement("span");
    kicker.className = "fs-kicker";
    kicker.textContent = "LEVEL UP!";

    const title = document.createElement("span");
    title.className = "fs-title";
    title.textContent = step.name;

    const close = document.createElement("button");
    close.type = "button";
    close.className = "fs-close";
    close.setAttribute("aria-label", "Dismiss");
    close.textContent = "×";

    text.append(kicker, title);
    card.append(icon, text, close);
    return card;
  }

  /* ---------------- Queue engine ---------------- */

  // Card ko push-out karo, exit animation khatam hone par DOM se hatao
  function dismiss(card) {
    if (!card || card.getAttribute("data-out") === "1") return;

    card.setAttribute("data-out", "1");
    card.classList.remove("fs-card--in");
    card.classList.add("fs-card--out");

    let gone = false;
    const remove = function () {
      if (gone) return;
      gone = true;
      card.remove();
    };

    card.addEventListener("animationend", function (e) {
      if (e.target === card && e.animationName === "fsCardOut") remove();
    });

    // Fallback: agar animationend na aaye
    setTimeout(remove, OUT_MS + 120);
  }

  // Queue se ek item nikalo, card dikhao, aage ka timer lagao
  function pump(s) {
    if (session !== s) return;

    if (s.queue.length > 0) {
      const index = s.queue.shift();

      let data = null;
      if (s.onStep) {
        try {
          data = s.onStep(index);
        } catch (err) {
          console.error("[ForceSurge] onStep error:", err);
        }
      }

      // Purana card neeche push hokar fade hoga
      dismiss(s.current);

      const card = createCard(resolveStep(index, data));
      s.stack.appendChild(card);
      s.current = card;

      s.timer = setTimeout(function () {
        pump(s);
      }, STEP_MS);
    } else {
      // Queue khatam: last card dismiss karo
      dismiss(s.current);
      s.current = null;

      s.timer = setTimeout(function () {
        finish(s);
      }, OUT_MS);
    }
  }

  function finish(s) {
    if (session !== s || s.finishing) return;
    s.finishing = true;

    s.root.classList.add("fs-root--leave");

    s.timer = setTimeout(function () {
      if (session === s) stop();
    }, LEAVE_MS);
  }

  function stop() {
    const s = session;
    if (!s) return;

    session = null;
    clearTimeout(s.timer);

    if (s.root.parentNode) s.root.parentNode.removeChild(s.root);

    if (s.onDone) {
      try {
        s.onDone();
      } catch (err) {
        console.error("[ForceSurge] onDone error:", err);
      }
    }
  }

  function play(options) {
    const opts = options || {};
    const count = Math.max(
      1,
      Math.min(20, Math.floor(opts.count || DEFAULT_COUNT)),
    );

    // Pichhla session (agar chal raha ho) band karo
    stop();
    injectCss();

    const times = makeTimes(count);
    const root = buildRoot(times);
    document.body.appendChild(root);

    session = {
      root: root,
      stack: root.querySelector(".fs-stack"),
      queue: times.map(function (_, idx) {
        return idx;
      }),
      current: null,
      onStep: typeof opts.onStep === "function" ? opts.onStep : null,
      onDone: typeof opts.onDone === "function" ? opts.onDone : null,
      timer: null,
      finishing: false,
    };

    // Click handler ke andar synchronously call hona chahiye (browser audio policy)
    try {
      playSound(times);
    } catch (err) {
      console.error("[ForceSurge] Sound error:", err);
    }

    const s = session;
    s.timer = setTimeout(function () {
      pump(s);
    }, START_MS);
  }

  window.ForceSurgeFX = {
    play: play,
    stop: stop,

    // Rank Surge ke liye: sirf cinematic sound (visual nahi). times = ms offsets.
    sound: function (times) {
      unlockAudio();
      playSound(times && times.length ? times : makeTimes(DEFAULT_COUNT));
    },

    testSound: function () {
      unlockAudio();
      playSound(makeTimes(DEFAULT_COUNT));
    },
  };
})();
