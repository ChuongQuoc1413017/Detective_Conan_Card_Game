/* The memory palace of the Beika Casebook: a round hall with four galleries, in which all casebooks circle around a pillar of light.
   A solved one glows and lights a lamp in the wall behind it. Fetched only when the career is opened (assets/casebook.js).
   The rings turn with transforms alone, so the graphics chip does the work; they rest while nobody can see them. Without animations the books stand on shelves.
   ConanPalace(o): o: cases, state(case): {on, full, shut, best}, group(case): 0 to 3, groups: [names], text(pair), say(en, vi), info(case): what the plaque tells, moving(): are animations on? */
(function () {
"use strict";
var N = 8, F = 640, DEEP = 1.15, MID = 350, SPEED = [96, 78, 88, 70];
/* ---------- the hall: a round wall, seen from its open side. a: angle in degrees, 0 is the middle of the wall; h: height; q: how far from the middle ---------- */
function at(a, h, q) { a *= Math.PI / 180; q = q === undefined ? 1 : q; var k = F / (DEEP + q * Math.cos(a)); return (550 + q * Math.sin(a) * k).toFixed(1) + " " + (MID - h * k).toFixed(1); }
function ledge(h, q) { var d = "", a; for (a = -96; a <= 96; a += 8) d += (d ? "L" : "M") + at(a, h, q); return d; }
function arch(a, h) { var w = 7.4, d = "M" + at(a - w, h), i; for (i = 0; i <= 8; i++) { var u = Math.PI * i / 8; d += "L" + at(a - w * Math.cos(u), h + .17 + .1 * Math.sin(u)); } return d + "L" + at(a + w, h) + "Z"; }
function hall(lit) {
  var out = "", on = "", post = "", rim = "", floor = "", rib = "", g, i, a;
  for (g = 0; g < 4; g++) { var h = .4 - g * .37; for (i = 0; i < N; i++) { a = -73.5 + i * 21; if (lit[g][i]) on += arch(a, h); else out += arch(a, h); } for (i = 0; i <= N; i++) { a = -84 + i * 21; post += "M" + at(a, h) + "L" + at(a, h + .32); } rim += ledge(h - .03) + ledge(h + .32); }
  for (i = 0; i < 12; i++) { a = -88 + i * 16; rib += "M" + at(a, .74); for (g = 1; g < 7; g++) rib += "L" + at(a, .74 + .5 * Math.sin(g * .2), Math.cos(g * .2)); floor += "M" + at(a, -.75) + "L" + at(a, -.75, .1); }
  [1, .8, .6, .4].forEach(function (q) { floor += ledge(-.75, q); });
  return '<svg class="pl-wall" viewBox="0 0 1100 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="rib" d="' + rib + '"/><path class="out" d="' + out + '"/><path class="lamp" d="' + on + '"/><path class="post" d="' + post + '"/><path class="rim" d="' + rim + '"/><path class="tile" d="' + floor + '"/></svg>';
}
function motes(n) { var h = "", i; for (i = 0; i < n; i++) h += '<i style="left:' + (i * 61.8 % 100).toFixed(1) + "%;top:" + (20 + i * 37.3 % 75).toFixed(1) + "%;--t:" + (9 + i * 3.7 % 8).toFixed(1) + "s;--d:-" + (i * 5.3 % 15).toFixed(1) + 's"></i>'; return '<div class="pl-motes" aria-hidden="true">' + h + "</div>"; }

window.ConanPalace = function (o) {
  var box = document.createElement("div"), tiers = [], key = "", sel = null, seen = false, held = false, moves = false; box.className = "cb-palace";
  function build() {
    var L = o.say, sets = [[], [], [], []], done = 0; moves = o.moving(); o.cases.forEach(function (c) { var s = o.state(c); if (s.on) done++; sets[o.group(c)].push({ c: c, s: s }); });
    box.classList.toggle("flat", !moves); box.classList.toggle("all", done === o.cases.length); tiers = [];
    box.innerHTML = '<div class="pl-hall">' + hall(sets.map(function (l) { return l.map(function (x) { return x.s.on; }); })) + '<b class="pl-shaft" aria-hidden="true"></b>' + (moves ? motes(o.lite ? 9 : 20) : "") + '<div class="pl-stage"><b class="pl-fog" aria-hidden="true"></b><b class="pl-core" aria-hidden="true"></b>' + sets.map(function (l, g) {
      return '<div class="pl-ring g' + g + '" role="group" aria-label="' + o.text(o.groups[g]) + '">' + l.map(function (x, i) {
        var c = x.c, s = x.s, n = o.text(c.n); return '<div class="pl-slot" style="--a:' + i * 360 / l.length + 'deg"><button type="button" class="pl-book' + (s.on ? " on" : "") + (s.full ? " full" : "") + (s.shut ? " shut" : "") + (s.gems && s.gems.length > 2 ? " crown" : "") + '" data-p="' + c.id + '" aria-pressed="false" aria-label="' + n + ", " + (s.on ? L("solved", "đã phá") : s.shut ? L("locked", "đang khóa") : L("not solved yet", "chưa phá")) + '"><span class="pl-cover" style="--d:-' + (i * 1.7 + g * .9).toFixed(1) + 's"><i aria-hidden="true">' + (s.shut ? "🔒" : c.ic) + "</i><b>" + n + "</b>" + (s.gems && s.gems.length ? '<u class="pl-gems g' + s.gems.length + '" aria-hidden="true">' + s.gems.map(function (g) { return '<s class="' + g + '"></s>'; }).join("") + "</u>" : "") + "</span></button></div>";
      }).join("") + "</div>";
    }).join("") + '</div></div><div class="pl-plaque" role="status"></div>';
    if (moves) box.querySelectorAll(".pl-ring").forEach(function (r, g) {
      var way = g % 2 ? -1 : 1, t = { ms: SPEED[g] * 1000, way: way, n: r.children.length, all: [] }, opt = { duration: t.ms, iterations: Infinity };
      t.all.push(r.animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(" + way * 360 + "deg)" }], opt));
      /* each book turns back as far as its ring has turned, and so always shows its cover */
      [].forEach.call(r.children, function (s, i) { var a = -i * 360 / t.n; t.all.push(s.firstChild.animate([{ transform: "rotateY(" + a + "deg)" }, { transform: "rotateY(" + (a - way * 360) + "deg)" }], opt)); });
      t.at = t.ms * (10 + g * .06); t.all.forEach(function (x) { x.pause(); x.currentTime = t.at; }); tiers.push(t);
    });
    if (sel && !o.cases.some(function (c) { return c.id === sel; })) sel = null; tell(done); run();
  }
  function tell(done) {
    var c = sel && o.cases.filter(function (x) { return x.id === sel; })[0]; if (done === undefined) done = box.querySelectorAll(".pl-book.on").length;
    box.querySelectorAll(".pl-book").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.p === sel); });
    box.lastChild.innerHTML = c ? o.info(c) : "<p><b>" + done + "/" + o.cases.length + "</b> " + o.say("casebooks are glowing. Every case that you solve lights up its book, and a lamp in the wall. Tap a book.", "cuốn sổ đang tỏa sáng. Mỗi vụ bạn phá sẽ thắp sáng cuốn sổ của nó, cùng một ngọn đèn trên tường. Hãy chạm vào một cuốn.") + "</p>";
  }
  /* turns only what can be seen; the ring with the chosen book waits */
  function run() {
    var go = seen && !held && !document.hidden, mine = sel && box.querySelector('[data-p="' + sel + '"]'), stop = mine ? [].indexOf.call(box.querySelectorAll(".pl-ring"), mine.closest(".pl-ring")) : -1; box.classList.toggle("rest", !(seen && !document.hidden));
    tiers.forEach(function (t, g) { t.all.forEach(function (x) { if (go && g !== stop) x.play(); else x.pause(); }); });
  }
  /* brings a book to the front of its ring, the shorter way around */
  function front(g, i) {
    var t = tiers[g]; if (!t) return; t.all.forEach(function (x) { x.pause(); }); var from = +t.all[0].currentTime, want = ((-t.way * i / t.n) % 1 + 1) % 1 * t.ms, d = ((want - from % t.ms) % t.ms + t.ms) % t.ms; if (d > t.ms / 2) d -= t.ms; if (from + d < 0) from += t.ms;
    var t0 = performance.now(), id = t.turn = {}; (function step(now) { if (t.turn !== id || !box.isConnected) return; var k = Math.min(1, Math.max(0, (now - t0) / 750)), e = 1 - Math.pow(1 - k, 3); t.all.forEach(function (x) { x.currentTime = from + d * e; }); if (k < 1) requestAnimationFrame(step); })(t0);
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-p]"); if (!b) return; var id = b.dataset.p, old = tiers.filter(function (t) { return t.turn; }); old.forEach(function (t) { t.turn = null; }); sel = sel === id ? null : id; tell(); run();
    if (sel) { var r = b.closest(".pl-ring"); front([].indexOf.call(box.querySelectorAll(".pl-ring"), r), [].indexOf.call(r.children, b.parentNode)); } if (o.chosen) o.chosen(b, !!sel);
  });
  /* whoever aims at a book, or walks through them with the keyboard, finds them standing still */
  box.addEventListener("pointerover", function (e) { if (e.pointerType === "mouse" && e.target.closest(".pl-book") && !held) { held = true; run(); } });
  box.addEventListener("pointerout", function (e) { if (held && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".pl-book"))) { held = false; run(); } });
  box.addEventListener("focusin", function (e) { if (e.target.matches(".pl-book:focus-visible")) { held = true; run(); } }); box.addEventListener("focusout", function () { if (held) { held = false; run(); } });
  document.addEventListener("visibilitychange", run);
  if (window.IntersectionObserver) new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; run(); }).observe(box); else seen = true;
  return { box: box, draw: function () { var k = JSON.stringify([document.documentElement.lang, o.moving(), o.cases.map(o.state)]); if (k !== key) { key = k; build(); } else tell(); } };
};
})();
