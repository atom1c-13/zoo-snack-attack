{
  let noise2 = function(n, vol = 0.9) {
    if (!ctx || !clips[n]) return;
    const s = ctx.createBufferSource(), v = ctx.createGain();
    s.buffer = clips[n];
    s.playbackRate.value = 0.96 + Math.random() * 0.08;
    v.gain.value = vol;
    s.connect(v).connect(fx);
    s.start();
  }, note2 = function(f, at, vol, len, to = tune) {
    for (const [k, a] of [[1, 1], [4, 0.22]]) {
      const o = ctx.createOscillator(), v = ctx.createGain();
      o.frequency.value = f * k;
      v.gain.setValueAtTime(0, at);
      v.gain.linearRampToValueAtTime(vol * a, at + 8e-3);
      v.gain.exponentialRampToValueAtTime(1e-3, at + len / k ** 0.5);
      o.connect(v).connect(to);
      o.start(at);
      o.stop(at + len);
    }
  }, music2 = function() {
    const lead = "7.97.4.0|2.42.0...|7.97.4.7|9.79....|c.a9.7.4|5.79.5..|7.45.2.4|0.....7.".replace(/\|/g, "").split(""), low = [0, 7, 0, 5, 5, 5, 7, 0], beat = 0.19;
    let i = 0, t = ctx.currentTime + 0.1;
    setInterval(() => {
      if (t < ctx.currentTime) t = ctx.currentTime + 0.05;
      while (t < ctx.currentTime + 0.4) {
        const c = lead[i % 64], bar = low[(i >> 3) % 8];
        if (c !== ".") note2(hz(72 + parseInt(c, 16)), t, 0.5, 0.5);
        if (i % 4 === 0) note2(hz(48 + bar - (i % 8 ? 5 : 0)), t, 0.6, 0.6);
        if (i % 4 === 2) {
          note2(hz(60 + bar), t, 0.2, 0.25);
          note2(hz(64 + bar), t, 0.2, 0.25);
        }
        t += beat;
        i++;
      }
    }, 120);
  }, showSound2 = function() {
    $("sound").querySelector(".yes").style.display = sound ? "" : "none";
    $("sound").querySelector(".no").style.display = sound ? "none" : "";
    if (fx) fx.gain.value = sound ? 1 : 0;
  }, snacks2 = function(who, n) {
    const b = $("snacks" + who);
    [...b.children].forEach((s, i) => s.classList.toggle("gone", i >= n));
    b.setAttribute("aria-label", n + " snacks left");
    $("total" + who).textContent = n;
  }, putAnimal2 = function(who, i, a) {
    const d = document.createElement("div");
    d.className = "animal";
    d.innerHTML = `<img src="${art(a.kind)}" alt="${ANIMALS[a.kind].name}"><div class="n">${a.power}</div>${a.shell ? `<div class="badge">${SHELL}</div>` : ""}${a.still ? over(a.still) : ""}`;
    spotEl(who, i).replaceChildren(d);
    return d;
  }, drawHand2 = function() {
    const who = mode === "duo" ? g.turn : 0, mine = !busy && (mode === "duo" || g.turn === 0);
    $("cards").innerHTML = g.sides[who].hand.map((k, i) => `<button class="card" data-i="${i}" aria-label="${ANIMALS[k].name}, ${ANIMALS[k].power}. ${ANIMALS[k].does}">${cardHtml(k)}</button>`).join("");
    $("cards").classList.toggle("wait", !mine);
    document.querySelector(".hand").classList.toggle("p2", who === 1);
  }, drawAll2 = function() {
    $("game").classList.toggle("two", mode === "duo");
    $("face0").src = art(mode === "duo" ? "lion" : "panda");
    $("face1").src = art(rival());
    $("game").style.setProperty("--place", url(`zoo-${ZOOS[mode === "trip" ? STOPS[stop].zoo : place].id}`));
    for (const w of [0, 1]) {
      $("snacks" + w).innerHTML = MELON.repeat(g.max);
      snacks2(w, g.sides[w].snacks);
      $("row" + w).innerHTML = Array(SPOTS).fill('<div class="spot"></div>').join("");
      g.sides[w].spots.forEach((a, i) => a && putAnimal2(w, i, a));
    }
    drawHand2();
  }, go3 = function(el, frames, ms, more2) {
    return el.animate(frames, { duration: calm ? 60 : ms, easing: "ease-in-out", ...more2 }).finished.catch(() => {
    });
  }, word2 = function(text, el) {
    const w = document.createElement("div"), r = (el || $("game")).getBoundingClientRect(), b = $("game").getBoundingClientRect();
    w.className = "word";
    w.textContent = text;
    $("game").append(w);
    const half = w.offsetWidth / 2 + 8;
    w.style.left = Math.max(half, Math.min(b.width - half, r.left + r.width / 2 - b.left)) + "px";
    w.style.top = r.top + r.height / 2 - b.top + "px";
    w.animate([{ transform: "translate(-50%,-50%) scale(.3)" }, { transform: "translate(-50%,-50%) scale(1.15)", offset: 0.25 }, { transform: "translate(-50%,-50%) scale(1)", offset: 0.7 }, { transform: "translate(-50%,-90%) scale(1)", opacity: 0 }], 950).onfinish = () => w.remove();
  }, flySnack2 = function(from, to) {
    const f = document.createElement("div"), [x, y] = mid(from), [X, Y] = mid(to), at = (a, b, s) => `translate(${a - 22}px,${b - 17}px) scale(${s})`;
    f.className = "fly";
    f.innerHTML = MELON;
    document.body.append(f);
    return go3(f, [{ transform: at(x, y, 1) }, { transform: at((x + X) / 2, (y + Y) / 2, 1.9) }, { transform: at(X, Y, 1) }], 380).then(() => f.remove());
  }, pick2 = function(i) {
    picked = i;
    [...$("cards").children].forEach((c, n) => c.classList.toggle("on", n === i));
    const open = i < 0 ? [] : Zoo.openSpots(g);
    [0, 1].forEach((w) => [...$("row" + w).children].forEach((s, n) => s.classList.toggle("open", w === g.turn && open.includes(n))));
    document.querySelectorAll(".peek").forEach((p) => p.remove());
    open.forEach((n) => {
      const v = Zoo.preview(g, i, n), p = document.createElement("div");
      p.className = "peek" + (g.sides[g.turn].spots[n] ? " busy" : "") + (v.bump ? " bump" : "");
      p.innerHTML = v.bump ? v.bump.map((x) => `<s>${x}</s>`).join("") : MELON.repeat(v.eats);
      spotEl(g.turn, n).append(p);
    });
    if (i >= 0) {
      tell(`Where does ${ANIMALS[g.sides[g.turn].hand[i]].name} go?`);
      ping(72);
    }
    helper2();
  }, turnCue2 = function() {
    [0, 1].forEach((w) => $("face" + w).parentElement.classList.toggle("now", g.turn === w));
  }, ask2 = function() {
    picked = -1;
    drawHand2();
    if (mode === "duo") word2(g.turn ? "Giraffes!" : "Lions!", $("row" + g.turn));
    tell(mode === "duo" ? g.turn ? "Giraffe team: pick an animal!" : "Lion team: pick an animal!" : "Pick an animal!");
    helper2();
  }, helper2 = function() {
    clearTimeout(idle);
    $("point").hidden = true;
    if (!human() || !$("pop").hidden) return;
    idle = setTimeout(() => {
      if (!human() || !$("pop").hidden) return;
      const m = Zoo.choose(g, 0, Math.random, picked), el = picked < 0 ? $("cards").children[m.card] : spotEl(g.turn, m.spot);
      const [x, y] = mid(el), r = $("game").getBoundingClientRect();
      $("point").style.transform = `translate(${x - r.left - 18}px,${y - r.top}px)`;
      $("point").hidden = false;
    }, played < 1 ? 700 : 9e3);
  }, pickOff2 = function() {
    picked = -1;
    document.querySelectorAll(".peek").forEach((p) => p.remove());
    document.querySelectorAll(".open,.on,.over").forEach((e) => e.classList.remove("open", "on", "over"));
  }, go22 = function(name) {
    screen = name;
    SCREENS.forEach((n) => $(n).hidden = n !== name);
    $("pop").hidden = true;
    $("out").hidden = name === "home";
    $("help").hidden = name === "game";
  }, deal2 = function(m) {
    if (m === "duo") return { teams: [team(), team()] };
    if (m === "easy") return { teams: [team(), FIRST], snacks: 8 };
    if (m === "tricky") return { teams: [team(), found()] };
    const s = STOPS[stop];
    return { teams: [team(), s.rivals], snacks: s.snacks, fresh: stop === trip && trip ? STOPS[trip - 1].prize : null };
  }, start2 = function(m, saved) {
    if (!saved) {
      starter = m === "duo" ? duoFirst = 1 - duoFirst : 0;
      place = Math.floor(Math.random() * Math.min(6, 1 + Math.floor(trip / 3)));
    }
    match++;
    mode = m;
    g = saved || Zoo.newGame(deal2(m));
    if (!saved) {
      g.turn = starter;
      if (m === "trip") g.sides[1].snacks = Math.max(4, g.max - ease());
    }
    busy = false;
    go22("game");
    drawAll2();
    next();
  }, stopMatch2 = function() {
    match++;
    g = null;
    busy = false;
    clearTimeout(idle);
    $("point").hidden = true;
  }, home2 = function() {
    stopMatch2();
    go22("home");
    drawHome2();
  }, map2 = function() {
    stopMatch2();
    go22("map");
    drawMap2();
  }, book2 = function() {
    stopMatch2();
    go22("book");
    drawBook2();
  }, drawHome2 = function() {
    const f = found();
    $("trip-pic").src = art(trip < STOPS.length ? STOPS[trip].prize : "trex");
    $("few").innerHTML = f.slice(-3).reverse().map((k) => `<img src="${art(k)}" alt="">`).join("");
    $("count").textContent = `My animals ${f.length}/${KINDS.length}`;
  }, drawMap2 = function() {
    $("places").innerHTML = ZOOS.map((z, i) => `<div class="place${i * 3 > trip ? " shut" : ""}"><b>${z.name}</b><div class="stops">${z.wins.map((k, j) => {
      const n = i * 3 + j, won = n < trip, now = n === trip;
      return `<button class="stop ${won ? "won" : now ? "next" : "no"}" data-n="${n}" ${won || now ? "" : "disabled"} aria-label="${won ? "Play again: " : now ? "Next: " : "Not yet: "}${won || now ? ANIMALS[k].name : "a surprise"}"><img src="${art(k)}" alt=""></button>`;
    }).join("")}</div></div>`).join("");
    [...$("places").children].forEach((p, i) => p.style.backgroundImage = url(`zoo-${ZOOS[i].id}`));
  }, drawBook2 = function() {
    const f = found();
    $("pages").innerHTML = [...FIRST, ...STOPS.map((s) => s.prize)].map((k) => f.includes(k) ? `<button class="page ${bench.includes(k) ? "off" : "on"}" data-k="${k}"><img src="${art(k)}" alt="">${ANIMALS[k].name}</button>` : `<div class="page no"><img src="${art(k)}" alt="">?</div>`).join("");
  }, confetti2 = function() {
    if (calm) return;
    for (let i = 0; i < 70; i++) {
      const b = document.createElement("div"), x = Math.random() * innerWidth, s = Math.random() * 90 - 45;
      b.className = "bit";
      b.style.background = ["#ffc83a", "#e8432e", "#5cc4f2", "#3fa34d", "#fff"][i % 5];
      document.body.append(b);
      b.animate([{ transform: `translate(${x}px,-30px)` }, { transform: `translate(${x + s}px,${innerHeight + 30}px) rotate(${s * 16}deg)` }], { duration: 1700 + Math.random() * 1700, delay: Math.random() * 500, fill: "backwards" }).onfinish = () => b.remove();
    }
  }, finish2 = function() {
    store.set("played", ++played);
    const won = mode === "duo" || g.winner === 0;
    let html;
    if (won) {
      confetti2();
      noise2("cheer", 0.8);
      ping(72, 76, 79, 84);
    } else ping(67, 64, 60);
    const buttons = (yes, no) => `<button class="go" id="again">${yes}</button><button class="go b" id="done">${no}</button>`, big = (k) => `<img class="big" src="${art(k)}" alt="">`;
    let again = () => start2(mode), done = home2;
    if (mode === "duo") html = `${big(g.winner ? "giraffe" : "lion")}<h2>${g.winner ? "Giraffe" : "Lion"} team wins!</h2><p>${starter ? "Lions" : "Giraffes"} go first next time.</p>${buttons("Play again", "Home")}`;
    else if (mode === "trip") {
      done = map2;
      if (!won) {
        losses++;
        html = `${big(STOPS[stop].prize)}<h2>So close!</h2><p>They ate your last snack. Try again?</p>${buttons("Try again", "Map")}`;
      } else {
        losses = 0;
        const k = STOPS[stop].prize, fresh = stop === trip;
        if (fresh) {
          store.set("trip", ++trip);
          setTimeout(() => noise2(k, 0.9), 900);
        }
        const more2 = trip < STOPS.length;
        again = () => {
          stop = Math.min(trip, STOPS.length - 1);
          if (more2) start2("trip");
          else book2();
        };
        html = `<h2>${more2 || !fresh ? "You win!" : "You did it!"}</h2>${fresh ? pairHtml(k) : big(k)}<p>${!fresh ? "What a great zoo!" : more2 ? `${ANIMALS[k].name} joins your team!` : "You found every animal!"}</p>${buttons(more2 ? "Next" : "My animals", "Map")}`;
      }
    } else html = `${big(won ? team().at(-1) : rival())}<h2>${won ? "You win!" : "So close!"}</h2><p>${won ? "What a great zoo!" : "They ate your last snack. Try again?"}</p>${buttons("Play again", "Home")}`;
    $("box").innerHTML = html;
    $("pop").hidden = false;
    if (html.includes('class="demo"')) demo(STOPS[stop].prize);
    $("again").onclick = again;
    $("done").onclick = done;
  }, drop2 = function(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (!d.on || !d.c.isConnected) return;
    d.c.classList.remove("drag");
    const s = e.type === "pointerup" ? spotAt(e.clientX, e.clientY) : -1;
    if (s >= 0 && human()) return move(d.i, s);
    d.c.style.transform = "";
    document.querySelectorAll(".over").forEach((x) => x.classList.remove("over"));
    helper2();
  };
  var noise = noise2, note = note2, music = music2, showSound = showSound2, snacks = snacks2, putAnimal = putAnimal2, drawHand = drawHand2, drawAll = drawAll2, go = go3, word = word2, flySnack = flySnack2, pick = pick2, turnCue = turnCue2, ask = ask2, helper = helper2, pickOff = pickOff2, go2 = go22, deal = deal2, start = start2, stopMatch = stopMatch2, home = home2, map = map2, book = book2, drawHome = drawHome2, drawMap = drawMap2, drawBook = drawBook2, confetti = confetti2, finish = finish2, drop = drop2;
  const FILES = {
    "art/chameleon.webp": "a/09aef5440e9e.webp",
    "art/cover-tall.webp": "a/7e1d04ea81be.webp",
    "art/cover.webp": "a/890f9cedb4c4.webp",
    "art/elephant.webp": "a/142a42bced84.webp",
    "art/fox.webp": "a/b4f94d49f750.webp",
    "art/giraffe.webp": "a/a4f50fc8cb83.webp",
    "art/gorilla.webp": "a/28e6ebf4b679.webp",
    "art/hedgehog.webp": "a/f3d44c1f77db.webp",
    "art/hippo.webp": "a/4103f8e4f869.webp",
    "art/lion.webp": "a/5a2e8f43905f.webp",
    "art/longneck.webp": "a/6b2a1292366f.webp",
    "art/meerkat.webp": "a/817984a893a2.webp",
    "art/monkey.webp": "a/fffc854f271f.webp",
    "art/octopus.webp": "a/227d2410f7ef.webp",
    "art/panda.webp": "a/a0c3b9b49e69.webp",
    "art/penguin.webp": "a/8fee97cf74c9.webp",
    "art/polarbear.webp": "a/f8d2368b548c.webp",
    "art/rhino.webp": "a/59799bf0a7b6.webp",
    "art/shark.webp": "a/d1b8d24fbcde.webp",
    "art/skunk.webp": "a/78fdf5e305ae.webp",
    "art/sloth.webp": "a/763fb71b4722.webp",
    "art/tiger.webp": "a/a36e299abdb4.webp",
    "art/trex.webp": "a/e08917d31b39.webp",
    "art/triceratops.webp": "a/5237559aa8b6.webp",
    "art/turtle.webp": "a/49d7b18182cc.webp",
    "art/walrus.webp": "a/aa672a3eaac0.webp",
    "art/wolf.webp": "a/28529ab58a58.webp",
    "art/zebra.webp": "a/876ac461ee85.webp",
    "art/zoo-dino.webp": "a/966b7cfa2f49.webp",
    "art/zoo-grass.webp": "a/9d40f867f293.webp",
    "art/zoo-jungle.webp": "a/93f376a6fd55.webp",
    "art/zoo-night.webp": "a/121a9e33de7e.webp",
    "art/zoo-ocean.webp": "a/81e6f0518590.webp",
    "art/zoo-snow.webp": "a/3de1edc3e84e.webp",
    "sounds/chameleon.mp3": "a/1b276907a2b7.mp3",
    "sounds/cheer.mp3": "a/43b6355074d3.mp3",
    "sounds/crunch.mp3": "a/4bff8c92431e.mp3",
    "sounds/crunch2.mp3": "a/ca5c9947d3fd.mp3",
    "sounds/elephant.mp3": "a/a7a1a26f339f.mp3",
    "sounds/fox.mp3": "a/4729898ab012.mp3",
    "sounds/gorilla.mp3": "a/b18a05718078.mp3",
    "sounds/hedgehog.mp3": "a/75c3fac5f275.mp3",
    "sounds/hippo.mp3": "a/8c1db4db3e39.mp3",
    "sounds/ice.mp3": "a/0b6cbc0e2573.mp3",
    "sounds/lion.mp3": "a/e45a4cbc0267.mp3",
    "sounds/longneck.mp3": "a/932a9eff4557.mp3",
    "sounds/monkey.mp3": "a/347dce48c7dd.mp3",
    "sounds/octopus.mp3": "a/ef10ed351e80.mp3",
    "sounds/penguin.mp3": "a/0f438f3d839e.mp3",
    "sounds/polarbear.mp3": "a/d7ff01575d3e.mp3",
    "sounds/rhino.mp3": "a/069e4e85f582.mp3",
    "sounds/shark.mp3": "a/375d07849804.mp3",
    "sounds/shell.mp3": "a/11c3dbc96cda.mp3",
    "sounds/skunk.mp3": "a/ee992c4ec8ac.mp3",
    "sounds/sloth.mp3": "a/fe5d9e0f3d01.mp3",
    "sounds/tiger.mp3": "a/be2efd7d956c.mp3",
    "sounds/trex.mp3": "a/b438344ee247.mp3",
    "sounds/triceratops.mp3": "a/cf841a331ac8.mp3",
    "sounds/turtle.mp3": "a/a744add669d2.mp3",
    "sounds/walrus.mp3": "a/d5f176e04677.mp3",
    "sounds/wolf.mp3": "a/9552a103ee77.mp3",
    "sounds/zebra.mp3": "a/0475b26a5463.mp3"
  };
  const file = (p) => FILES && FILES[p] || p, art = (k) => file(`art/${k}.webp`);
  const $ = (id) => document.getElementById(id), { ANIMALS, SPOTS, ZOOS, STOPS, FIRST } = Zoo, KINDS = Object.keys(ANIMALS);
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const MELON = '<svg viewBox="0 0 48 34"><path d="M2 4h44a22 28 0 0 1-44 0z" fill="#2f8f3e"/><path d="M5.500 4h37a18.500 24 0 0 1-37 0z" fill="#e9f7c6"/><path d="M8.500 4h31a15.500 20.500 0 0 1-31 0z" fill="#f2453d"/><path d="M17 9v4M24 13v4M31 9v4" stroke="#3b2313" stroke-width="2.600" stroke-linecap="round"/></svg>';
  const store = { get(k, d) {
    var _a;
    try {
      return (_a = JSON.parse(localStorage.getItem("zoo." + k))) != null ? _a : d;
    } catch {
      return d;
    }
  }, set(k, v) {
    try {
      localStorage.setItem("zoo." + k, JSON.stringify(v));
    } catch {
    }
  } };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let g = null, mode = "easy", busy = false, picked = -1, starter = 0, duoFirst = 1, match = 0, idle = 0;
  let sound = store.get("sound", true), played = store.get("played", 0);
  let trip = store.get("trip", 0), bench = store.get("bench", []), stop = 0, losses = 0, screen = "home";
  const found = () => [...FIRST, ...STOPS.slice(0, trip).map((s) => s.prize)], team = () => found().filter((k) => !bench.includes(k));
  const CLIPS = ["chameleon", "cheer", "crunch", "crunch2", "elephant", "fox", "gorilla", "hedgehog", "hippo", "ice", "lion", "longneck", "monkey", "octopus", "penguin", "polarbear", "rhino", "shark", "shell", "skunk", "sloth", "tiger", "trex", "triceratops", "turtle", "walrus", "wolf", "zebra"];
  let ctx, fx, tune;
  const clips = {};
  const bytes = async (u) => u.startsWith("data:") ? Uint8Array.from(atob(u.split(",")[1]), (c) => c.charCodeAt(0)).buffer : (await fetch(u)).arrayBuffer();
  async function wake() {
    if (ctx) {
      if (ctx.state !== "running") ctx.resume().catch(() => {
      });
      return;
    }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ctx = new C();
    fx = ctx.createGain();
    fx.connect(ctx.destination);
    tune = ctx.createGain();
    tune.gain.value = 0.13;
    tune.connect(fx);
    fx.gain.value = sound ? 1 : 0;
    ctx.resume().catch(() => {
    });
    music2();
    for (const n of CLIPS)
      bytes(file(`sounds/${n}.mp3`)).then((b) => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).then((b) => clips[n] = b).catch(() => {
      });
  }
  const hz = (m) => 440 * 2 ** ((m - 69) / 12), ping = (...ms) => ctx && ms.forEach((m, i) => note2(hz(m), ctx.currentTime + i * 0.09, 0.22, 0.35, fx));
  const eatSound = () => noise2(Math.random() < 0.5 ? "crunch" : "crunch2", 0.8);
  $("sound").onclick = () => {
    sound = !sound;
    store.set("sound", sound);
    showSound2();
  };
  addEventListener("pointerdown", wake, true);
  addEventListener("pointerup", wake, true);
  addEventListener("keydown", wake, true);
  document.addEventListener("visibilitychange", () => {
    if (ctx) document.hidden ? ctx.suspend() : ctx.resume();
  });
  const spotEl = (who, i) => $("row" + who).children[i], animalEl = (who, i) => spotEl(who, i).querySelector(".animal");
  const ARROW = '<svg viewBox="0 0 48 34" fill="none" stroke="#3b2313" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 29C8 4 34 2 41 22"/><path d="M31 20l10 5 4-11"/></svg>';
  const FLAKE = '<svg viewBox="0 0 48 48" stroke="#2b8fd0" stroke-width="5" stroke-linecap="round"><path d="M24 5v38M7.500 14.500l33 19M40.500 14.500l-33 19M18 8l6 6 6-6M18 40l6-6 6 6"/></svg>';
  const BLOT = '<svg viewBox="0 0 48 48"><path d="M24 4c5 0 5 7 9 8s9-3 11 1-4 7-3 11 6 6 3 10-8 0-11 3-3 8-8 8-5-6-9-8-9 2-11-2 3-7 2-11-6-6-3-11 8 0 11-2 4-7 9-7z" fill="#33265f"/></svg>';
  const SHELL = '<svg viewBox="0 0 48 48"><path d="M24 3 6 9v14c0 11 8 18 18 22 10-4 18-11 18-22V9z" fill="#3fa34d" stroke="#fff" stroke-width="3.500"/><path d="M24 11v25M13 21h22" stroke="#d6f5a8" stroke-width="4"/></svg>';
  const CLOUD = '<svg viewBox="0 0 48 40"><path d="M12 34a9 9 0 0 1-1-18 12 12 0 0 1 23-3 10 10 0 0 1 3 21z" fill="#a6d64b" stroke="#5d8a1c" stroke-width="3"/><path d="M17 25c3-4 5 4 8 0s5 4 8 0" fill="none" stroke="#5d8a1c" stroke-width="3" stroke-linecap="round"/></svg>';
  const SPIKE = '<svg viewBox="0 0 48 34"><path d="M3 31 10 8l6 14L24 3l8 19 6-14 7 23z" fill="#7b4a2c" stroke="#3b2313" stroke-width="2.500" stroke-linejoin="round"/></svg>';
  const over = (how) => `<div class="over ${how}">${how === "ice" ? FLAKE : BLOT}</div>`;
  const less = (n) => `<s>-${n}</s>`, more = '<s class="up">+1</s>', pal = (k) => `<img src="${art(k)}" alt="">`;
  const CUE = {
    lion: () => less(1).repeat(3),
    trex: () => less(1).repeat(3),
    giraffe: () => ARROW + MELON,
    longneck: () => ARROW + MELON,
    panda: () => "<u>+1</u>" + MELON,
    zebra: () => MELON + MELON,
    shark: () => MELON + MELON,
    monkey: () => '<svg viewBox="0 0 24 34"><path d="M15 2 3 19h8l-3 13 13-18h-8z" fill="#ffb81c" stroke="#3b2313" stroke-width="2.500" stroke-linejoin="round"/></svg>' + MELON,
    fox: () => MELON + "<u>+1</u>",
    penguin: () => pal("penguin") + "<u>+</u>" + pal("penguin"),
    meerkat: () => pal("meerkat").repeat(3),
    rhino: () => less(2),
    triceratops: () => less(2),
    sloth: () => [2, 3, 4].map((n, i) => `<s style="scale:${0.8 + i * 0.2}">${n}</s>`).join(""),
    chameleon: () => "<s>5</s><u>=</u><s>5</s>",
    gorilla: () => pal("monkey") + more + pal("tiger") + more,
    wolf: () => pal("tiger") + "<u>=</u>" + more,
    polarbear: () => FLAKE,
    turtle: () => SHELL,
    octopus: () => BLOT.repeat(3),
    hedgehog: () => SPIKE + less(2),
    skunk: () => CLOUD
  };
  const cue = (k) => CUE[k] ? CUE[k]() : "";
  const cardHtml = (k) => `<img src="${art(k)}" alt=""><b${ANIMALS[k].name.length > 9 ? ' style="font-size:calc(var(--h)*.13);line-height:calc(var(--h)*.178)"' : ""}>${ANIMALS[k].name}</b><div class="cue">${cue(k)}</div><span>${ANIMALS[k].does}</span><div class="n">${ANIMALS[k].power}</div>`;
  const url = (k) => `url("${new URL(art(k), location)}")`, rival = () => mode === "trip" ? STOPS[stop].prize : mode === "duo" ? "giraffe" : mode === "easy" ? "monkey" : "tiger";
  let place = 0;
  const strong = [{}, { 1: "zebra" }, [["run", 0, 1], ["num", 0, 1, -3], ["out", 1, 1]]], scare = [{}, { 0: "tiger", 1: "elephant", 2: "zebra" }, [["big", 0, 1], ["num", 1, 0, -1, 1], ["num", 1, 2, -1, 1], ["num", 1, 1, -1]]], reach = [{}, { 1: "tiger" }, [["far", 0, 1], ["bite", 0, 1, 1]]], push = [{}, { 1: "elephant" }, [["run", 0, 1], ["num", 1, 1, -2]]];
  const stopAll = (how) => [{}, how === "ice" ? { 1: "elephant" } : { 0: "tiger", 1: "elephant", 2: "zebra" }, [...(how === "ice" ? [1] : [0, 2, 1]).map((i) => ["cover", 1, i, how, i !== 1]), ["wait"], ...(how === "ice" ? [1] : [0, 2, 1]).map((i) => ["free", 1, i, 0, i !== 1])]];
  const DEMO = {
    elephant: strong,
    tiger: strong,
    hippo: strong,
    walrus: strong,
    lion: scare,
    trex: scare,
    giraffe: reach,
    longneck: reach,
    rhino: push,
    triceratops: push,
    polarbear: stopAll("ice"),
    octopus: stopAll("ink"),
    panda: [{}, {}, [["gift", 0, 1], ["run", 0, 1], ["bite", 0, 1, 1]]],
    zebra: [{}, {}, [["run", 0, 1], ["bite", 0, 1, 1], ["run", 0, 1], ["bite", 0, 1, 1]]],
    shark: [{}, {}, [["run", 0, 1], ["bite", 0, 1, 2]]],
    monkey: [{}, { 1: "tiger" }, [["far", 0, 1], ["bite", 0, 1, 1]]],
    fox: [{}, { 1: "tiger" }, [["far", 0, 1], ["bite", 0, 1, 1], ["gift", 0, 1]]],
    penguin: [{}, {}, [["come", 0, 0, "penguin"]]],
    meerkat: [{}, {}, [["come", 0, 0, "meerkat", 1], ["come", 0, 2, "meerkat"]]],
    sloth: [{}, {}, [["wait"], ["num", 0, 1, 1], ["wait"], ["num", 0, 1, 1], ["wait"], ["num", 0, 1, 1]]],
    chameleon: [{}, { 1: "elephant" }, [["big", 1, 1], ["num", 0, 1, 5]]],
    gorilla: [{ 0: "monkey", 2: "tiger" }, {}, [["big", 0, 1], ["num", 0, 0, 1, 1], ["num", 0, 2, 1]]],
    wolf: [{ 0: "monkey", 2: "tiger" }, {}, [["big", 0, 0], ["num", 0, 1, 1], ["big", 0, 2], ["num", 0, 1, 1]]],
    turtle: [{}, { 1: "tiger" }, [["run", 1, 1], ["pop", 0, 1, "SHELL"], ["bare", 0, 1], ["wait"], ["run", 1, 1], ["out", 0, 1]]],
    hedgehog: [{}, { 1: "elephant" }, [["run", 1, 1], ["pop", 0, 1, "SPIKE"], ["num", 1, 1, -4, 1], ["out", 0, 1]]],
    skunk: [{}, { 1: "elephant" }, [["pop", 1, 1, "CLOUD", 1], ["out", 1, 1]]]
  };
  const pairHtml = (k) => `<div class="pair"><div class="card">${cardHtml(k)}</div><div class="demo" aria-hidden="true">${'<div class="mini"></div>'.repeat(6)}</div></div>`;
  async function demo(k) {
    const root = $("box").querySelector(".demo"), at = (side, i) => root.children[(side ? 0 : 3) + i], live = () => root.isConnected && !$("pop").hidden, who = (side, i) => at(side, i).firstElementChild, rest = (ms) => new Promise((r) => setTimeout(r, ms));
    const move2 = (el, frames, ms) => el ? el.animate(frames, { duration: calm ? 1 : ms, easing: "ease-in-out" }).finished.catch(() => {
    }) : 0, grow = (el) => move2(el, [{ transform: "none" }, { transform: "scale(1.35)", offset: 0.4 }, { transform: "none" }], 520);
    const put = (side, i, kind) => {
      at(side, i).innerHTML = `<div><img src="${art(kind)}" alt=""><div class="n">${ANIMALS[kind].power}</div>${kind === "turtle" ? `<div class="badge">${SHELL}</div>` : ""}</div>`;
      return who(side, i);
    };
    const come = (side, i, kind) => move2(put(side, i, kind), [{ transform: "translateY(60%) scale(.3)", opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: 0.7 }, { transform: "none" }], 420);
    const [friends, rivals, steps] = DEMO[k];
    const act = async ([what, side, i, v]) => {
      var _a, _b;
      const el = side === void 0 ? null : who(side, i), to = side ? 1 : -1;
      if (what === "wait") return rest(450);
      if (what === "come") return come(side, i, v);
      if (!el) return;
      if (what === "run" || what === "far") {
        el.parentElement.style.zIndex = 3;
        await move2(el, [{ transform: "none" }, { transform: `translateY(${to * (what === "far" ? 135 : 75)}%)`, offset: 0.5 }, { transform: "none" }], what === "far" ? 800 : 560);
        el.parentElement.style.zIndex = "";
      } else if (what === "big") await grow(el);
      else if (what === "num") {
        const n = el.querySelector(".n");
        n.textContent = Math.max(0, +n.textContent + v);
        await Promise.all([grow(n), v < 0 ? shake(el) : 0]);
      } else if (what === "out") {
        await move2(el, [{ transform: "none", opacity: 1 }, { transform: `translateY(${side ? -60 : 60}%) scale(.3)`, opacity: 0 }], 380);
        el.remove();
      } else if (what === "cover") {
        el.insertAdjacentHTML("beforeend", over(v));
        await grow(el.lastElementChild);
      } else if (what === "free") {
        await shake(el);
        (_a = el.querySelector(".over")) == null ? void 0 : _a.remove();
      } else if (what === "bare") (_b = el.querySelector(".badge")) == null ? void 0 : _b.remove();
      else if (what === "pop") await puff(at(side, i), { SHELL, SPIKE, CLOUD }[v], 800);
      else {
        const m = document.createElement("div"), eat = what === "bite";
        m.className = "bite";
        m.innerHTML = eat ? MELON.repeat(v) : `<u style="text-decoration:none;font:400 20px/1 Lilita One">+1</u>${MELON}`;
        at(side, i).append(m);
        await move2(m, eat ? [{ transform: "translateY(-190%)" }, { transform: "none", offset: 0.7 }, { transform: "scale(.2)", opacity: 0 }] : [{ transform: "scale(.3)" }, { transform: "translateY(20%) scale(1.2)", offset: 0.4 }, { transform: "translateY(20%)" }], 850);
        m.remove();
      }
    };
    while (live()) {
      [...root.children].forEach((c) => c.replaceChildren());
      Object.entries(friends).forEach(([i, x]) => put(0, +i, x));
      Object.entries(rivals).forEach(([i, x]) => put(1, +i, x));
      await rest(500);
      await come(0, 1, k);
      await rest(350);
      for (const s of steps) {
        if (!live()) return;
        const p = act(s);
        if (!s[4]) {
          await p;
          await rest(160);
        }
      }
      if (calm) return;
      await rest(1300);
    }
  }
  const tell = (t) => $("say").textContent = t;
  const thud = () => {
    if (ctx) {
      note2(95, ctx.currentTime, 0.9, 0.22, fx);
      note2(140, ctx.currentTime, 0.5, 0.12, fx);
    }
  };
  const mid = (el) => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const shake = (el) => go3(el, [0, -7, 7, -5, 5, 0].map((x) => ({ transform: `translateX(${x}px)` })), 300);
  async function leave(who, i) {
    const a = animalEl(who, i);
    if (a) {
      await go3(a, [{ transform: "none", opacity: 1 }, { transform: `translateY(${who ? -50 : 50}px) scale(.3) rotate(25deg)`, opacity: 0 }], 330, { fill: "forwards" });
      a.remove();
    }
  }
  const number = (who, i, n) => {
    const a = animalEl(who, i);
    if (a) a.querySelector(".n").textContent = n;
  };
  const animalOf = (e) => {
    var _a;
    const i = (_a = animalEl(e.who, e.spot)) == null ? void 0 : _a.querySelector("img");
    return i && Object.keys(ANIMALS).find((k) => ANIMALS[k].name === i.alt);
  };
  const puff = (el, svg, ms = 900) => {
    const d = document.createElement("div");
    d.className = "over";
    d.style.position = "absolute";
    d.style.inset = "-12%";
    d.style.zIndex = 9;
    d.innerHTML = svg;
    el.append(d);
    return go3(d, [{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: 0.35 }, { transform: "scale(1.35)", opacity: 0 }], ms).then(() => d.remove());
  };
  const pop = (el) => go3(el, [{ transform: "none" }, { transform: "scale(1.7)", offset: 0.4 }, { transform: "none" }], 500);
  async function show(e) {
    const foe = 1 - e.who, dir = e.who ? 1 : -1, a = e.spot !== void 0 && animalEl(e.who, e.spot);
    if (e.t === "place") {
      const d = putAnimal2(e.who, e.spot, e.animal);
      ping(67, 72);
      if (!["lion", "trex"].includes(e.animal.kind)) noise2(e.animal.kind, 0.75);
      await go3(d, [{ transform: `translateY(${-dir * 60}px) scale(.4)`, opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: 0.7 }, { transform: "none" }], 380);
      await wait(150);
    } else if (e.t === "home") await leave(e.side, e.spot);
    else if (e.t === "roar") {
      noise2(animalOf(e) || "lion", 1);
      word2("ROAR!", a);
      go3(a, [{ transform: "none" }, { transform: "scale(1.35)", offset: 0.3 }, { transform: "scale(1.3) rotate(4deg)", offset: 0.5 }, { transform: "scale(1.3) rotate(-4deg)", offset: 0.7 }, { transform: "none" }], 800);
      await wait(350);
      await Promise.all(e.hit.map(async (h) => {
        number(foe, h.spot, h.power);
        await shake(animalEl(foe, h.spot));
        if (!h.power) await leave(foe, h.spot);
      }));
      await wait(450);
    } else if (e.t === "charge") {
      a.parentElement.style.zIndex = 5;
      const run = go3(a, [{ transform: "none" }, { transform: `translateY(${-dir * 22}px)`, offset: 0.35 }, { transform: `translateY(${a.offsetHeight * 0.8 * dir}px) scale(1.12)`, offset: 0.6 }, { transform: "none" }], 760);
      await wait(calm ? 0 : 430);
      word2("CHARGE!", a);
      thud();
      await Promise.all(e.hit.map(async (h) => {
        number(foe, h.spot, h.power);
        await shake(animalEl(foe, h.spot));
        if (!h.power) await leave(foe, h.spot);
      }));
      await run;
      a.parentElement.style.zIndex = "";
      await wait(200);
    } else if (e.t === "grow") {
      if (animalOf(e) === "wolf" && e.up[0].spot === e.spot) [0, 1, 2].forEach((i) => i !== e.spot && animalEl(e.who, i) && pop(animalEl(e.who, i).querySelector("img")));
      ping(72, 77, 81);
      await Promise.all(e.up.map((u) => {
        number(e.who, u.spot, u.power);
        const el = animalEl(e.who, u.spot);
        return el && Promise.all([pop(el.querySelector(".n")), go3(el, [{ transform: "none" }, { transform: "scale(1.12)", offset: 0.4 }, { transform: "none" }], 500)]);
      }));
      await wait(200);
    } else if (e.t === "still") {
      noise2(e.how === "ice" ? "ice" : "octopus", 0.9);
      word2(e.how === "ice" ? "Brrr!" : "Splat!", a);
      await Promise.all(e.hit.map((i) => {
        var _a;
        const el = animalEl(foe, i);
        if (!el) return;
        (_a = el.querySelector(".over")) == null ? void 0 : _a.remove();
        el.insertAdjacentHTML("beforeend", over(e.how));
        return Promise.all([go3(el.lastElementChild, [{ transform: "scale(.1)", opacity: 0 }, { transform: "none", opacity: 1 }], 350), shake(el)]);
      }));
      await wait(400);
    } else if (e.t === "wake") {
      if (a) {
        await shake(a);
        const o = a.querySelector(".over");
        if (o) {
          ping(60, 67);
          await go3(o, [{ opacity: 1 }, { transform: "scale(1.4)", opacity: 0 }], 300);
          o.remove();
        }
        await wait(120);
      }
    } else if (e.t === "stink") {
      word2("Pee-yew!", a);
      const b = animalEl(foe, e.spot);
      if (b) {
        await Promise.all([puff(b.parentElement, CLOUD, 1e3), wait(calm ? 0 : 450).then(() => leave(foe, e.spot))]);
      }
      await wait(200);
    } else if (e.t === "gift") {
      await flySnack2(a, $("snacks" + e.who).children[e.left - 1]);
      snacks2(e.who, e.left);
      ping(76, 79, 84);
      await wait(150);
    } else if (e.t === "eat") {
      const slice = $("snacks" + foe).children[e.left], up = a.offsetHeight * (e.over ? 1.05 : 0.8) * dir;
      if (e.over) word2("Reach!", a);
      a.style.zIndex = 5;
      a.parentElement.style.zIndex = 5;
      const run = go3(a, [{ transform: "none" }, { transform: `translateY(${up}px) scale(1.08)`, offset: 0.45 }, { transform: "none" }], e.over ? 820 : 640);
      await wait(calm ? 0 : 230);
      slice.classList.add("gone");
      await flySnack2(slice, a);
      eatSound();
      snacks2(foe, e.left);
      await run;
      a.style.zIndex = a.parentElement.style.zIndex = "";
    } else if (e.t === "bump") {
      const b = animalEl(foe, e.spot);
      [a, b].forEach((x) => go3(x.querySelector(".n"), [{ transform: "none" }, { transform: "scale(1.6)", offset: 0.4 }, { transform: "scale(1.6)", offset: 0.75 }, { transform: "none" }], played < 1 ? 1e3 : 650));
      await wait(calm ? 0 : played < 1 ? 550 : 250);
      const d = a.offsetHeight * 0.45 * dir, up = $("row" + e.who);
      up.style.zIndex = 4;
      const run = go3(a, [{ transform: "none" }, { transform: `translateY(${-d * 0.35}px)`, offset: 0.3 }, { transform: `translateY(${d}px) scale(1.05)`, offset: 0.55 }, { transform: "none" }], 620);
      await wait(calm ? 0 : 330);
      word2("Bump!", b);
      thud();
      number(e.who, e.spot, e.mine);
      number(foe, e.spot, e.theirs);
      [a, b].forEach((x, i) => {
        var _a;
        if (e.shell[i]) {
          (_a = x.querySelector(".badge")) == null ? void 0 : _a.remove();
          puff(x.parentElement, SHELL, 800);
          noise2("shell", 0.8);
        }
      });
      if (e.spiky) puff(b.parentElement, SPIKE, 700);
      await Promise.all([run, shake(b)]);
      await Promise.all([e.mine ? 0 : leave(e.who, e.spot), e.theirs ? 0 : leave(foe, e.spot)]);
      up.style.zIndex = "";
    }
  }
  const human = () => g && !busy && g.winner === null && (mode === "duo" || g.turn === 0);
  async function move(card, spot) {
    const id = match;
    busy = true;
    clearTimeout(idle);
    $("point").hidden = true;
    pickOff2();
    const who = g.turn, kind = g.sides[who].hand[card], before = g.sides[who].hand.slice();
    before.splice(card, 1);
    const c = $("cards").children[card];
    if (c && (mode === "duo" || who === 0)) c.style.visibility = "hidden";
    $("cards").classList.add("wait");
    tell(who && mode !== "duo" ? `They play ${ANIMALS[kind].name}!` : `Go, ${ANIMALS[kind].name}!`);
    const events = Zoo.play(g, card, spot);
    for (const e of events) {
      if (id !== match) return;
      try {
        await show(e);
      } catch (x) {
        console.error(x);
      }
    }
    if (id !== match) return;
    await wait(250);
    if (id !== match) return;
    busy = false;
    if (g.winner !== null) return finish2();
    next();
  }
  async function next() {
    turnCue2();
    if (mode === "duo" || g.turn === 0) return ask2();
    const id = match;
    busy = true;
    drawHand2();
    tell("Their turn…");
    await wait(750);
    if (id !== match) return;
    const m = Zoo.choose(g, mode === "easy" ? 1 : mode === "trip" ? 1 - Math.max(0, STOPS[stop].clever - ease() * 0.2) : 0.15);
    move(m.card, m.spot);
  }
  const SCREENS = ["home", "map", "book", "game"];
  const ease = () => Math.min(3, Math.max(0, losses - 1));
  $("places").onclick = (e) => {
    const b = e.target.closest(".stop");
    if (!b || b.disabled) return;
    if (+b.dataset.n !== stop) losses = 0;
    stop = +b.dataset.n;
    start2("trip");
  };
  $("pages").onclick = (e) => {
    var _a;
    const k = (_a = e.target.closest(".page")) == null ? void 0 : _a.dataset.k;
    if (!k) return;
    noise2(k, 0.8);
    const on = !bench.includes(k), last = on && team().length <= 6;
    $("box").innerHTML = `${pairHtml(k)}<p>${on ? "On your team!" : "Having a rest. Zzz"}</p><button class="go${on ? "" : " b"}" id="ok">OK</button>${last ? "" : `<button class="go${on ? " b" : ""}" id="swap">${on ? "Rest" : "Join team"}</button>`}`;
    $("pop").hidden = false;
    demo(k);
    $("ok").onclick = () => $("pop").hidden = true;
    if (!last) $("swap").onclick = () => {
      bench = on ? [...bench, k] : bench.filter((x) => x !== k);
      store.set("bench", bench);
      $("pop").hidden = true;
      drawBook2();
    };
  };
  $("help").onclick = $("help2").onclick = () => {
    const pic = (k) => `<img src="${art(k)}" alt="">`;
    $("box").innerHTML = `<h2>How to play</h2><div class="step"><i>${pic("lion")}</i>Pick an animal and put it on a spot.</div><div class="step"><i>${pic("zebra")}${MELON}</i>Nobody in the way? It eats a snack!</div><div class="step"><i>${pic("elephant")}${pic("tiger")}</i>Somebody there? Bump! The bigger number stays.</div><div class="step"><i>${pic("giraffe")}${MELON}</i>Eat all their snacks to win.</div><button class="go" id="ok">Got it!</button>`;
    $("pop").hidden = false;
    clearTimeout(idle);
    $("point").hidden = true;
    $("ok").onclick = () => {
      $("pop").hidden = true;
      helper2();
    };
  };
  $("quick").onclick = () => {
    $("box").innerHTML = `<h2>Quick game</h2><div class="picks"><button class="pick" id="easy"><i><img src="${art("monkey")}" alt=""></i><b>Easy <em>★</em></b></button><button class="pick" id="tricky"><i><img src="${art("tiger")}" alt=""></i><b>Tricky <em>★★</em></b></button></div><button class="go b" id="ok">Back</button>`;
    $("pop").hidden = false;
    $("easy").onclick = () => start2("easy");
    $("tricky").onclick = () => start2("tricky");
    $("ok").onclick = () => $("pop").hidden = true;
  };
  $("trip").onclick = map2;
  $("open-book").onclick = book2;
  $("duo").onclick = () => start2("duo");
  $("out").onclick = () => screen === "game" && mode === "trip" ? map2() : home2();
  let drag = null;
  const spotAt = (x, y) => {
    if (picked < 0) return -1;
    const near = Zoo.openSpots(g).map((i) => {
      const [a, b] = mid(spotEl(g.turn, i));
      return [Math.hypot(a - x, b - y), i];
    }).sort((p, q) => p[0] - q[0])[0];
    return near && near[0] < spotEl(g.turn, 0).offsetWidth * 0.95 ? near[1] : -1;
  };
  $("cards").addEventListener("pointerdown", (e) => {
    const c = e.target.closest(".card");
    if (!c || !human() || drag) return;
    const i = +c.dataset.i;
    if (picked !== i) pick2(i);
    drag = { c, i, id: e.pointerId, x: e.clientX, y: e.clientY, on: false };
  });
  addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on && Math.hypot(dx, dy) < 10) return;
    if (!drag.on) {
      drag.on = true;
      drag.c.classList.add("drag");
      clearTimeout(idle);
      $("point").hidden = true;
    }
    drag.c.style.transform = `translate(${dx}px,${dy}px) scale(.85)`;
    const s = spotAt(e.clientX, e.clientY);
    [...$("row" + g.turn).children].forEach((el, i) => el.classList.toggle("over", i === s));
  });
  addEventListener("pointerup", drop2);
  addEventListener("pointercancel", drop2);
  $("cards").addEventListener("click", (e) => {
    const c = e.target.closest(".card");
    if (c && e.detail === 0 && human()) pick2(+c.dataset.i);
  });
  document.querySelector(".field").addEventListener("click", (e) => {
    if (!human() || picked < 0) return;
    const s = spotAt(e.clientX, e.clientY);
    if (s >= 0) move(picked, s);
  });
  addEventListener("keydown", (e) => {
    if (human() && picked >= 0 && "123".includes(e.key)) {
      const s = +e.key - 1;
      if (Zoo.openSpots(g).includes(s)) move(picked, s);
    }
  });
  addEventListener("resize", () => helper2());
  document.querySelectorAll("[data-art]").forEach((i) => i.src = art(i.dataset.art));
  $("home").style.setProperty("--wide", `url("${new URL(art("cover"), location)}")`);
  $("home").style.setProperty("--tall", `url("${new URL(art("cover-tall"), location)}")`);
  showSound2();
  drawHome2();
  const hot = window.claude && window.claude.hot, boot = (d) => {
    if (d && d.g && !g) {
      starter = d.starter;
      if (d.mode === "duo") duoFirst = starter;
      stop = d.stop || 0;
      losses = d.losses || 0;
      start2(d.mode, d.g);
    }
  };
  if (hot && hot.snapshot) {
    hot.snapshot(() => g && g.winner === null ? { g, mode, starter, stop, losses } : {});
    hot.ready ? hot.ready(boot) : boot(hot.data);
  }
}
