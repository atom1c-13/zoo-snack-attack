(function(root) {
  const ANIMALS = {
    elephant: { name: "Elephant", power: 6, does: "So big!" },
    lion: { name: "Lion", power: 5, does: "Scares them all!" },
    tiger: { name: "Tiger", power: 4, does: "Strong!" },
    giraffe: { name: "Giraffe", power: 3, does: "Reaches over" },
    panda: { name: "Panda", power: 3, does: "Brings a snack" },
    zebra: { name: "Zebra", power: 3, does: "Runs twice" },
    monkey: { name: "Monkey", power: 2, does: "Quick grab" },
    penguin: { name: "Penguin", power: 2, does: "Brings a friend" },
    // won on the trip
    hippo: { name: "Hippo", power: 5, does: "Huge!" },
    meerkat: { name: "Meerkat", power: 1, does: "Brings them all" },
    rhino: { name: "Rhino", power: 4, does: "Big charge!" },
    sloth: { name: "Sloth", power: 2, does: "Grows each turn" },
    chameleon: { name: "Chameleon", power: 1, does: "Copies a number" },
    gorilla: { name: "Gorilla", power: 3, does: "Friends get +1" },
    wolf: { name: "Wolf", power: 2, does: "+1 per friend" },
    walrus: { name: "Walrus", power: 5, does: "Big tusks!" },
    polarbear: { name: "Polar bear", power: 4, does: "Freezes one" },
    turtle: { name: "Turtle", power: 2, does: "Hard shell" },
    shark: { name: "Shark", power: 3, does: "Eats two" },
    octopus: { name: "Octopus", power: 2, does: "Inks them all" },
    hedgehog: { name: "Hedgehog", power: 2, does: "Ouch, prickly!" },
    fox: { name: "Fox", power: 2, does: "Steals a snack" },
    skunk: { name: "Skunk", power: 1, does: "Stinky! Go home" },
    triceratops: { name: "Triceratops", power: 5, does: "Big charge!" },
    longneck: { name: "Long neck", power: 5, does: "Reaches over" },
    trex: { name: "T. rex", power: 6, does: "Scares them all!" }
  };
  const FIRST = ["lion", "giraffe", "elephant", "tiger", "panda", "zebra", "monkey", "penguin"];
  const COPIES = { lion: 3, giraffe: 3, triceratops: 1, longneck: 1, trex: 1 };
  const SNACKS = 10, SPOTS = 3, HAND = 3;
  const ZOOS = [
    { id: "grass", name: "Grassland", wins: ["hippo", "meerkat", "rhino"], clever: [0, 0.1, 0.2], snacks: [6, 7, 8], home: ["zebra", "monkey", "giraffe", "penguin", "lion"] },
    { id: "jungle", name: "Jungle", wins: ["sloth", "chameleon", "gorilla"], clever: [0.2, 0.25, 0.35], snacks: [8, 8, 9], home: ["tiger", "monkey", "panda", "elephant"] },
    { id: "snow", name: "Snow", wins: ["wolf", "walrus", "polarbear"], clever: [0.3, 0.35, 0.45], snacks: [8, 9, 9], home: ["penguin", "panda", "tiger", "zebra"] },
    { id: "ocean", name: "Ocean", wins: ["turtle", "octopus", "shark"], clever: [0.3, 0.4, 0.45], snacks: [9, 9, 10], home: ["penguin", "walrus", "hippo", "zebra"] },
    { id: "night", name: "Night", wins: ["hedgehog", "fox", "skunk"], clever: [0.4, 0.45, 0.5], snacks: [9, 10, 10], home: ["wolf", "tiger", "sloth", "lion"] },
    { id: "dino", name: "Dinosaurs", wins: ["triceratops", "longneck", "trex"], clever: [0.45, 0.5, 0.55], snacks: [10, 10, 10], home: ["shark", "turtle", "sloth", "monkey", "penguin", "zebra"] }
  ];
  const STOPS = ZOOS.flatMap((z, zoo) => z.wins.map((prize, i) => ({ zoo, i, prize, clever: z.clever[i], snacks: z.snacks[i], rivals: [...z.wins.slice(0, i + 1), ...z.home] })));
  function deck(rng, team) {
    const d = team.flatMap((k) => Array(COPIES[k] || 2).fill(k));
    for (let i = d.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [d[i], d[j]] = [d[j], d[i]];
    }
    return d;
  }
  function newGame({ rng = Math.random, teams = [FIRST, FIRST], snacks = SNACKS, fresh = null } = {}) {
    const side = (team) => {
      const d = deck(rng, team), at = team === teams[0] && fresh ? d.indexOf(fresh) : -1;
      if (at > 0) d.unshift(d.splice(at, 1)[0]);
      return { snacks, team, spots: Array(SPOTS).fill(null), hand: d.splice(0, HAND), deck: d };
    };
    return { sides: teams.map(side), max: snacks, turn: 0, winner: null, nextId: 1 };
  }
  function openSpots(g, who = g.turn) {
    const all = [...Array(SPOTS).keys()], free = all.filter((i) => !g.sides[who].spots[i]);
    return free.length ? free : all;
  }
  function play(g, handIndex, spot, rng = Math.random) {
    const who = g.turn, me = g.sides[who], foe = g.sides[1 - who], out = [];
    const say = (t, more) => out.push({ t, who, ...more });
    const eat = (from, n = 1) => {
      for (; n > 0 && g.winner === null; n--) {
        foe.snacks--;
        say("eat", { spot: from, left: foe.snacks });
        if (!foe.snacks) g.winner = who;
      }
    };
    const gift = (from) => {
      if (me.snacks < g.max) {
        me.snacks++;
        say("gift", { spot: from, left: me.snacks });
      }
    };
    const put = (kind2, at) => {
      me.spots[at] = { id: g.nextId++, kind: kind2, power: ANIMALS[kind2].power };
      if (kind2 === "turtle") me.spots[at].shell = true;
      say("place", { spot: at, animal: { ...me.spots[at] } });
    };
    const hurt = (spots, n) => spots.filter((i) => foe.spots[i]).map((i) => {
      const a = foe.spots[i], power = a.power = Math.max(0, a.power - n);
      if (!power) foe.spots[i] = null;
      return { spot: i, power };
    });
    const grow = (list, n = 1) => {
      const up = list.filter((i) => me.spots[i]).map((i) => ({ spot: i, power: me.spots[i].power += n }));
      if (up.length) say("grow", { spot, up });
    };
    const nap = (spots, how) => {
      const hit = spots.filter((i) => foe.spots[i]);
      hit.forEach((i) => foe.spots[i].still = how);
      if (hit.length) say("still", { spot, hit, how });
    };
    const every = [...Array(SPOTS).keys()], kind = me.hand.splice(handIndex, 1)[0];
    const slow = every.filter((i) => i !== spot && me.spots[i] && me.spots[i].kind === "sloth");
    if (slow.length) grow(slow);
    if (me.spots[spot]) say("home", { side: who, spot });
    put(kind, spot);
    const others = every.filter((i) => i !== spot && me.spots[i]), across = foe.spots[spot];
    if (kind === "lion" || kind === "trex") say("roar", { spot, hit: hurt(every, 1) });
    else if (kind === "panda") gift(spot);
    else if (kind === "monkey") eat(spot);
    else if (kind === "fox") {
      eat(spot);
      if (g.winner === null) gift(spot);
    } else if (kind === "penguin") {
      const free = me.spots.indexOf(null);
      if (free >= 0) put(kind, free);
    } else if (kind === "meerkat") every.forEach((i) => {
      if (!me.spots[i]) put(kind, i);
    });
    else if (kind === "rhino" || kind === "triceratops") {
      if (across) say("charge", { spot, hit: hurt([spot], 2) });
    } else if (kind === "chameleon") {
      if (across && across.power > 1) grow([spot], across.power - 1);
    } else if (kind === "gorilla") grow(others);
    else if (kind === "wolf") {
      if (others.length) grow([spot], others.length);
    } else if (kind === "polarbear") nap([spot], "ice");
    else if (kind === "octopus") nap(every, "ink");
    else if (kind === "skunk" && across) {
      foe.spots[spot] = null;
      say("stink", { spot });
    }
    for (let i = 0; i < SPOTS && g.winner === null; i++) {
      if (me.spots[i] && me.spots[i].still) {
        delete me.spots[i].still;
        say("wake", { spot: i });
        continue;
      }
      const runs = me.spots[i] && me.spots[i].kind === "zebra" ? 2 : 1;
      for (let r = 0; r < runs && me.spots[i] && g.winner === null; r++) {
        const a = me.spots[i], b = foe.spots[i];
        if (!b || a.kind === "giraffe" || a.kind === "longneck") {
          const n = out.length;
          eat(i, a.kind === "shark" ? 2 : 1);
          if (b) out[n].over = true;
          continue;
        }
        const m = Math.min(a.power, b.power), safe = [a, b].map((x) => x.shell && delete x.shell);
        if (!safe[0]) a.power -= m;
        if (!safe[1]) b.power -= m;
        const spiky = [b, a].map((x) => x.kind === "hedgehog");
        if (spiky[0]) a.power = Math.max(0, a.power - 2);
        if (spiky[1]) b.power = Math.max(0, b.power - 2);
        say("bump", { spot: i, mine: a.power, theirs: b.power, shell: safe, spiky: spiky[0] || spiky[1] });
        if (!a.power) me.spots[i] = null;
        if (!b.power) foe.spots[i] = null;
      }
    }
    if (g.winner === null) {
      if (!me.deck.length) me.deck = deck(rng, me.team);
      me.hand.push(me.deck.shift());
      g.turn = 1 - who;
    }
    return out;
  }
  function score(g, who) {
    if (g.winner !== null) return g.winner === who ? 1e3 : -1e3;
    const [a, b] = [g.sides[who], g.sides[1 - who]], worth = (s) => s.spots.reduce((n, x) => n + (x ? 1.2 + x.power * 0.35 - (x.still ? 1 : 0) + (x.shell ? 0.8 : 0) + (x.kind === "sloth" || x.kind === "hedgehog" ? 0.6 : 0) : 0), 0);
    return a.snacks - b.snacks + worth(a) - worth(b);
  }
  function choose(g, sloppy = 0, rng = Math.random, only = -1) {
    const who = g.turn, moves = [];
    g.sides[who].hand.forEach((_, card) => (only < 0 || card === only) && openSpots(g).forEach((spot) => {
      const t = JSON.parse(JSON.stringify(g));
      play(t, card, spot, () => 0.5);
      moves.push({ card, spot, s: score(t, who) });
    }));
    if (rng() < sloppy) return moves[Math.floor(rng() * moves.length)];
    return moves.reduce((a, b) => b.s > a.s ? b : a);
  }
  function preview(g, card, spot) {
    const t = JSON.parse(JSON.stringify(g)), who = g.turn, kind = g.sides[who].hand[card], b = g.sides[1 - who].spots[spot], all = play(t, card, spot, () => 0.5), at = all.findIndex((e) => e.t === "bump" && e.spot === spot);
    let mine = ANIMALS[kind].power, theirs = b && b.power;
    all.slice(0, Math.max(0, at)).forEach((e) => {
      if (e.t === "grow") e.up.forEach((u) => {
        if (u.spot === spot) mine = u.power;
      });
      if (e.t === "roar" || e.t === "charge") e.hit.forEach((h) => {
        if (h.spot === spot) theirs = h.power;
      });
    });
    return { eats: all.filter((e) => e.t === "eat" && e.spot === spot).length, bump: at < 0 ? null : [mine, theirs] };
  }
  const api = { ANIMALS, FIRST, ZOOS, STOPS, SNACKS, SPOTS, HAND, newGame, openSpots, play, choose, preview };
  if (typeof module !== "undefined") module.exports = api;
  else root.Zoo = api;
})(this);
