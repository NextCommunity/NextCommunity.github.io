"use strict";

/* Rank Surge FX - NextCommunity
 * On every tick:
 *  - The pill displays a random rank roll (slot-machine effect).
 *  - onTick() adds the actual XP, and the header chip (badge, rank name) stays synced with the actual rank.
 * At the end, onResolve() sets the final rank, followed by a smooth blur ease-out,
 * DOM removal, and onDone().
 *
 * API: window.RankSurgeFX.play({ ranks, onTick, onResolve, onDone })
 */
(() => {
  const TICK_COUNT = 14;
  const TICK_MS = 170;
  const FIRST_TICK_MS = 260;
  const HOLD_MS = 480;
  const BLUR_OUT_MS = 620;
  const FALLBACK_RGB = "74, 211, 255";

  let session = null;

  /* ---------------- CSS load ---------------- */

  function injectCss() {
    if (document.querySelector("link[data-rank-surge-css]")) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/assets/css/rank-surge.css";
    link.setAttribute("data-rank-surge-css", "");
    document.head.appendChild(link);
  }

  /* ---------------- Helpers ---------------- */

  function runSafely(label, callback) {
    try {
      return callback();
    } catch (error) {
      console.error(`[RankSurge] ${label} error:`, error);
      return null;
    }
  }

  function parseHex(color) {
    if (typeof color !== "string") return null;

    let hex = color.trim().replace("#", "");
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((char) => char + char)
        .join("");
    }
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;

    const value = Number.parseInt(hex, 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
  }

  function rgbOf(color) {
    const rgb = parseHex(color);
    return rgb ? rgb.join(", ") : FALLBACK_RGB;
  }

  function textOn(color) {
    const rgb = parseHex(color);
    if (!rgb) return "#ffffff";

    const brightness = (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000;
    return brightness >= 128 ? "#0b1220" : "#ffffff";
  }

  function pickRank(list, avoid) {
    if (list.length === 1) return list[0];

    let choice = avoid;
    while (choice === avoid) {
      choice = list[Math.floor(Math.random() * list.length)];
    }
    return choice;
  }

  const tickAt = (index) => FIRST_TICK_MS + index * TICK_MS;

  /* ---------------- Animation (WAAPI, only transform + opacity) ---------------- */

  function roll(element, peak = 1.04) {
    if (!element || typeof element.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    element.animate(
      [
        { transform: "translate3d(0, 60%, 0) scale(0.94)", opacity: 0 },
        {
          transform: `translate3d(0, -6%, 0) scale(${peak})`,
          opacity: 1,
          offset: 0.7,
        },
        { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
      ],
      { duration: 170, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    );
  }

  // Pill on rank (random ticker or final)
  function applyPill(state, rank, animate) {
    const emoji = rank.emoji || "⚡";

    state.pill.style.setProperty("--rs-c", rgbOf(rank.color));
    state.iconEl.textContent = emoji;
    state.titleEl.textContent = rank.name;
    state.titleEl.style.color = rank.color || "#ffffff";

    if (animate) {
      roll(state.titleEl);
      roll(state.iconEl, 1.2);
    }
  }

  // Header chip (level with sync)
  function syncBadge(state, rank, animate) {
    if (!state.badge) return;
    state.badge.textContent = rank.emoji || "⚡";
    state.badge.style.backgroundColor = rank.color;
    state.badge.style.color = textOn(rank.color);
    if (animate) roll(state.badge, 1.1);
  }

  function syncName(state, rank, animate) {
    if (!state.nameEl) return;
    state.nameEl.textContent = rank.name;
    state.nameEl.style.color = rank.color;
    if (animate) roll(state.nameEl);
  }

  function syncHeader(state, rank, animate) {
    if (!rank?.name) return;
    syncBadge(state, rank, animate);
    syncName(state, rank, animate);
  }
  // Only the final rank is announced to screen readers (not transient ticks).
  function announceFinalRank(rank) {
    let region = document.getElementById("rs-live-announcer");
    if (!region) {
      region = document.createElement("div");
      region.id = "rs-live-announcer";
      region.setAttribute("role", "status");
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-atomic", "true");
      region.className = "sr-only";
      document.body.appendChild(region);
    }
    region.textContent = `Rank: ${rank.name}`;
  }

  /* ---------------- DOM ---------------- */

  function build() {
    const root = document.createElement("div");
    root.className = "rs-root";
    root.setAttribute("aria-hidden", "true");

    root.innerHTML = `
      <div class="rs-blur"></div>
      <div class="rs-haze"></div>
      <div class="rs-pill-wrap rs-enter">
        <div class="rs-pill rs-wobble">
          <span class="rs-icon"></span>
          <div class="rs-text">
            <span class="rs-kicker">LEVEL UP!</span>
            <div class="rs-title-clip"><span class="rs-title"></span></div>
          </div>
        </div>
      </div>`;

    return root;
  }

  /* ---------------- Timeline ---------------- */

  function runTick(state, index) {
    if (session !== state) return;

    if (index >= TICK_COUNT) {
      resolve(state);
      return;
    }

    const rank = pickRank(state.ranks, state.last);
    state.last = rank;
    applyPill(state, rank, true);

    // Asli progression: XP add hota hai, header isi ke hisaab se update hota hai
    if (state.onTick) {
      const realRank = runSafely("onTick", () =>
        state.onTick(index, TICK_COUNT),
      );
      if (realRank) syncHeader(state, realRank, true);
    }

    state.timers.push(setTimeout(() => runTick(state, index + 1), TICK_MS));
  }

  function resolve(state) {
    if (session !== state) return;

    const resolved = state.onResolve
      ? runSafely("onResolve", state.onResolve)
      : null;
    const finalRank = resolved?.name ? resolved : state.last;

    state.pill.classList.remove("rs-wobble");
    state.pill.classList.add("rs-settle");
    applyPill(state, finalRank, true);
    announceFinalRank(finalRank);
    syncHeader(state, finalRank, true);

    state.timers.push(setTimeout(() => finish(state), HOLD_MS));
  }

  function finish(state) {
    if (session !== state || state.finished) return;
    state.finished = true;

    state.root.classList.remove("rs-on");
    state.root.classList.add("rs-off");
    state.pillWrap.classList.remove("rs-enter");
    state.pillWrap.classList.add("rs-exit");

    state.timers.push(setTimeout(stop, BLUR_OUT_MS));
  }

  function stop() {
    const current = session;
    if (!current) return;

    session = null;
    current.timers.forEach((timer) => {
      clearTimeout(timer);
    });

    current.header?.classList.remove("rs-lift");
    current.root.remove();

    if (current.onDone) runSafely("onDone", current.onDone);
  }

  /* ---------------- Sound (ForceSurgeFX se) ---------------- */

  function buildSoundTimes() {
    const times = [];
    for (let index = 1; index < TICK_COUNT; index += 2) {
      times.push(tickAt(index));
    }
    times.push(tickAt(TICK_COUNT));
    return times;
  }

  function playSurgeSound() {
    if (!window.ForceSurgeFX?.sound) return;
    runSafely("Sound", () => window.ForceSurgeFX.sound(buildSoundTimes()));
  }

  /* ---------------- Public API ---------------- */

  function filterRanks(ranks) {
    return Array.isArray(ranks) ? ranks.filter(Boolean) : [];
  }

  function asCallback(fn) {
    return typeof fn === "function" ? fn : null;
  }

  function normalizeOptions(options) {
    const opts = options ?? {};
    return {
      ranks: filterRanks(opts.ranks),
      onTick: asCallback(opts.onTick),
      onResolve: asCallback(opts.onResolve),
      onDone: asCallback(opts.onDone),
    };
  }

  function createState(root, opts) {
    return {
      root,
      pill: root.querySelector(".rs-pill"),
      pillWrap: root.querySelector(".rs-pill-wrap"),
      iconEl: root.querySelector(".rs-icon"),
      titleEl: root.querySelector(".rs-title"),
      badge: document.getElementById("level-badge"),
      nameEl: document.getElementById("level-name"),
      header: document.querySelector("header"),
      ranks: opts.ranks,
      onTick: opts.onTick,
      onResolve: opts.onResolve,
      onDone: opts.onDone,
      last: null,
      timers: [],
      finished: false,
    };
  }

  function play(options) {
    const opts = normalizeOptions(options);
    stop();

    if (!opts.ranks.length) {
      opts.onDone?.();
      return;
    }

    const root = build();
    document.body.appendChild(root);

    const state = createState(root, opts);
    session = state;

    state.header?.classList.add("rs-lift");

    // Called synchronously inside the click handler (to comply with audio playback policies).
    playSurgeSound();

    requestAnimationFrame(() => root.classList.add("rs-on"));

    state.timers.push(setTimeout(() => runTick(state, 0), FIRST_TICK_MS));
  }

  window.RankSurgeFX = { play, stop };

  injectCss();
})();
