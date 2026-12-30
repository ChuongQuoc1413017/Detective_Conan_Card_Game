/* Cyber Sleuth: the handbook as a living network, like the ones in films. A globe in the middle, eight hubs around it, one small node for every page.
   One canvas for all lines and nodes; the hubs themselves stay real buttons, so keyboard and screen reader reach them. It turns by itself,
   can be dragged, brings the chosen hub to the front, and rests completely while nobody can see it or the animations are off. */
(function () {
"use strict";
var TAU = Math.PI * 2;
/* o: map (element with canvas and .cy-hub buttons), data() -> {hub, note, hubs: [{pages: [{id, name, on}]}]}, moving(), lite, leaf(id) */
window.CyberNet = function (o) {
  var map = o.map, cv = map.querySelector("canvas"), g = cv.getContext("2d"), w = 0, h = 0, R = 1, dpr = 1, yaw = 0, pitch = .3, ty = null, tp = .3, spin = 0, last = 0, raf = 0, seen = true, drag = null, hot = [], packs = [], quiet = 0, D = null, HUB = [], LEAF = [], gone = false;
  for (var i = 0; i < 8; i++) { var lo = i * TAU / 8, la = i % 2 ? .42 : -.42; HUB.push({ lo: lo, la: la, p: ball(lo, la, 1) }); }
  for (i = 0; i < (o.lite ? 8 : 16); i++) packs.push({ a: i % 8, b: (i * 3 + 1) % 8, t: i / 16, v: .22 + i % 5 * .05 });
  function ball(lo, la, r) { return [Math.sin(lo) * Math.cos(la) * r, Math.sin(la) * r, Math.cos(lo) * Math.cos(la) * r]; }
  function turn(p) { var cy = Math.cos(yaw), sy = Math.sin(yaw), x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, cp = Math.cos(pitch), sp = Math.sin(pitch), y = p[1] * cp - z * sp; z = p[1] * sp + z * cp; var k = 2.9 / (2.9 - z); return [w / 2 + x * k * R, h / 2 + y * k * R * .86, z, k]; }
  function size() { var r = map.getBoundingClientRect(); if (!r.width) return false; if (r.width === w && r.height === h) return true; w = r.width; h = r.height; dpr = Math.min(window.devicePixelRatio || 1, o.lite ? 1.5 : 2); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); R = Math.min(w / 2.75, h / 2.35); return true; }
  function read() {
    D = o.data(); LEAF = D.hubs.map(function (x, i) { var c = HUB[i], n = x.pages.length; return x.pages.map(function (q, j) { var a = j / n * TAU + i, s = .36; return { id: q.id, name: q.name, on: q.on, p: ball(c.lo + Math.cos(a) * s / Math.cos(c.la), c.la + Math.sin(a) * s, 1.24) }; }); });
  }
  function line(a, b, c, al, wd) { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  function dot(p, r, c, al) { g.globalAlpha = al; g.fillStyle = c; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill(); }
  function globe() {
    var r = .46, i, j, p, q; g.strokeStyle = "#3fd6e8"; g.lineWidth = 1;
    for (i = 0; i < 6; i++) { g.beginPath(); for (j = 0; j <= 28; j++) { p = turn(ball(i * Math.PI / 6, j / 28 * TAU, r)); q = Math.cos(j / 28 * TAU); if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); } g.globalAlpha = .26; g.stroke(); }
    for (i = -2; i <= 2; i++) { g.beginPath(); for (j = 0; j <= 28; j++) { p = turn(ball(j / 28 * TAU, i * .5, r)); if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); } g.globalAlpha = i ? .22 : .55; g.stroke(); }
  }
  function depth(z) { return .28 + .72 * (z + 1.3) / 2.6; }
  function paint() {
    if (!D || !size()) return; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); var c = [w / 2, h / 2], H = HUB.map(function (x) { return turn(x.p); }), i, btn = map.querySelectorAll(".cy-hub"), sel = D.hub; hot = [];
    globe();
    for (i = 0; i < 8; i++) { line(H[i], H[(i + 1) % 8], "#2b8ba3", .34 * depth(Math.min(H[i][2], H[(i + 1) % 8][2])), 1); line(H[i], H[(i + 3) % 8], "#2b8ba3", .13, 1); line(c, H[i], i === sel ? "#ffcf5e" : "#3fd6e8", (i === sel ? .85 : .34) * depth(H[i][2]), i === sel ? 1.8 : 1); }
    LEAF.forEach(function (l, i) {
      var on = i === sel; l.forEach(function (x) { var p = turn(x.p), al = depth(p[2]), cur = x.id === D.note; line(H[i], p, on ? "#ffcf5e" : "#3fa9bd", (on ? .55 : .3) * al, 1); dot(p, (cur ? 5.5 : x.on ? 4 : 3) * p[3], x.on ? "#ffcf5e" : on ? "#bff8ff" : "#4fb4c8", al); if (x.on || cur) dot(p, (cur ? 10 : 8) * p[3], x.on ? "#ffcf5e" : "#7df3ff", .16 * al); if (p[2] > -.2) hot.push([p[0], p[1], x.id]); });
    });
    packs.forEach(function (k) { var a = k.b % 3 ? c : H[(k.a + 1) % 8], b = H[k.a], x = [a[0] + (b[0] - a[0]) * k.t, a[1] + (b[1] - a[1]) * k.t]; dot(x, 2.1, "#e9ffff", .9 * depth(b[2])); dot(x, 5, "#53f0ff", .22 * depth(b[2])); });
    /* the pages of the chosen hub carry their names, with a thin line like on a chart */
    /* a name looks for a free place; the names of the hubs in front are already there */
    g.font = "600 12px 'JetBrains Mono',ui-monospace,Menlo,monospace"; g.textBaseline = "middle"; var used = H.map(function (q) { return q[2] < -.1 ? null : [q[0] - 50, q[1] - 24, q[0] + 50, q[1] + 56]; }).filter(Boolean); if (w > 430) LEAF[sel].forEach(function (x) {
      var p = turn(x.p); if (p[2] < 0) return; var s = p[0] < H[sel][0] ? -1 : 1, t = x.name.length > 25 ? x.name.slice(0, 24) + "…" : x.name, tw = g.measureText(t).width + 10, X = s < 0 ? p[0] - 18 - tw : p[0] + 18, m, Y, q, ok = false; X = Math.max(4, Math.min(w - tw - 4, X));
      for (m = 0; m < 9 && !ok; m++) { Y = p[1] + (m % 2 ? -1 : 1) * Math.ceil(m / 2) * 19; q = [X, Y - 9, X + tw, Y + 9]; ok = Y > 12 && Y < h - 12 && !used.some(function (u) { return q[0] < u[2] && q[2] > u[0] && q[1] < u[3] && q[3] > u[1]; }); } if (!ok) return; used.push(q);
      line(p, [s < 0 ? X + tw : X, Y], x.on ? "#ffcf5e" : "#7df3ff", .6, 1); g.globalAlpha = .84; g.fillStyle = "#04121d"; g.fillRect(X, Y - 9, tw, 18); g.globalAlpha = 1; g.fillStyle = x.id === D.note ? "#fff" : x.on ? "#ffdf95" : "#bff8ff"; g.textAlign = "left"; g.fillText(t, X + 5, Y + 1); });
    g.globalAlpha = 1; for (i = 0; i < btn.length; i++) { btn[i].style.transform = "translate(" + H[i][0].toFixed(1) + "px," + H[i][1].toFixed(1) + "px) translate(-50%,-50%) scale(" + (.72 + .3 * depth(H[i][2])).toFixed(2) + ")"; btn[i].style.opacity = depth(H[i][2]).toFixed(2); if (btn[i].back !== H[i][2] < -.1) btn[i].classList.toggle("back", btn[i].back = H[i][2] < -.1); btn[i].style.zIndex = Math.round((H[i][2] + 2) * 10); }
  }
  function frame(t) {
    raf = 0; if (gone || !cv.isConnected) { stop(); return; } if (!seen || document.hidden || !o.moving()) return; raf = requestAnimationFrame(frame);
    var gap = o.lite ? 40 : 31; if (t - last < gap) return; var dt = Math.min(.1, (t - last) / 1000); last = t; packs.forEach(function (k) { k.t += k.v * dt; if (k.t > 1) { k.t = 0; k.a = (k.a + 3) % 8; k.b++; } });
    if (!drag) { if (ty !== null) { var d = ty - yaw; d -= Math.round(d / TAU) * TAU; yaw += d * Math.min(1, dt * 5); pitch += (tp - pitch) * Math.min(1, dt * 5); if (Math.abs(d) < .004) ty = null; } else if (t > quiet) { spin += (.11 - spin) * dt; yaw += spin * dt; } else spin = 0; }
    paint();
  }
  function run() { if (!raf && seen && !gone && o.moving()) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  /* front: turn the chosen hub towards the reader */
  function update(front) { read(); if (front) { ty = -HUB[D.hub].lo; tp = HUB[D.hub].la * .8 + .06; quiet = performance.now() + 9000; if (!o.moving()) { yaw = ty; pitch = tp; ty = null; } } map.classList.add("live"); paint(); run(); }
  function down(e) { if (e.target.closest("button")) return; drag = { x: e.clientX, y: e.clientY, yaw: yaw, pitch: pitch, far: 0, id: e.pointerId }; try { map.setPointerCapture(e.pointerId); } catch (x) {} }
  function move(e) { if (!drag || e.pointerId !== drag.id) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.abs(dx) + Math.abs(dy)); if (drag.far < 5) return; ty = null; yaw = drag.yaw + dx / R; pitch = Math.max(-.9, Math.min(.9, drag.pitch + dy / R)); quiet = performance.now() + 6000; if (!raf) paint(); }
  function up(e) { if (!drag || e.pointerId !== drag.id) return; var d = drag, r = map.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; drag = null; if (d.far >= 5 || e.type === "pointercancel") return; var n = hot.map(function (q) { return [Math.hypot(q[0] - x, q[1] - y), q[2]]; }).sort(function (a, b) { return a[0] - b[0]; })[0]; if (n && n[0] < 22) o.leaf(n[1]); }
  map.addEventListener("pointerdown", down); map.addEventListener("pointermove", move); map.addEventListener("pointerup", up); map.addEventListener("pointercancel", up);
  var io = window.IntersectionObserver ? new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; if (seen) { paint(); run(); } }) : null; if (io) io.observe(map); var ro = window.ResizeObserver ? new ResizeObserver(function () { paint(); }) : null; if (ro) ro.observe(map); function wake() { if (!document.hidden) run(); } document.addEventListener("visibilitychange", wake);
  function stop() { if (gone) return; gone = true; if (raf) cancelAnimationFrame(raf); if (io) io.disconnect(); if (ro) ro.disconnect(); document.removeEventListener("visibilitychange", wake); cv.width = cv.height = 0; }
  return { update: update, stop: stop, alive: function () { return !gone && cv.isConnected; }, running: function () { return !!raf; } };
};
})();
