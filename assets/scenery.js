/* Living backdrops and story effects for all variants: Multiverse, Cluedo, Battle Royale, Beika After Dark, One Case in Three Times and the Casebook.
   Every picture is drawn here (no files to load). Only transform and opacity are animated, so the graphics chip does all the work;
   phones get half as many moving parts, and with Animations off everything stands still.
   ConanScenery.set(box, name): puts the scenery behind what is in the box. The rest are short effects; each cleans up after itself. */
(function () {
"use strict";
var FX = window.ConanFX, LITE = FX.lite, W = 800, H = 220;
/* the same picture every time: a small fixed-seed generator */
function dice(s) { return function () { s = (s * 48271) % 2147483647; return s / 2147483647; }; }

/* ---------- drawing ---------- */
function svg(cls, inner) { return '<svg class="' + cls + '" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMax slice">' + inner + "</svg>"; }
function path(d, a) { return '<path d="' + d + '"' + (a || "") + "/>"; }
/* a row of houses: step: how wide, low and high: how tall, roof: pointed ones as well; lights: how many windows are lit */
function town(seed, step, low, high, roof, lights) {
  var r = dice(seed), d = "M0 " + H, x = 0, win = "";
  while (x < W) {
    var w = step * (.6 + r() * .8), h = low + r() * (high - low), y = H - h; d += "V" + y.toFixed(0); if (roof && r() < .6) d += "L" + (x + w / 2).toFixed(0) + " " + (y - w * .35).toFixed(0) + "L" + (x + w).toFixed(0) + " " + y.toFixed(0); else d += "H" + (x + w).toFixed(0);
    for (var n = 0; n < lights; n++) if (r() < .5) win += "M" + (x + 5 + r() * (w - 14)).toFixed(0) + " " + (y + 8 + r() * (h - 22)).toFixed(0) + "h5v7h-5z"; x += w;
  }
  return path(d + "V" + H + "Z") + (win ? path(win, ' class="lit"') : "");
}
function hills(seed, n, low, high) { var r = dice(seed), d = "M0 " + H + "V" + (H - low), i; for (i = 1; i <= n; i++) d += "Q" + ((i - .5) * W / n).toFixed(0) + " " + (H - low - r() * (high - low) * 1.6).toFixed(0) + " " + (i * W / n).toFixed(0) + " " + (H - low).toFixed(0); return path(d + "V" + H + "Z"); }
/* one row of waves, cut down to its crest: what lies deeper is hidden by the row in front of it anyway, and would only cost graphics memory. top: where the cut begins */
function wave(cls, y, a, n, top) { var d = "M0 " + H + "V" + y, s = W / n; for (var i = 0; i < n; i++) d += "q" + s / 4 + " " + -a + " " + s / 2 + " 0t" + s / 2 + " 0"; return '<svg class="wave ' + cls + '" viewBox="0 ' + top + " " + W + ' 66" preserveAspectRatio="none">' + path(d + "V" + H + "Z") + "</svg>"; }
function pagoda(x, w) { var d = "", y = H, i; for (i = 0; i < 5; i++) { var k = w * (1 - i * .14); d += "M" + (x - k * .32) + " " + y + "v-22h" + k * .64 + "v22zM" + (x - k * .62) + " " + (y - 19) + "q" + k * .3 + " -3 " + k * .38 + " -13h" + k * .48 + "q" + k * .08 + " 10 " + k * .38 + " 13z"; y -= 31; } return path(d + "M" + (x - 2) + " " + (y + 2) + "v-26h4v26z"); }
function gear(x, y, r, n) { var d = "", i; for (i = 0; i < n; i++) { var a = i / n * 6.283, b = a + 2.2 / n, c = a + 3.1 / n, e = a + 5.3 / n; [[a, r], [b, r], [c, r * .84], [e, r * .84]].forEach(function (p, k) { d += (i || k ? "L" : "M") + (x + Math.cos(p[0]) * p[1]).toFixed(1) + " " + (y + Math.sin(p[0]) * p[1]).toFixed(1); }); } return d + "ZM" + (x + r * .32) + " " + y + "a" + r * .32 + " " + r * .32 + " 0 1 0 " + -r * .64 + " 0a" + r * .32 + " " + r * .32 + " 0 1 0 " + r * .64 + " 0z"; }
function lotus(x, y, s) { var d = ""; [-1.25, -.65, 0, .65, 1.25].forEach(function (a) { var tx = x + Math.sin(a) * s, ty = y - Math.cos(a) * s; d += "M" + x + " " + y + "Q" + (tx - s * .3 * Math.cos(a)).toFixed(1) + " " + (y - s * .55).toFixed(1) + " " + tx.toFixed(1) + " " + ty.toFixed(1) + "Q" + (tx + s * .3 * Math.cos(a)).toFixed(1) + " " + (y - s * .55).toFixed(1) + " " + x + " " + y + "z"; }); return d; }
/* n little things that move by themselves, each with its own place, speed and delay */
function bits(n, seed, html) { var r = dice(seed), h = ""; if (LITE) n = Math.ceil(n / 2); for (var i = 0; i < n; i++) h += '<i style="--x:' + (r() * 100).toFixed(1) + "%;--y:" + (r() * 100).toFixed(1) + "%;--s:" + (.5 + r()).toFixed(2) + ";--t:" + (7 + r() * 9).toFixed(1) + "s;--d:-" + (r() * 16).toFixed(1) + 's">' + (html || "") + "</i>"; return '<div class="sy-bits">' + h + "</div>"; }

/* people in a row, seen from behind */
function crowd(seed, step, y) { var r = dice(seed), d = "", x = -20; while (x < W + 20) { var s = step * (.8 + r() * .4), t = y - r() * 16; d += "M" + (x - s * .55).toFixed(0) + " " + H + "V" + (t + s * .8).toFixed(0) + "q" + (s * .55).toFixed(0) + " " + (-s * .5).toFixed(0) + " " + (s * 1.1).toFixed(0) + " 0V" + H + "zM" + (x - s * .27).toFixed(0) + " " + t.toFixed(0) + "a" + (s * .27).toFixed(1) + " " + (s * .32).toFixed(1) + " 0 1 0 " + (s * .54).toFixed(1) + " 0a" + (s * .27).toFixed(1) + " " + (s * .32).toFixed(1) + " 0 1 0 " + (-s * .54).toFixed(1) + " 0z"; x += s * (.9 + r() * .4); } return path(d); }
/* two arms of stars */
function galaxy() { var r = dice(77), d = "", i, k; for (k = 0; k < 2; k++) for (i = 0; i < 260; i++) { var a = i * .021 + k * 3.1416, q = 10 + i * .68, j = 10 + i * .13; d += "M" + (200 + Math.cos(a) * q + (r() - .5) * j).toFixed(1) + " " + (200 + Math.sin(a) * q + (r() - .5) * j).toFixed(1) + "h.1"; } return '<svg class="sy-galaxy" viewBox="0 0 400 400">' + path(d) + "</svg>"; }
/* a phantom thief on his glider crosses the sky now and then */
var GLIDER = '<svg class="sy-glider" viewBox="0 0 120 60"><path d="M0 26 60 4l60 22-46 4-14-9-14 9z"/><path class="kid" d="M56 22h8l3 24-7 8-7-8z"/></svg>';
var ORB = '<b class="sy-orb"></b>';
/* the two journeys around the world: a globe for the menu, or the skyline of the city whose map lies on the table. Only that one is built (now) */
var GLOBE = '<div class="sy-globe"><svg viewBox="0 0 200 200">' + '<circle cx="100" cy="100" r="96"/>' + path("M4 100H196M18 52H182M18 148H182M100 4V196M100 4C30 40 30 160 100 196M100 4C170 40 170 160 100 196") + "</svg></div>";
var now = "";
/* The Journey: a sheet of paper on which lines appear, and the bird from the bronze drums, of which only the outline is left */
var PAGE = '<div class="sy-page"><u></u><u></u><u></u><u></u><u></u></div>', BIRD = '<svg class="sy-lac" viewBox="0 0 160 70">' + path("M2 30l34 -7q8 -11 20 -7q5 3 7 8q18 -1 30 7l58 -14l-46 22l48 6l-58 4q-20 10 -40 4l-14 14l2 -18q-10 -5 -14 -13zM46 21a3.4 3.4 0 1 0 .1 0z", ' fill-rule="evenodd"') + "</svg>";
function star(x, y, r, n) { var d = "", i; for (i = 0; i < n * 2; i++) { var a = i * Math.PI / n, k = i % 2 ? r * .42 : r; d += (i ? "L" : "M") + (x + Math.cos(a) * k).toFixed(1) + " " + (y + Math.sin(a) * k).toFixed(1); } return d + "z"; }
function TURTLE(x) { return path("M" + x + " 206v-34h70v34zM" + (x - 8) + " 172q43 -8 86 0l6 -8H" + (x - 14) + "zM" + (x + 13) + " 162v-26h44v26zM" + (x + 5) + " 136q30 -6 60 0l5 -8H" + x + "zM" + (x + 23) + " 127v-15h24v15zM" + (x + 17) + " 112l18 -13l18 13z"); }
function arches(x, n, w, h) { var d = "M" + (x - 20) + " " + (H - 26) + "h" + (n * w + 40) + "v7h-" + (n * w + 40) + "z", i; for (i = 0; i < n; i++) d += "M" + (x + i * w) + " " + (H - 26) + "l" + w / 2 + " -" + h / 2 + "l" + w / 2 + " " + h / 2 + "h-4l-" + (w / 2 - 4) + " -" + (h / 2 - 5) + "l-" + (w / 2 - 4) + " " + (h / 2 - 5) + "zM" + (x + i * w - 3) + " " + (H - 20) + "h6v20h-6z"; return path(d); }
function stilts(l) { return path(l.map(function (x) { return "M" + x + " 186h88v-38h-88zM" + (x - 10) + " 149l54 -36l54 36zM" + (x + 8) + " 186h5v34h-5zM" + (x + 74) + " 186h5v34h-5z"; }).join("")); }
function ruins(l) { return path(l.map(function (x, i) { return "M" + x + " " + H + "v-" + (70 + i * 13 % 40) + "l14 8l8 -20l16 26l14 -8l10 30l18 6v" + (28 + i * 13 % 40) + "zM" + (x + 14) + " " + (H - 40) + "h12v16h-12z"; }).join(""), ' fill-rule="evenodd"'); }
function columns(x, n, w, h) { var d = "M" + (x - 14) + " " + (H - h) + "h" + ((n - 1) * w + 42) + "v-14h-" + ((n - 1) * w + 42) + "z", i; for (i = 0; i < n; i++) d += "M" + (x + i * w) + " " + H + "l2 -" + (h - 6) + "h-5v-6h20v6h-5l2 " + (h - 6) + "z"; return path(d); }
function camels(x, n) { var d = "", i; for (i = 0; i < n; i++) { var k = x + i * 62; d += "M" + k + " 178q4 -20 12 -4q8 -20 16 2l8 2l5 -18q6 -6 14 0l-1 4l-8 1l-6 22l-7 5l2 20h-3l-4 -18h-14l-3 18h-3l0 -20z"; } return path(d); }
function merlons() { var d = "", i; for (i = 0; i < 26; i++) d += "M" + i * 22 + " " + (166 - i * 1.6).toFixed(0) + "v-14h11v16z"; return path(d); }
function city(c, d) { return c === now ? svg("near city", d()) : ""; }
function sky(all) { var d = all(); return bits(14, 157) + (d ? ORB + d : GLOBE); }
var PLACES = {
  /* Beika after dark: the moon, crows, a city that does not sleep */
  night: function () { return ORB + bits(16, 7) + '<div class="sy-fly">' + "<u></u><u></u><u></u></div>" + svg("far", town(11, 34, 60, 150, 0, 3)) + '<div class="sy-cloud"></div><div class="sy-cloud two"></div>' + svg("near", town(29, 56, 30, 95, 1, 3)); },
  /* the same city on other nights: fog, a power cut with two torches in the streets, a market with paper lanterns */
  mist: function () { return ORB + svg("far", town(11, 34, 60, 150, 0, 2)) + '<div class="sy-fog two"></div>' + svg("near", town(29, 56, 30, 95, 1, 4)) + '<div class="sy-fog"></div>'; },
  dark: function () { return ORB + bits(16, 7) + '<div class="sy-search"></div><div class="sy-search two"></div>' + svg("far", town(11, 34, 60, 150, 0, 0)) + svg("near", town(29, 56, 30, 95, 1, 0)); },
  fair: function () { return ORB + svg("far", town(11, 34, 60, 150, 0, 4)) + '<div class="sy-lamps"></div>' + svg("near", town(29, 56, 30, 95, 1, 5)) + bits(9, 21); },
  /* ten years ago: gears and golden dust */
  /* Murder in a Dream: doors and stairs hang in the sky, and sheep jump over the fence */
  dream: function () { return ORB + bits(14, 411) + '<div class="sy-cloud"></div>' + svg("far", path("M268 172h40v-58q-20 -24 -40 0zM560 128h36v-52q-18 -22 -36 0z") + path("M330 170h26v-12h26v-12h26v-12h26v-12h26v-12h26v-12h26v8h-18v12h-26v12h-26v12h-26v12h-26v12h-26v12h-34zM650 176h26v-12h26v-12h26v-12h26v-12h40v8h-32v12h-26v12h-26v12h-26v12h-34z")) + svg("near", hills(419, 4, 20, 52) + path("M372 " + H + "v-46h6v46zM420 " + H + "v-46h6v46zM360 182h78v6h-78zM360 198h78v6h-78z")) + '<svg class="sy-sheep" viewBox="0 0 60 44">' + path("M14 30q-10 -2 -8 -11q2 -8 10 -7q4 -9 13 -7q9 -4 13 4q9 1 8 10q-1 9 -10 9v13h-4v-12h-14v12h-4v-11z") + path("M46 14q9 -3 12 4q0 7 -8 6z", ' class="lit"') + "</svg>"; },
  /* The Cities That Went Quiet: old stones under an eclipse, and the same under the sea */
  ruins: function () { return '<div class="sy-eclipse"></div>' + bits(16, 433) + svg("far", hills(439, 4, 40, 92) + path("M120 150h64v-18h-18v-14h-16v-14h-16v14h14v14h-28zM400 158h110v-14h-18v-14h-18v-14h-18v-14h-20v14h-18v14h-18z")) + svg("near", path("M54 220v-92h-16v-22h62v22h-16v92zM150 220v-66h-12v-18h48v18h-12v66zM640 220v-104h-18v-24h68v24h-18v104zM742 220v-58h-12v-16h44v16h-12v58zM250 220v-14h40v14zM430 220v-20h26v20z") + hills(443, 6, 8, 20)); },
  abyss: function () { var d = "", i; for (i = 0; i < 16; i++) d += "M" + (i * 52 - 8) + " 220v-" + (46 + (i * 37) % 74) + "h16v-6h8v6h12v" + (52 + (i * 37) % 74) + "z"; return '<div class="sy-beam"></div>' + svg("far", path("M90 220C60 150 150 140 120 80C108 52 84 60 88 78C92 92 108 84 104 74C130 96 92 150 150 220zM560 220C520 160 620 130 590 60C578 30 548 40 552 60C556 74 574 68 570 56C600 84 560 150 630 220zM330 220C318 176 366 160 350 122C344 106 328 112 330 124C334 132 342 128 340 122C352 146 338 180 372 220z")) + svg("near", path(d)) + bits(14, 449); },
  past: function () { return ORB + '<svg class="sy-gear g1" viewBox="0 0 224 224">' + path(gear(112, 112, 110, 14)) + '</svg><svg class="sy-gear g2" viewBox="0 0 224 224">' + path(gear(112, 112, 110, 11)) + "</svg>" + bits(16, 3) + svg("far", hills(5, 3, 60, 110) + path("M560 " + H + "V70h12L590 34l18 36h12V" + H + "z")) + svg("near", town(17, 52, 34, 74, 1, 2)); },
  /* today: trains and high windows */
  present: function () { return ORB + bits(12, 9) + svg("far", town(23, 40, 70, 165, 0, 4)) + '<div class="sy-tram"></div>' + svg("near", town(41, 70, 26, 64, 0, 2)); },
  /* ten years from now: a grid, a ring and drones */
  future: function () { return '<div class="sy-ring"></div>' + svg("far", town(37, 44, 60, 175, 0, 3)) + '<div class="sy-grid"></div>' + bits(8, 13) + '<div class="sy-scan"></div>'; },
  /* the town on the Cluedo board: the Crystal Moon above it, and searchlights that look for a thief */
  town: function () { return ORB + bits(12, 31) + '<div class="sy-search"></div><div class="sy-search two"></div>' + GLIDER + svg("far", town(43, 36, 50, 120, 1, 3)) + svg("near", town(47, 60, 24, 66, 1, 3)); },
  /* the Multiverse: a galaxy, and sparks that travel along the timelines */
  cosmos: function () { return '<div class="sy-nebula"></div>' + galaxy() + '<svg class="sy-threads" viewBox="0 0 800 400" preserveAspectRatio="none">' + path("M-10 210C160 210 220 120 380 120S640 60 810 60M-10 210H810M-10 210C200 210 260 300 420 300S680 350 810 350") + "</svg>" + bits(22, 53) + '<u class="sy-comet"></u><u class="sy-comet two"></u>'; },
  /* the six scenes of Battle Royale */
  moon: function () { return ORB + bits(14, 61) + GLIDER + '<div class="sy-cloud"></div>' + svg("near", town(67, 54, 30, 104, 1, 3)); },
  locked: function () { return '<div class="sy-candle"></div><div class="sy-candle two"></div>' + svg("near", path("M0 " + H + "v-34h800v34zM300 186V34q0 -12 12 -12h176q12 0 12 12v152z") + path("M322 52h70v52h-70zM408 52h70v52h-70zM322 118h70v54h-70zM408 118h70v54h-70z", ' class="panel"') + '<circle class="lit" cx="484" cy="112" r="5"/>' + path("M481 122l-2 14h10l-2 -14z", ' class="lit"')) + bits(10, 71); },
  crowd: function () { return svg("far", town(73, 44, 90, 185, 0, 5)) + '<div class="sy-lamps"></div>' + svg("row2", crowd(79, 44, 158)) + svg("row1", crowd(83, 62, 176)); },
  storm: function () { return '<div class="sy-flash"></div><div class="sy-cloud"></div>' + svg("far", town(89, 40, 60, 140, 0, 2)) + svg("near", town(97, 60, 26, 70, 1, 2)) + bits(26, 8); },
  ball: function () { return '<div class="sy-chandelier"><svg viewBox="0 0 200 130">' + path("M97 0h6v46h-6zM30 74q70 40 140 0l-6 16q-64 34 -128 0zM60 52q40 22 80 0l-5 12q-35 16 -70 0z") + path("M34 58h7v18h-7zM66 66h7v18h-7zM97 70h7v18h-7zM128 66h7v18h-7zM160 58h7v18h-7z", ' class="lit"') + "</svg></div>" + '<div class="sy-drape"></div><div class="sy-drape right"></div>' + bits(18, 101) + svg("row1", crowd(103, 58, 182)); },
  chase: function () { return ORB + svg("far", town(107, 40, 60, 160, 0, 4)) + '<div class="sy-police"></div><div class="sy-rail"></div><div class="sy-road"></div>'; },
  /* the eight Beika cases. A sudden shower at 8:31 */
  rain: function () { return svg("far", town(111, 38, 60, 130, 0, 3)) + '<div class="sy-lamps"></div>' + svg("near", town(113, 62, 28, 74, 1, 4)) + bits(24, 8); },
  /* red balloons over the toymaker's town */
  balloons: function () { return ORB + '<div class="sy-cloud"></div>' + svg("far", hills(115, 3, 50, 100)) + svg("near", town(117, 58, 24, 66, 1, 2)) + bits(11, 119); },
  /* the last rehearsal: a grand piano, and seven notes */
  recital: function () { return '<div class="sy-spot"></div>' + svg("near", path("M0 " + H + "v-22h800v22zM330 198v-16h-10v-14h12q4 -34 60 -36q40 -2 62 14q18 12 40 12v24h-12v16h-7v-16h-138v16zM332 164L470 92l5 6l-74 48z")) + '<div class="sy-drape"></div><div class="sy-drape right"></div>' + bits(7, 121, "♪"); },
  /* three feathers and the station clock */
  feathers: function () { return ORB + '<div class="sy-fly"><u></u><u></u><u></u></div>' + svg("far", town(123, 40, 50, 120, 0, 2)) + svg("near", town(127, 60, 24, 60, 1, 2) + path("M372 " + H + "V72l28 -26 28 26V" + H + "z") + '<circle class="lit" cx="400" cy="96" r="17"/>' + path("M399 96V84h2v11l8 5-1 2z", ' class="hand"')) + bits(8, 129); },
  /* Monday, the 10:15 to Osaka */
  morning: function () { return ORB + '<div class="sy-cloud"></div>' + svg("far", hills(131, 4, 60, 120)) + '<div class="sy-tram"></div>' + svg("near", town(133, 66, 18, 46, 1, 0)); },
  /* a hotel with one room too many: the lights of its windows go on and off */
  hotel: function () { var d = "", x, y; for (y = 0; y < 7; y++) for (x = 0; x < 8; x++) d += "M" + (296 + x * 27) + " " + (44 + y * 23) + "h13v12h-13z"; return ORB + svg("far", town(137, 40, 40, 96, 0, 2)) + svg("near", town(139, 58, 22, 50, 1, 2) + path("M278 " + H + "V34h244v186zM346 34V14h108v20z") + path(d, ' class="lit"')) + bits(9, 141); },
  /* paper snow on the hottest night of the year */
  snow: function () { return ORB + svg("far", hills(143, 3, 40, 80)) + '<div class="sy-lamps"></div>' + svg("near", town(149, 74, 26, 60, 1, 4)) + bits(26, 151); },
  kyoto: function () { return ORB + svg("far", hills(3, 3, 70, 120)) + svg("near", pagoda(620, 120) + town(13, 60, 24, 50, 1, 2) + path("M130 " + H + "v-84h9v84zM205 " + H + "v-84h9v84zM112 128q60 -14 120 0l4 -13q-64 -14 -128 0zM126 150h92v-7h-92z")) + bits(18, 5); },
  london: function () { return ORB + svg("far", town(19, 38, 50, 105, 1, 2)) + svg("near", path("M596 " + H + "V84h-5V74h7L618 22l20 52h7v10h-5V" + H + "z") + '<circle class="lit" cx="618" cy="98" r="12"/>' + town(31, 58, 26, 60, 1, 3)) + '<div class="sy-fog"></div><div class="sy-fog two"></div>' + bits(6, 2); },
  yacht: function () { return '<div class="sy-flash"></div>' + bits(26, 8) + wave("w3", 122, 11, 4, 110) + '<svg class="sy-boat" viewBox="0 0 200 90">' + path("M10 60h180l-22 26H40z") + path("M50 58V42h34l10 -14h36l12 30z", ' class="lit"') + path("M92 28V6h3v22z") + "</svg>" + wave("w2", 150, 12, 3, 136) + wave("w1", 176, 16, 2, 154); },
  train: function () { return ORB + svg("far", hills(9, 4, 60, 130)) + '<div class="sy-poles"></div><div class="sy-lights"></div>' + bits(10, 4); },
  deep: function () { return '<div class="sy-beam"></div>' + svg("far", path("M0 " + H + "V120l40 -8 30 14 52 -4 40 26 60 12 40 60z") + path("M60 112l5 -52h16l5 52zM62 58h22v-9l-11 -8 -11 8z")) + '<div class="sy-eyes">' + bits(7, 17, "<s></s>") + "</div>" + wave("w3", 140, 9, 4, 110) + wave("w2", 160, 11, 3, 136) + wave("w1", 184, 12, 2, 154); },
  vietnam: function () { return ORB + bits(11, 6) + svg("far", hills(15, 3, 50, 120)) + svg("near", path("M470 " + H + "v-62h180v62zM440 160q30 -4 44 -26h152q14 22 44 26zM500 134q16 -6 22 -22h76q6 16 22 22z") + path(lotus(110, 212, 46) + lotus(200, 218, 32) + lotus(330, 216, 40), ' class="petal"')); },
  /* the first journey */
  world: function () {
    return sky(function () { return "" +
      city("pa", function () { return town(163, 52, 34, 74, 1, 2) + path("M556 " + H + "Q590 150 597 22h6Q610 150 644 " + H + "h-20q-24 -44 -48 0zM578 152h44v7h-44zM588 104h24v6h-24z"); }) +
      city("ca", function () { return path("M40 " + H + "L190 78L340 " + H + "zM282 " + H + "L390 116L498 " + H + "z") + town(167, 50, 14, 44, 0, 1) + path("M640 " + H + "V74h-5v-7h7V46q5 -14 10 0v21h7v7h-5V" + H + "z"); }) +
      city("ny", function () { return town(173, 34, 70, 168, 0, 5) + path("M372 " + H + "V70h14V46h12V24h4V4h4v20h4v22h12v24h14V" + H + "z"); }) +
      city("ri", function () { return hills(179, 4, 30, 70) + path("M500 " + H + "Q520 56 566 56Q622 60 640 " + H + "zM90 " + H + "Q170 100 196 88Q230 100 300 " + H + "zM193 90V66h-15v-5h15v-8h6v8h15v5h-15v24z") + town(181, 44, 10, 30, 0, 2); }) +
      city("si", function () { return town(191, 40, 40, 108, 0, 3) + path("M496 " + H + "l10 -132h30l10 132zM570 " + H + "l10 -132h30l10 132zM644 " + H + "l10 -132h30l10 132zM478 76h232q10 0 18 -8q-2 22 -26 22H492q-14 0 -14 -14zM120 " + H + "l8 -88q-30 -8 -40 -26h96q-10 18 -40 26l8 88zM220 " + H + "l6 -60q-22 -6 -28 -20h70q-8 14 -28 20l6 60z"); }) +
      city("re", function () { return hills(193, 3, 50, 90) + path("M340 " + H + "v-34h14v-22h12v-24h10v-26h9V54h8V30h7V8h4v22h7v24h8v28h9v26h10v24h12v22h14v34z") + town(197, 54, 14, 30, 1, 3); }); }); },
  atlas: function () {
    function dome(x, r) { return "M" + (x - r) + " " + H + "v" + -r * .9 + "q0 " + -r * .95 + " " + (r - 2) + " " + -r + "v-14h4v14q" + (r - 2) + " " + r * .05 + " " + (r - 2) + " " + r + "V" + H + "z"; }
    function spire(x, h) { return "M" + x + " " + H + "V" + (H - h) + "h-3v-5h3v-16l5 -18l5 18v16h3v5h-3V" + H + "z"; }
    function sail(x, w, h) { return "M" + x + " 200Q" + (x + w * .1) + " " + (200 - h * .8) + " " + (x + w) + " " + (200 - h) + "Q" + (x + w * .72) + " " + (200 - h * .3) + " " + (x + w * .8) + " 200z"; }
    var step = "M200 " + H, x = 200, y = H, i; for (i = 0; i < 7; i++) { y -= 17; step += "V" + y; x += 20; step += "H" + x; } step += "V" + (y - 24) + "H" + (x + 74) + "V" + y; x += 74; for (i = 0; i < 7; i++) { x += 20; step += "H" + x; y += 17; step += "V" + y; } step += "z";
    return sky(function () { return "" +
      city("is", function () { return town(223, 46, 16, 44, 0, 3) + path(dome(400, 74) + dome(306, 38) + dome(494, 38) + spire(236, 138) + spire(550, 138) + spire(196, 104) + spire(592, 104)); }) +
      city("ve", function () { return town(227, 48, 34, 66, 0, 3) + path("M560 " + H + "V72h-4v-6h4V46l17 -34 17 34v20h4v6h-4V" + H + "z" + dome(250, 44) + dome(180, 26) + dome(320, 26)); }) +
      city("mu", function () { return town(229, 40, 30, 112, 0, 4) + path("M330 " + H + "V104h8V88h10v16h22V88h10v16h40V88h10v16h22V88h10v16h8V" + H + "z") + path("M382 " + H + "v-52q26 -44 52 0v52zM346 " + H + "v-34q9 -15 18 0v34zM452 " + H + "v-34q9 -15 18 0v34z", ' class="lit"'); }) +
      city("cp", function () { return path("M80 " + H + "Q190 170 232 78q8 -8 40 -8H560q22 0 30 10Q620 160 700 " + H + "zM0 " + H + "Q60 120 120 " + H + "zM660 " + H + "Q712 108 780 " + H + "z") + town(233, 40, 8, 26, 1, 4); }) +
      city("sd", function () { return town(239, 34, 20, 70, 0, 3) + path("M280 " + H + "v-20h290v20z" + sail(300, 74, 74) + sail(350, 96, 120) + sail(424, 78, 88) + sail(488, 54, 54)) + path("M590 " + H + "Q700 90 810 " + H + "h-10Q700 104 600 " + H + "zM590 196h220v7H590z"); }) +
      city("mx", function () { return path(step) + town(241, 46, 10, 30, 0, 3) + path("M640 " + H + "v-62h-24v-34h9v25h15v-50q8 -12 16 0v68h15v-30h9v39h-24v44z"); }); }); },
  /* a village under snow: steep thatched roofs, and the cable over the field */
  yuki: function () {
    function hut(x, w) { return "M" + (x - w * .42) + " " + H + "v" + -w * .24 + "h" + -w * .16 + "L" + x + " " + (H - w * 1.02) + "L" + (x + w * .58) + " " + (H - w * .24) + "h" + -w * .16 + "v" + w * .24 + "z"; }
    return ORB + svg("far", hills(251, 4, 70, 150)) + '<svg class="sy-wire" viewBox="0 0 800 220" preserveAspectRatio="none">' + path("M0 30Q420 120 800 16") + "</svg>" + svg("near", path(hut(120, 96) + hut(236, 70) + hut(560, 84) + hut(690, 104)) + path("M110 196h20v14h-20zM229 200h14v12h-14zM552 198h16v14h-16zM680 192h20v16h-20z", ' class="lit"')) + bits(26, 257);
  },
  /* the night of the typhoon: thirteen candles */
  island: function () { var d = "", i; for (i = 0; i < 13; i++) d += '<i style="--n:' + i + '"></i>'; return '<div class="sy-flash"></div><div class="sy-cloud"></div>' + svg("far", path("M430 " + H + "Q500 120 566 118Q690 120 760 " + H + "zM598 140l8 -66h12l8 66z")) + '<div class="sy-wicks">' + d + "</div>"; },
  /* The Journey: eight places, one after another; over each of them flies the bird without an eye, and somewhere a page is being typed */
  j1: function () { return PAGE + bits(16, 301) + wave("w3", 162, 3, 3, 150) + svg("near", TURTLE(150) + arches(250, 10, 58, 62) + path(lotus(90, 214, 26) + lotus(700, 216, 32))) + BIRD; },
  j2: function () { return PAGE + ORB + svg("far", town(307, 60, 18, 46, 1, 0)) + '<div class="sy-fog"></div>' + svg("near", stilts([40, 190, 560, 690])) + '<svg class="sy-ghost" viewBox="0 0 120 40">' + path("M2 24q56 16 116 -4q-8 18 -30 18H24Q8 38 2 24zM40 24v-14h40v12zM76 10l12 -8v16z") + "</svg>" + BIRD; },
  j3: function () { return PAGE + '<div class="sy-mirror"><b></b></div>' + (now === "jp" ? ORB + svg("far", hills(311, 4, 30, 80)) + svg("near", path("M70 " + H + "Q150 96 250 100T400 150t150 " + (H - 150) + "zM596 " + H + "v-84h8v84zM676 " + H + "v-84h8v84zM580 132q60 -9 120 0l3 -10q-63 -10 -126 0zM590 150h100v7h-100z") + town(313, 26, 14, 46, 2, 0)) : bits(12, 317) + svg("far", town(319, 44, 40, 86, 0, 4)) + svg("near", path("M250 " + H + "v-60h300v60zM300 160q100 -120 200 0zM394 104v-34h3l22 8l-22 8v18zM210 " + H + "v-74h40v74zM550 " + H + "v-74h40v74z") + crowd(323, 30, 196))) + BIRD; },
  j4: function () { return PAGE + ORB + bits(13, 331) + (now === "tw" ? svg("near", pagoda(560, 130) + town(337, 52, 26, 56, 1, 4)) : now === "sg" ? svg("near", town(341, 46, 28, 66, 0, 4) + arches(300, 6, 34, 40)) : svg("far", hills(347, 5, 60, 130)) + svg("near", town(349, 40, 22, 54, 0, 4) + path("M560 196h96l-14 16h-68zM604 194v-76q44 30 40 72zM598 194v-60q-34 26 -32 56z"))) + '<div class="sy-fog"></div>' + BIRD; },
  j5: function () { return PAGE + bits(16, 353) + (now === "fr" ? svg("far", town(359, 40, 40, 84, 1, 3)) + svg("near", path("M0 150h330l-8 14l6 10l-12 46h-22q0 -44 -44 -44t-44 44h-24q0 -44 -44 -44t-44 44H0zM800 150H492l10 16l-6 12l14 42h22q0 -44 44 -44t44 44h24q0 -44 44 -44t44 44h68z")) + "" : now === "it" ? svg("far", path("M120 " + H + "Q300 150 360 62q14 12 34 6t30 0Q500 150 700 " + H + "z")) + '<div class="sy-ember"></div>' + svg("near", town(367, 44, 22, 50, 0, 4)) : svg("far", town(373, 46, 40, 90, 1, 1)) + svg("near", ruins([20, 150, 330, 520, 660]))) + BIRD; },
  j6: function () { return PAGE + '<div class="sy-lamplight"></div>' + bits(8, 379) + svg("far", columns(120, 9, 62, 110)) + svg("near", path("M560 " + H + "v-34h110v34zM574 186v-40q0 -20 24 -24q-16 -12 -12 -34q4 -22 28 -22t28 22q4 22 -12 34q26 4 26 24v40z") + columns(20, 2, 74, 160)) + BIRD; },
  j7: function () { return PAGE + ORB + bits(16, 383) + (now === "ca" ? svg("far", town(389, 50, 26, 60, 1, 4)) + svg("near", pagoda(400, 190) + town(397, 54, 18, 36, 1, 4)) : now === "du" ? svg("far", hills(401, 3, 40, 110)) + svg("near", hills(409, 2, 20, 60) + camels(420, 4)) : svg("far", hills(419, 5, 50, 130)) + svg("near", path("M0 " + H + "v-58q120 -34 250 -20t230 -30t320 -22v130z") + merlons() + path("M560 " + H + "V84h-8v-12h12v6h10v-6h12v6h10v-6h12v12h-8V" + H + "z")) + svg("near fire", '<circle cx="585" cy="70" r="26" opacity=".35"/><circle cx="585" cy="72" r="15" opacity=".6"/>' + path("M572 84q-6 -16 6 -24q0 8 6 8q-2 -14 6 -22q2 14 8 18q6 10 -2 20z"))) + BIRD; },
  j8: function () { return PAGE + '<svg class="sy-drum" viewBox="0 0 224 224">' + path(star(112, 112, 52, 16)) + '<circle cx="112" cy="112" r="66"/><circle cx="112" cy="112" r="84"/><circle cx="112" cy="112" r="104"/></svg>' + (now === "ds" ? svg("far", hills(421, 4, 50, 120)) + svg("near", hills(431, 2, 16, 44) + path("M120 206q100 24 220 -6l24 -22l-6 28q-120 40 -238 0z")) : now === "cl" ? svg("far", town(433, 60, 30, 80, 2, 0)) + svg("near", path("M250 " + H + "v-52h300v52zM224 170q176 -26 352 0l18 -12q-26 -4 -44 -26H250q-18 22 -44 26z" + lotus(110, 214, 30) + lotus(690, 214, 30))) : svg("far", arches(330, 9, 50, 58)) + svg("near", TURTLE(180) + town(439, 40, 20, 40, 1, 4))) + '<div class="sy-fog"></div>' + BIRD; },
  orbit: function () {
    function col(x) { return "M" + x + " 150v-54h12v54z"; } function stupa(x, h) { return "M" + (x - h * .34) + " " + H + "q" + h * .08 + " " + -h * .3 + " " + h * .2 + " " + -h * .36 + "q" + h * .1 + " " + -h * .06 + " " + h * .11 + " " + -h * .3 + "l" + h * .03 + " " + -h * .34 + "l" + h * .03 + " " + h * .34 + "q" + h * .01 + " " + h * .24 + " " + h * .11 + " " + h * .3 + "q" + h * .12 + " " + h * .06 + " " + h * .2 + " " + h * .36 + "z"; }
    function palm(x, h) { var y = H - h, d = "M" + (x - 3) + " " + H + "q8 " + -h / 2 + " 2 " + -h + "h4q6 " + h / 2 + " 3 " + h + "z", k = [[-34, 8], [-26, -14], [26, -14], [34, 8], [-14, 22], [16, 22]]; k.forEach(function (p) { d += "M" + (x + 1) + " " + y + "q" + p[0] * .5 + " " + (p[1] - 16) + " " + p[0] + " " + p[1] + "q" + -p[0] * .6 + " -8 " + -p[0] + " " + -p[1] + "z"; }); return d; }
    return sky(function () { return "" +
      city("at", function () { var d = "", i; for (i = 0; i < 8; i++) d += col(322 + i * 24); return path("M200 " + H + "Q250 152 300 152H526Q580 154 640 " + H + "z" + d + "M312 96v-12h200v12zM306 84L412 52l106 32z") + town(263, 40, 10, 34, 0, 3); }) +
      city("mk", function () { return town(269, 44, 26, 62, 0, 3) + path("M392 " + H + "V56h-4v-8h9V38h6V26q6 -10 12 0v12h6v10h9v8h-4V" + H + "z" + palm(220, 104) + palm(258, 78) + palm(596, 92)); }) +
      city("ba", function () { return town(271, 38, 44, 104, 0, 5) + path("M392 " + H + "L396 36l8 -20l8 20l4 184z"); }) +
      city("bk", function () { return town(277, 46, 14, 40, 1, 3) + path(stupa(400, 176) + stupa(290, 112) + stupa(512, 122)); }) +
      city("ed", function () { return path("M220 " + H + "L300 132l40 -8 60 -18 90 4 50 22 70 88zM318 146V96h8v6h6v-6h8v50zM372 138V66h6v7h7v-7h7v7h7v-7h6v72zM405 138V84h62v54zM480 140V88h8v5h6v-5h8v52z") + town(281, 44, 14, 40, 1, 4); }) +
      city("ho", function () { return path("M250 " + H + "Q330 120 372 92l24 10 40 -4 30 -12Q560 130 640 " + H + "z") + town(283, 60, 8, 40, 0, 4) + path(palm(150, 120) + palm(196, 88) + palm(700, 110)); }); }); }
};
/* m: a variation of the same place, for the four houses */
function set(box, name, m) {
  if (!box) return; var e = box.querySelector(":scope > .sy"); if (!e) { e = document.createElement("div"); e.setAttribute("aria-hidden", "true"); box.insertBefore(e, box.firstChild); }
  var still = !FX.on(), is = /^(world|atlas|orbit|j\d)$/.test(name) ? name + (m || "") : name; if (e.__is !== is) { still = still || !e.__is; e.__is = is; now = m; e.innerHTML = PLACES[name](); if (!still && e.animate) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FX.dur(700) }); }
  e.className = "sy sy-" + name + (m ? " sy-" + m : "") + (!FX.on() ? " still" : "");
}

/* the Animations switch counts at once, also in a menu that is not drawn again */
document.addEventListener("click", function () { setTimeout(function () { var off = !FX.on(); document.querySelectorAll(".sy").forEach(function (e) { e.classList.toggle("still", off); }); }, 0); });

/* the window above a start menu: the scene, and two lines under it */
function hero(box, name, small, big) {
  if (!box) return; set(box, name); var c = box.querySelector(".sy-cap"); if (!c) { c = document.createElement("div"); c.className = "sy-cap"; c.innerHTML = "<small></small><b></b>"; box.appendChild(c); } c.firstChild.textContent = small; c.lastChild.textContent = big;
}

/* ---------- short effects ---------- */
function put(cls, html) { var l = document.getElementById("fxlayer"); if (!l) { l = document.createElement("div"); l.id = "fxlayer"; l.setAttribute("aria-hidden", "true"); document.body.appendChild(l); } var e = document.createElement("div"); e.className = cls; e.innerHTML = html || ""; l.appendChild(e); return e; }
function run(e, k, ms, o) { return e.animate(k, Object.assign({ duration: FX.dur(ms), easing: "cubic-bezier(.2,.8,.25,1)", fill: "both" }, o)); }
function gone(e, ms) { setTimeout(function () { e.remove(); }, FX.dur(ms)); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

/* a case file falls on the desk and opens. A tap is enough to skip it */
function file(o) {
  if (!FX.on()) return; var e = put("sy-file", '<div class="sy-folder"><div class="sy-back"><b>' + esc(o.title) + "</b><small>" + esc(o.sub || "") + '</small></div><div class="sy-front"><i>' + (o.ic || "🔎") + "</i><em>" + esc(o.stamp || "") + "</em></div></div>"), f = e.firstChild, c = f.lastChild;
  FX.sound("swoosh"); run(f, [{ transform: "translateY(-70vh) rotate(-14deg) scale(1.2)" }, { transform: "rotate(-3deg) scale(1)" }], 480); run(c, [{ transform: "rotateY(0)" }, { transform: "rotateY(-168deg)" }], 620, { delay: FX.dur(620) });
  run(e, [{ opacity: 1 }, { opacity: 0 }], 320, { delay: FX.dur(1750), easing: "ease-in" }); var off = function () { e.remove(); document.removeEventListener("pointerdown", off, true); }; document.addEventListener("pointerdown", off, true); setTimeout(off, FX.dur(2100));
}
/* the hands of a clock run forwards or backwards while the era changes; there: what happens behind it, half way through */
function clock(o, there) {
  if (!FX.on()) { there(); return; }
  var t = ""; for (var i = 0; i < 12; i++) t += '<i style="--a:' + i * 30 + 'deg"></i>'; var e = put("sy-clock e" + o.era, '<div class="sy-dial">' + t + '<b class="h"></b><b class="m"></b></div><strong>' + esc(o.title) + "</strong><small>" + esc(o.sub || "") + "</small>"), k = o.back ? -1 : 1, D = e.firstChild;
  run(e, [{ clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(80% at 50% 50%)", offset: .34 }, { clipPath: "circle(80% at 50% 50%)", offset: .68, opacity: 1 }, { clipPath: "circle(80% at 50% 50%)", opacity: 0 }], 1250, { easing: "ease-in-out" });
  run(D.querySelector(".h"), [{ transform: "rotate(0)" }, { transform: "rotate(" + 210 * k + "deg)" }], 1150, { easing: "ease-in-out" }); run(D.querySelector(".m"), [{ transform: "rotate(0)" }, { transform: "rotate(" + 1080 * k + "deg)" }], 1150, { easing: "ease-in-out" });
  FX.sound("rift"); setTimeout(there, FX.dur(430)); gone(e, 1300);
}
/* black feathers sink down to the plan, one for each step it takes; without a target they fall over the whole table */
function feathers(n, to) {
  if (!FX.on()) return; var r = to && FX.rectOf(to); n = Math.min(n, LITE ? 5 : 14);
  for (var i = 0; i < n; i++) { var e = put("sy-feather"), x = r ? r.x + r.w * (.2 + .6 * Math.random()) : Math.random() * innerWidth, y = r ? r.y + r.h / 2 : innerHeight + 60, d = 60 + Math.random() * 60, a = Math.random() * 80 - 40;
    run(e, [{ transform: "translate(" + (x - d) + "px," + (r ? y - 190 : -80) + "px) rotate(" + a + "deg)", opacity: 0 }, { transform: "translate(" + (x + d) + "px," + (r ? y - 110 : innerHeight * .35) + "px) rotate(" + (a + 90) + "deg)", opacity: 1, offset: .4 }, { transform: "translate(" + (x - d * .4) + "px," + (r ? y - 40 : innerHeight * .7) + "px) rotate(" + (a - 20) + "deg)", opacity: 1, offset: .75 }, { transform: "translate(" + x + "px," + y + "px) rotate(" + (a + 60) + "deg) scale(.6)", opacity: 0 }], r ? 1300 : 2300, { delay: FX.dur(i * (r ? 120 : 90)), easing: "ease-in-out" }).onfinish = (function (e) { return function () { e.remove(); }; })(e); }
}
/* a red string from one thing to another, pinned at both ends */
function string(a, b, ms) {
  if (!FX.on()) return; var p = FX.rectOf(a), q = FX.rectOf(b); if (!p || !q) return; var x = p.x + p.w / 2, y = p.y + 10, u = q.x + q.w / 2, v = q.y + 10, c = Math.hypot(u - x, v - y), e = put("sy-string", '<svg width="100%" height="100%"><path pathLength="1" d="M' + x + " " + y + "Q" + (x + u) / 2 + " " + ((y + v) / 2 + Math.min(70, c * .22)) + " " + u + " " + v + '"/><circle cx="' + x + '" cy="' + y + '" r="6"/><circle cx="' + u + '" cy="' + v + '" r="6"/></svg>'), s = e.querySelector("path");
  run(s, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 420, { easing: "ease-out" }); run(e, [{ opacity: 1 }, { opacity: 0 }], 260, { delay: FX.dur((ms || 900) - 260) }); gone(e, ms || 900);
}
/* footprints from one place on a map to the next */
function walk(a, b) {
  if (!FX.on()) return; var p = FX.rectOf(a), q = FX.rectOf(b); if (!p || !q) return; var x = p.x + p.w / 2, y = p.y + p.h / 2, dx = q.x + q.w / 2 - x, dy = q.y + q.h / 2 - y, L = Math.hypot(dx, dy), n = Math.min(LITE ? 7 : 12, Math.floor(L / 34)), g = Math.atan2(dy, dx);
  for (var i = 1; i <= n; i++) { var k = i / (n + 1), o = (i % 2 ? 1 : -1) * 7, e = put("sy-foot"); e.style.cssText = "left:" + (x + dx * k - Math.sin(g) * o) + "px;top:" + (y + dy * k + Math.cos(g) * o) + "px;rotate:" + (g * 57.3 + 90) + "deg"; run(e, [{ opacity: 0, transform: "scale(1.5)" }, { opacity: .9, transform: "none", offset: .15 }, { opacity: .9, offset: .6 }, { opacity: 0, transform: "none" }], 1100, { delay: FX.dur(i * 55) }).onfinish = (function (e) { return function () { e.remove(); }; })(e); }
}
/* the scene of the battle changes: three bands sweep over the table and say where you are now */
function sweep(o) {
  if (!FX.on()) return; var old = document.querySelector(".sy-sweep"); if (old) old.remove(); var e = put("sy-sweep", "<i></i><i></i><i></i><b><u>" + esc(o.ic) + "</u>" + esc(o.title) + "</b>"), b = e.lastChild;
  e.querySelectorAll("i").forEach(function (x, n) { run(x, [{ transform: "translateX(-130%) skewX(-18deg)" }, { transform: "translateX(0) skewX(-18deg)", offset: .36 }, { transform: "translateX(0) skewX(-18deg)", offset: .6 }, { transform: "translateX(130%) skewX(-18deg)" }], 1050, { delay: FX.dur(n * 60), easing: "ease-in-out" }); });
  run(b, [{ transform: "translateX(-40px) scale(.9)", opacity: 0 }, { transform: "none", opacity: 1, offset: .35 }, { transform: "none", opacity: 1, offset: .65 }, { transform: "translateX(50px)", opacity: 0 }], 1100); FX.sound("swoosh"); gone(e, 1260);
}
/* a stamp over something that is about to be drawn again */
function mark(r, text, cls) { if (!FX.on() || !r) return; var e = put("sy-mark", '<span class="sy-stamp ' + (cls || "") + '">' + esc(text) + "</span>"); e.style.cssText = "left:" + (r.x + r.w / 2) + "px;top:" + (r.y + r.h / 2) + "px"; run(e, [{ transform: "scale(3)", opacity: 0 }, { transform: "scale(.94)", opacity: 1, offset: .22 }, { transform: "none", opacity: 1, offset: .75 }, { transform: "none", opacity: 0 }], 1500, { easing: "ease-in" }); gone(e, 1550); }
/* a rubber stamp comes down on something */
function stamp(box, text, cls) { if (!box) return; var was = box.querySelector(":scope > .sy-stamp"); if (was) was.remove(); var e = document.createElement("span"); e.className = "sy-stamp " + (cls || ""); e.setAttribute("aria-hidden", "true"); e.textContent = text; box.appendChild(e); if (FX.on()) { run(e, [{ transform: "rotate(-11deg) scale(3.4)", opacity: 0 }, { transform: "rotate(-11deg) scale(.94)", opacity: 1, offset: .7 }, { transform: "rotate(-11deg) scale(1)", opacity: 1 }], 420, { delay: FX.dur(500), easing: "ease-in" }); setTimeout(function () { FX.sound("clash"); if (box.isConnected) FX.shake(box); }, FX.dur(800)); } }
/* a number counts up to what it is */
function count(e, to) { if (!e || !FX.on() || to < 1) return; var t0 = performance.now(), T = FX.dur(900); e.textContent = 0; (function tick(t) { var k = Math.min(1, Math.max(0, (t - t0) / T)); if (!e.isConnected) return; e.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0); setTimeout(function () { e.textContent = to; }, T + 120); }
/* the lines of a text come one sentence after another, as if somebody were telling it */
function tell(p) { if (!p || !FX.on() || p.children.length) return; var t = p.textContent, l = t.match(/[^.!?…]+[.!?…]+[”’"]*\s*|[^.!?…]+$/g); if (!l || l.length < 2) return; p.textContent = ""; l.forEach(function (x, i) { var s = document.createElement("span"); s.textContent = x; p.appendChild(s); run(s, [{ opacity: 0 }, { opacity: 1 }], 420, { delay: FX.dur(90 + i * 170), easing: "ease-out" }); }); }
/* a place that nobody had seen before turns over */
function reveal(e) { if (e && FX.on()) run(e, [{ transform: "perspective(700px) rotateY(-88deg)", opacity: .3 }, { transform: "perspective(700px) rotateY(12deg)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], 620, { fill: "backwards" }); }

/* whoever leaves the table takes the effects along */
function clear() { var l = document.getElementById("fxlayer"); if (l) l.querySelectorAll(":scope > [class^='sy-']").forEach(function (e) { e.remove(); }); }

window.ConanScenery = { hero: hero, sweep: sweep, mark: mark, set: set, clear: clear, file: file, clock: clock, feathers: feathers, string: string, walk: walk, stamp: stamp, count: count, tell: tell, reveal: reveal, names: Object.keys(PLACES) };
})();
