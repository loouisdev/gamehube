/* ==========================================================================
   gamehube — interactions rétro, 100 % local (aucun traceur, aucun appel réseau)
   1. Allumage de l'écran
   2. Bips de survol (Web Audio, désactivables, préférence gardée sur l'appareil)
   3. Petites scènes pixel animées dans les deux écrans de jeu
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (err) {
    reduceMotion = false;
  }

  /* ---------- 1. Allumage de l'écran ---------- */

  var boot = document.querySelector(".crt-boot");
  if (reduceMotion) {
    document.body.classList.remove("is-booting");
    if (boot) boot.remove();
  } else {
    window.setTimeout(function () {
      document.body.classList.remove("is-booting");
    }, 900);
    window.setTimeout(function () {
      if (boot) boot.remove();
    }, 1400);
  }

  /* ---------- 2. Bips ---------- */

  var sound = (function () {
    var KEY = "gamehube:sound";
    var enabled = true;
    try {
      enabled = window.localStorage.getItem(KEY) !== "off";
    } catch (err) {
      enabled = true;
    }

    var ctx = null;

    function audio() {
      if (!enabled) return null;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) {
        try {
          ctx = new AC();
        } catch (err) {
          return null;
        }
      }
      if (ctx.state === "suspended") {
        try {
          var p = ctx.resume();
          if (p && typeof p.catch === "function") p.catch(function () {});
        } catch (err) {}
      }
      return ctx;
    }

    function tone(freq, duration, volume, delay) {
      if (!enabled) return;
      var ac = audio();
      if (!ac) return;
      try {
        var t0 = ac.currentTime + (delay || 0);
        var osc = ac.createOscillator();
        var gain = ac.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(t0);
        osc.stop(t0 + duration + 0.03);
      } catch (err) {}
    }

    return {
      hover: function () {
        tone(880, 0.045, 0.02, 0);
      },
      press: function () {
        tone(523.25, 0.06, 0.028, 0);
        tone(783.99, 0.08, 0.028, 0.055);
      },
      toggle: function () {
        tone(660, 0.055, 0.028, 0);
      },
      unlock: function () {
        if (enabled) audio();
      },
      isOn: function () {
        return enabled;
      },
      set: function (value) {
        enabled = !!value;
        try {
          window.localStorage.setItem(KEY, enabled ? "on" : "off");
        } catch (err) {}
      }
    };
  })();

  // Débloque le son au premier geste (règle des navigateurs).
  ["pointerdown", "keydown", "touchstart"].forEach(function (evt) {
    window.addEventListener(
      evt,
      function () {
        sound.unlock();
      },
      { once: true, passive: true }
    );
  });

  var toggle = document.getElementById("sound-toggle");
  var stateLabel = document.getElementById("sound-state");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".game"));

  function paintToggle() {
    if (!toggle) return;
    var on = sound.isOn();
    toggle.setAttribute("aria-pressed", on ? "true" : "false");
    if (stateLabel) stateLabel.textContent = on ? "on" : "off";
  }

  paintToggle();

  if (toggle) {
    toggle.addEventListener("click", function () {
      sound.set(!sound.isOn());
      paintToggle();
      if (sound.isOn()) sound.toggle();
    });
  }

  cards.forEach(function (card) {
    card.addEventListener("pointerenter", function (e) {
      if (e.pointerType === "touch") return;
      sound.hover();
    });
    card.addEventListener("focus", function () {
      sound.hover();
    });
    card.addEventListener("click", function () {
      sound.press();
    });
  });

  /* ---------- 3. Scènes pixel dans les écrans ---------- */

  var W = 96;
  var H = 54;

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function vGradient(ctx, y0, y1, stops) {
    for (var y = y0; y < y1; y++) {
      var p = (y - y0) / Math.max(1, y1 - y0 - 1);
      var a = stops[0];
      var b = stops[stops.length - 1];
      for (var i = 0; i < stops.length - 1; i++) {
        if (p >= stops[i][0] && p <= stops[i + 1][0]) {
          a = stops[i];
          b = stops[i + 1];
          break;
        }
      }
      var q = b[0] === a[0] ? 0 : (p - a[0]) / (b[0] - a[0]);
      var r = Math.round(a[1] + (b[1] - a[1]) * q);
      var g = Math.round(a[2] + (b[2] - a[2]) * q);
      var bl = Math.round(a[3] + (b[3] - a[3]) * q);
      ctx.fillStyle = "rgb(" + r + "," + g + "," + bl + ")";
      ctx.fillRect(0, y, W, 1);
    }
  }

  function drawSprite(ctx, rows, x, y, palette) {
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      for (var c = 0; c < row.length; c++) {
        var color = palette[row.charAt(c)];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x + c, y + r, 1, 1);
        }
      }
    }
  }

  /* ----- Scène 1 : Fortnite (île flottante, tempête, bus volant) ----- */

  var STARS = [
    [6, 3], [14, 9], [23, 5], [34, 2], [44, 8], [55, 4], [63, 11],
    [73, 6], [84, 3], [91, 10], [11, 15], [49, 13], [79, 15], [30, 12]
  ];

  function drawCloud(ctx, x, y, w, base, hi) {
    x = Math.round(x);
    px(ctx, x + Math.round(w * 0.3), y, Math.round(w * 0.34), 1, hi);
    px(ctx, x + 5, y + 1, w - 12, 1, hi);
    px(ctx, x + 2, y + 1, 3, 1, base);
    px(ctx, x + w - 9, y + 1, 7, 1, base);
    px(ctx, x + 1, y + 2, w - 2, 2, base);
    px(ctx, x, y + 4, w - 1, 1, base);
    px(ctx, x + 4, y + 5, w - 9, 1, "#1c0e45");
  }

  function cloudX(base, t, speed) {
    var span = W + 44;
    var x = (base + t * speed) % span;
    if (x < 0) x += span;
    return x - 36;
  }

  var PINE = [
    "..#..",
    ".###.",
    ".###.",
    "#####",
    "..#..",
    ".###.",
    "#####",
    "..#.."
  ];
  var PINE_COLORS = { "#": "#0f5f66" };

  function groundY(x) {
    var h = 6;
    h += 9 * Math.exp(-Math.pow((x - 22) / 12, 2));
    h += 8 * Math.exp(-Math.pow((x - 72) / 14, 2));
    h += 1.2 * Math.sin(x * 0.42);
    return Math.round(53 - h);
  }

  function drawBus(ctx, x, y, t) {
    // Ballon du bus (11 px de large, 10 px de haut)
    var half = [1, 2, 3, 4, 5, 5, 5, 4, 3, 2];
    var cx = x + 11;
    for (var r = 0; r < half.length; r++) {
      var col = r < 3 ? "#8ceeff" : r < 7 ? "#35b4f0" : "#2a7fd8";
      px(ctx, cx - half[r], y - 12 + r, half[r] * 2 + 1, 1, col);
    }
    // Bande ambre au centre du ballon
    px(ctx, cx - 1, y - 9, 3, 3, "#ffd23f");
    px(ctx, cx, y - 8, 1, 1, "#fff3c4");
    // Cordes
    px(ctx, x + 7, y - 2, 1, 2, "#cfc7ee");
    px(ctx, x + 15, y - 2, 1, 2, "#cfc7ee");

    // Carrosserie
    px(ctx, x + 1, y, 22, 1, "#c4ecff");
    px(ctx, x, y + 1, 24, 5, "#2b8df2");
    px(ctx, x + 1, y + 6, 22, 1, "#1b5bb0");
    // Vitres
    for (var i = 0; i < 5; i++) {
      px(ctx, x + 3 + i * 4, y + 1, 2, 2, "#d8fbff");
    }
    px(ctx, x + 21, y + 1, 2, 3, "#d8fbff");
    // Bande + phares
    px(ctx, x + 1, y + 4, 21, 1, "#ffd23f");
    px(ctx, x + 23, y + 3, 1, 2, "#fff6c9");
    px(ctx, x, y + 3, 1, 2, "#ff3ea5");
    // Roues
    px(ctx, x + 4, y + 7, 3, 2, "#0d0a1f");
    px(ctx, x + 17, y + 7, 3, 2, "#0d0a1f");
    px(ctx, x + 5, y + 7, 1, 1, "#7b5cff");
    px(ctx, x + 18, y + 7, 1, 1, "#7b5cff");
  }

  function drawFortnite(ctx, t) {
    // Ciel de tempête
    vGradient(ctx, 0, 46, [
      [0.0, 10, 6, 34],
      [0.34, 32, 16, 82],
      [0.6, 92, 34, 132],
      [0.84, 214, 70, 140],
      [1.0, 255, 150, 170]
    ]);

    // Étoiles
    for (var i = 0; i < STARS.length; i++) {
      var tw = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7);
      if (tw > 0.35) {
        px(ctx, STARS[i][0], STARS[i][1], 1, 1, "rgba(244,238,255," + (tw * 0.9).toFixed(2) + ")");
      }
    }

    // Nuages de la tempête
    drawCloud(ctx, cloudX(10, t, 3.4), 4, 30, "#2a1560", "#6a45c9");
    drawCloud(ctx, cloudX(86, t, 2.2), 11, 24, "#341a6e", "#8358e0");
    drawCloud(ctx, cloudX(150, t, 4.1), 20, 34, "#241156", "#5a3ab8");

    // Île flottante
    for (var x = 0; x < W; x++) {
      var gy = groundY(x);
      px(ctx, x, gy, 1, 2, x % 3 === 0 ? "#3fb8a4" : "#63f0b4");
      px(ctx, x, gy + 2, 1, H - gy - 2, "#141033");
      if ((x * 7 + 3) % 11 === 0) px(ctx, x, gy + 4, 1, 1, "#2a1e5c");
      if ((x * 5 + 1) % 13 === 0) px(ctx, x, gy + 7, 1, 1, "#0d0a22");
    }

    // Sapins
    var trees = [12, 26, 34, 66, 79, 86];
    for (var k = 0; k < trees.length; k++) {
      var tx = trees[k];
      drawSprite(ctx, PINE, tx - 2, groundY(tx) - 8, PINE_COLORS);
    }

    // Bus de combat
    var bx = Math.round(((t * 5 + 40) % 152) - 36);
    var by = 21 + Math.round(Math.sin(t * 2.1));
    drawBus(ctx, bx, by, t);
  }

  /* ----- Scène 2 : Rocket League (stade, voiture, ballon) ----- */

  var CAR = [
    "..................",
    "oo....ooooooo.....",
    "oo...owwwwwwwo....",
    "ooooowwwwwwwwwoo..",
    "ooooooooooooooooo.",
    "dddooooooooooood..",
    "..bbbb.....bbbb...",
    "..bbbb.....bbbb..."
  ];
  var CAR_COLORS = {
    o: "#ff8a1f",
    d: "#bf5410",
    w: "#c4f6ff",
    b: "#0b0f22"
  };

  var BALL = [
    "..#####..",
    ".#######.",
    "#########",
    "#########",
    "#########",
    "#########",
    "#########",
    ".#######.",
    "..#####.."
  ];
  var BALL_COLORS = { "#": "#eef4ff" };

  var LAMPS = [10, 30, 50, 70, 90];
  var CROWD_COLORS = ["#35f2ff", "#ffd23f", "#ff3ea5", "#c9c2e8", "#7b5cff"];

  function drawRocket(ctx, t) {
    // Ciel nocturne
    vGradient(ctx, 0, 21, [
      [0.0, 5, 10, 32],
      [0.6, 13, 28, 68],
      [1.0, 28, 56, 106]
    ]);

    // Projecteurs du stade
    for (var l = 0; l < LAMPS.length; l++) {
      var lx = LAMPS[l];
      px(ctx, lx - 1, 5, 1, 12, "#0b1a33");
      px(ctx, lx - 3, 2, 7, 1, "#ffe08a");
      px(ctx, lx - 2, 3, 5, 1, "#fff3c4");
      px(ctx, lx - 1, 4, 3, 1, "#ffffff");
    }

    // Tribunes
    px(ctx, 0, 17, W, 11, "#0a1730");
    px(ctx, 0, 17, W, 1, "#142a4f");
    for (var c = 0; c < 78; c++) {
      var cxp = (c * 13 + 5) % W;
      var cyp = 19 + ((c * 7) % 7);
      if (Math.sin(t * 3 + c * 1.3) < -0.75) continue;
      px(ctx, cxp, cyp, 1, 1, CROWD_COLORS[c % CROWD_COLORS.length]);
    }

    // Panneaux lumineux autour du terrain
    px(ctx, 0, 28, W, 3, "#07101f");
    for (var s = 0; s < 16; s++) {
      var alpha = 0.5 + 0.5 * Math.sin(t * 3 + s * 0.9);
      ctx.globalAlpha = 0.45 + alpha * 0.55;
      px(ctx, s * 6 + 1, 29, 4, 1, s % 3 === 0 ? "#ff3ea5" : s % 3 === 1 ? "#35f2ff" : "#ffd23f");
    }
    ctx.globalAlpha = 1;

    // Pelouse (loin puis près)
    px(ctx, 0, 31, W, 11, "#1c8a58");
    for (var fx = 0; fx < W; fx += 24) px(ctx, fx, 31, 12, 11, "#177a4f");
    px(ctx, 0, 42, W, 12, "#157a4f");
    for (var nx = 0; nx < W; nx += 24) px(ctx, nx, 42, 12, 12, "#116a44");
    px(ctx, 0, 31, W, 1, "rgba(200,246,230,0.55)");
    px(ctx, 0, 42, W, 1, "rgba(200,246,230,0.4)");

    // But à droite
    px(ctx, 85, 34, 1, 12, "#e8f6ff");
    px(ctx, 85, 34, 11, 1, "#e8f6ff");
    ctx.globalAlpha = 0.5;
    for (var gx = 87; gx <= 95; gx += 2) px(ctx, gx, 36, 1, 9, "#bfeaff");
    for (var gy = 36; gy <= 45; gy += 2) px(ctx, 86, gy, 9, 1, "#bfeaff");
    ctx.globalAlpha = 1;

    // Ballon
    var bx = Math.round(56 + 6 * Math.sin(t * 1.4));
    var by = Math.round(21 - 6 * Math.abs(Math.sin(t * 2.4)));
    // Ombre au sol
    ctx.globalAlpha = 0.3;
    px(ctx, bx + 1, 46, 7, 1, "#04140c");
    px(ctx, bx + 2, 47, 5, 1, "#04140c");
    ctx.globalAlpha = 1;
    drawSprite(ctx, BALL, bx, by, BALL_COLORS);
    // Reflet et pentagone orange
    px(ctx, bx + 2, by + 2, 2, 1, "#ffffff");
    px(ctx, bx + 3, by + 3, 3, 3, "#ff9f1c");
    px(ctx, bx + 4, by + 4, 1, 1, "#ffd23f");
    // Shade en bas à droite
    px(ctx, bx + 6, by + 6, 2, 1, "#b7c6ea");
    px(ctx, bx + 5, by + 7, 2, 1, "#b7c6ea");
    // Étincelles
    if (Math.sin(t * 5) > 0.1) {
      px(ctx, bx - 2, by + 1, 1, 1, "#ffd23f");
      px(ctx, bx + 10, by + 5, 1, 1, "#ffd23f");
    } else {
      px(ctx, bx + 10, by - 1, 1, 1, "#ff9f1c");
      px(ctx, bx - 2, by + 6, 1, 1, "#ff9f1c");
    }

    // Voiture
    var cx = Math.round(16 + 2.5 * Math.sin(t * 1.4));
    var cy = 40;
    ctx.globalAlpha = 0.32;
    px(ctx, cx + 2, 48, 14, 1, "#04140c");
    ctx.globalAlpha = 1;
    drawSprite(ctx, CAR, cx, cy, CAR_COLORS);
    // Phare
    px(ctx, cx + 17, cy + 4, 1, 1, "#fff3c0");
    // Moyeux de roues qui tournent
    var spin = Math.floor(t * 12) % 2;
    px(ctx, cx + 3 + spin, cy + 7, 1, 1, "#9fb3d9");
    px(ctx, cx + 12 + spin, cy + 7, 1, 1, "#9fb3d9");

    // Traînée de boost
    for (var b = 0; b < 7; b++) {
      if (Math.sin(t * 22 + b * 2.1) < -0.15) continue;
      var tx = cx - 1 - b * 2;
      var ty = 44 + ((b * 5) % 3);
      px(ctx, tx, ty, 1, 1, b % 2 === 0 ? "#ffd23f" : "#ff8a1f");
      px(ctx, tx, ty + 1, 1, 1, "rgba(255,210,63,0.55)");
    }
  }

  var scenes = [];
  var canvases = Array.prototype.slice.call(document.querySelectorAll("canvas[data-scene]"));

  canvases.forEach(function (canvas) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    var scene = {
      ctx: ctx,
      draw: canvas.getAttribute("data-scene") === "fortnite" ? drawFortnite : drawRocket,
      t: 0,
      visible: true,
      fast: false
    };
    scenes.push(scene);

    var card = canvas.closest ? canvas.closest(".game") : null;
    if (card) {
      card.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "touch") return;
        scene.fast = true;
      });
      card.addEventListener("pointerleave", function () {
        scene.fast = false;
      });
      card.addEventListener("focus", function () {
        scene.fast = true;
      });
      card.addEventListener("blur", function () {
        scene.fast = false;
      });
    }
  });

  // Première image tout de suite (évite un écran vide avant l'animation)
  scenes.forEach(function (scene) {
    scene.draw(scene.ctx, reduceMotion ? 1.2 : 0);
  });

  if (!reduceMotion && scenes.length) {
    // On ne dessine que les écrans visibles
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            for (var i = 0; i < scenes.length; i++) {
              if (scenes[i].ctx.canvas === entry.target) {
                scenes[i].visible = entry.isIntersecting;
              }
            }
          });
        },
        { threshold: 0.02 }
      );
      canvases.forEach(function (c) {
        io.observe(c);
      });
    }

    var STEP = 1 / 12; // 12 images par seconde : clin d'œil 8-16 bits, très léger
    var last = 0;
    var acc = 0;

    function frame(now) {
      if (last === 0) last = now;
      var dt = Math.min(0.12, (now - last) / 1000);
      last = now;
      acc += dt;
      if (acc >= STEP) {
        var step = acc;
        acc = 0;
        for (var i = 0; i < scenes.length; i++) {
          var sc = scenes[i];
          if (!sc.visible) continue;
          sc.t += step * (sc.fast ? 2.4 : 1);
          sc.draw(sc.ctx, sc.t);
        }
      }
      window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
  }
})();
