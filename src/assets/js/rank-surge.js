/* Rank Surge FX - NextCommunity
 * Flow:
 *  1. Page blur + blue haze fade in (static backdrop-filter, sirf opacity animate)
 *  2. Glass pill top-center mein scale/slide in
 *  3. Rank ticker: har ~170ms par rank badalta hai (slot-machine roll)
 *  4. Header chip (#level-badge, #level-name) bhi sath mein badalta hai
 *  5. Cycle khatam: onResolve() se asli rank, pill settle
 *  6. Blur ease-out, DOM remove, onDone()
 *
 * API: window.RankSurgeFX.play({ ranks, onResolve, onDone })
 */
(function () {
  "use strict";

  var TICK_COUNT = 14; // kitni baar rank badlega
  var TICK_MS = 170; // har tick ka gap (150–200ms range)
  var FIRST_TICK_MS = 260; // pill entrance ke baad pehla tick
  var HOLD_MS = 480; // final rank dikhane ka time
  var BLUR_OUT_MS = 620; // blur ease-out duration (CSS se match)
  var FALLBACK_RGB = "74, 211, 255";

  var session = null;

  /* ---------------- CSS load (file load hote hi, taaki first frame par styles ho) ---------------- */

  function injectCss() {
    if (document.querySelector("link[data-rank-surge-css]")) return;

    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/assets/css/rank-surge.css";
    link.setAttribute("data-rank-surge-css", "");
    document.head.appendChild(link);
  }

  /* ---------------- Color helpers ---------------- */

  function parseHex(color) {
    if (typeof color !== "string") return null;

    var hex = color.trim().replace("#", "");
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map(function (c) {
          return c + c;
        })
        .join("");
    }
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;

    var n = parseInt(hex, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // "#ff8800" -> "255, 136, 0" (rgba(var(--rs-c), a) ke liye)
  function rgbOf(color) {
    var rgb = parseHex(color);
    return rgb ? rgb.join(", ") : FALLBACK_RGB;
  }

  // Chip badge par text ka contrast
  function textOn(color) {
    var rgb = parseHex(color);
    if (!rgb) return "#ffffff";

    var yiq = (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000;
    return yiq >= 128 ? "#0b1220" : "#ffffff";
  }

  /* ---------------- Ticker helpers ---------------- */

  // Same rank do baar consecutive na aaye
  function pickRank(list, avoid) {
    if (list.length === 1) return list[0];

    var r;
    do {
      r = list[Math.floor(Math.random() * list.length)];
    } while (r === avoid);
    return r;
  }

  // Slot-machine roll: neeche se upar roll karke aata hai.
  // WAAPI use hota hai, isliye layout read/write nahi hota.
  function roll(el, peak) {
    if (!el || typeof el.animate !== "function") return;

    el.animate(
      [
        { transform: "translate3d(0, 60%, 0) scale(0.94)", opacity: 0 },
        {
          transform: "translate3d(0, -6%, 0) scale(" + (peak || 1.04) + ")",
          opacity: 1,
          offset: 0.7,
        },
        { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
      ],
      { duration: 170, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    );
  }

  function applyRank(s, rank, animate) {
    var emoji = rank.emoji || "⚡";

    // Pill
    s.pill.style.setProperty("--rs-c", rgbOf(rank.color));
    s.iconEl.textContent = emoji;
    s.titleEl.textContent = rank.name;
    s.titleEl.style.color = rank.color || "#ffffff";

    // Header chip (same time par)
    if (s.badge) {
      s.badge.textContent = emoji;
      s.badge.style.backgroundColor = rank.color;
      s.badge.style.color = textOn(rank.color);
    }
    if (s.nameEl) {
      s.nameEl.textContent = rank.name;
      s.nameEl.style.color = rank.color;
    }

    if (animate) {
      roll(s.titleEl);
      roll(s.iconEl, 1.2);
      roll(s.badge, 1.1);
      roll(s.nameEl);
    }
  }

  /* ---------------- DOM ---------------- */

  // Sirf constant HTML (user data nahi), isliye innerHTML safe hai
  function build() {
    var root = document.createElement("div");
    root.className = "rs-root";
    root.setAttribute("aria-live", "polite");

    root.innerHTML =
      '<div class="rs-blur"></div>' +
      '<div class="rs-haze"></div>' +
      '<div class="rs-pill-wrap rs-enter">' +
      '<div class="rs-pill rs-wobble">' +
      '<span class="rs-icon"></span>' +
      '<div class="rs-text">' +
      '<span class="rs-kicker">LEVEL UP!</span>' +
      '<div class="rs-title-clip"><span class="rs-title"></span></div>' +
      "</div>" +
      "</div>" +
      "</div>";

    return root;
  }

  /* ---------------- Timeline ---------------- */

  function tickAt(i) {
    return FIRST_TICK_MS + i * TICK_MS;
  }

  function runTick(s, i) {
    if (session !== s) return;

    if (i < TICK_COUNT) {
      var rank = pickRank(s.ranks, s.last);
      s.last = rank;
      applyRank(s, rank, true);

      s.timers.push(
        setTimeout(function () {
          runTick(s, i + 1);
        }, TICK_MS),
      );
    } else {
      resolve(s);
    }
  }

  function resolve(s) {
    if (session !== s) return;

    var final = null;
    if (s.onResolve) {
      try {
        final = s.onResolve();
      } catch (err) {
        console.error("[RankSurge] onResolve error:", err);
      }
    }
    if (!final || !final.name) final = s.last;

    // Ticker ruk jaata hai, pill settle pop karta hai
    s.pill.classList.remove("rs-wobble");
    s.pill.classList.add("rs-settle");
    applyRank(s, final, true);

    s.timers.push(
      setTimeout(function () {
        finish(s);
      }, HOLD_MS),
    );
  }

  function finish(s) {
    if (session !== s || s.finished) return;
    s.finished = true;

    // Blur ease-out + pill exit
    s.root.classList.remove("rs-on");
    s.root.classList.add("rs-off");
    s.pillWrap.classList.remove("rs-enter");
    s.pillWrap.classList.add("rs-exit");

    s.timers.push(
      setTimeout(function () {
        stop();
      }, BLUR_OUT_MS),
    );
  }

  function stop() {
    var s = session;
    if (!s) return;

    session = null;
    s.timers.forEach(function (t) {
      clearTimeout(t);
    });

    if (s.header) s.header.classList.remove("rs-lift");
    if (s.root.parentNode) s.root.parentNode.removeChild(s.root);

    if (s.onDone) {
      try {
        s.onDone();
      } catch (err) {
        console.error("[RankSurge] onDone error:", err);
      }
    }
  }

  function play(options) {
    var opts = options || {};
    var ranks = Array.isArray(opts.ranks) ? opts.ranks.filter(Boolean) : [];

    // Pichhla session band karo
    stop();

    if (!ranks.length) {
      if (typeof opts.onDone === "function") opts.onDone();
      return;
    }

    var root = build();
    document.body.appendChild(root);

    var header = document.querySelector("header");

    var s = {
      root: root,
      pill: root.querySelector(".rs-pill"),
      pillWrap: root.querySelector(".rs-pill-wrap"),
      iconEl: root.querySelector(".rs-icon"),
      titleEl: root.querySelector(".rs-title"),
      badge: document.getElementById("level-badge"),
      nameEl: document.getElementById("level-name"),
      header: header,
      ranks: ranks,
      onResolve: typeof opts.onResolve === "function" ? opts.onResolve : null,
      onDone: typeof opts.onDone === "function" ? opts.onDone : null,
      last: null,
      timers: [],
      finished: false,
    };
    session = s;

    // Header (chip) blur ke upar, taaki update saaf dikhe
    if (header) header.classList.add("rs-lift");

    // Sound: alternate ticks + final resolve ke saath sync
    var soundTimes = [];
    for (var i = 1; i < TICK_COUNT; i += 2) {
      soundTimes.push(tickAt(i));
    }
    soundTimes.push(tickAt(TICK_COUNT));

    // Click handler ke andar synchronously call hona chahiye (audio policy)
    if (
      window.ForceSurgeFX &&
      typeof window.ForceSurgeFX.sound === "function"
    ) {
      try {
        window.ForceSurgeFX.sound(soundTimes);
      } catch (err) {
        console.error("[RankSurge] Sound error:", err);
      }
    }

    // Blur + haze fade in (next frame par, taaki transition chale)
    requestAnimationFrame(function () {
      root.classList.add("rs-on");
    });

    s.timers.push(
      setTimeout(function () {
        runTick(s, 0);
      }, FIRST_TICK_MS),
    );
  }

  window.RankSurgeFX = {
    play: play,
    stop: stop,
  };

  // Page load par hi CSS load kar do
  injectCss();
})();
