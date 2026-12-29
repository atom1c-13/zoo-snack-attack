// Runs before the game. Fills gaps in older tablet browser engines and keeps sound from playing on while the app is hidden.
(function () {
  if (!Array.prototype.at) [Array, String].forEach(function (C) { Object.defineProperty(C.prototype, 'at', { value: function (n) { n = Math.trunc(n) || 0; return this[n < 0 ? this.length + n : n]; }, writable: true, configurable: true }); });
  if (!Object.hasOwn) Object.hasOwn = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  if (!Element.prototype.replaceChildren) Element.prototype.replaceChildren = function () { while (this.firstChild) this.removeChild(this.firstChild); this.append.apply(this, arguments); };
  var Real = window.AudioContext || window.webkitAudioContext, all = [];
  if (Real) window.AudioContext = window.webkitAudioContext = new Proxy(Real, { construct: function (T, a) { var c = new T(...a); all.push(c); return c; } });
  document.addEventListener('visibilitychange', function () { all.forEach(function (c) { if (c.state !== 'closed') (document.hidden ? c.suspend() : c.resume()).catch(function () {}); }); });
  addEventListener('contextmenu', function (e) { e.preventDefault(); });
  addEventListener('DOMContentLoaded', function () {
    if (window.CSS && CSS.supports(document.title.indexOf('Era X') < 0 ? 'width:clamp(1px,2px,3px)' : 'aspect-ratio:1')) return;
    var d = document.createElement('div'); d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;background:#10131c;color:#fff;font:20px/1.5 sans-serif;padding:12vh 12vw;text-align:center';
    d.innerHTML = '<p>For a grown-up: this tablet\'s system software is old, so the game may look wrong.</p><p>Open Settings, Device Options, System Updates, then try again.</p><button style="font:20px sans-serif;padding:14px 26px;margin-top:20px;background:#fff;color:#111;border-radius:12px;border:0">Play anyway</button>';
    d.querySelector('button').onclick = function () { d.remove(); }; document.body.appendChild(d);
  });
  if (!window.CSS || CSS.supports('width', '1cqw')) return;
  // No container units here: measure the containers and hand the sizes to the page as plain pixels.
  var root = document.documentElement; root.classList.add('nocq');
  function one(el) { var w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; w /= 100; h /= 100;
    [['--qw', w], ['--qh', h], ['--qm', Math.min(w, h)]].forEach(function (p) { var v = p[1].toFixed(3) + 'px'; if (el.style.getPropertyValue(p[0]) !== v) el.style.setProperty(p[0], v); });
    if (el.id === 'game') root.classList.toggle('cqwide', w / h >= 1.25); }
  var ro = new ResizeObserver(function (es) { es.forEach(function (e) { one(e.target); }); }), seen = new WeakSet();
  function scan() { document.querySelectorAll('#game,.place').forEach(function (el) { if (!seen.has(el)) { seen.add(el); ro.observe(el); one(el); } }); }
  addEventListener('DOMContentLoaded', function () { scan(); new MutationObserver(scan).observe(document.body, { childList: true, subtree: true }); });
})();
