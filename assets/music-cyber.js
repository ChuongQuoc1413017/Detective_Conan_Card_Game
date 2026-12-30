/* "Packet Trace": the music of Cyber Sleuth, written for this site and played live like the rest (assets/music.js). A ticking pulse, a low
   synthetic bass and a short tune that keeps asking the same question; every second time round a reed answers. */
(function () {
"use strict";
if (!window.ConanMusic || !ConanMusic.add) return;
/* [bass, notes of the chord, tune: eighth it starts on, length, note] */
var B = [
  [33, [57, 60, 64, 67], [[0, 2, 76], [3, 1, 74], [4, 3, 71]]], [33, [57, 60, 64, 67], [[2, 1, 69], [3, 1, 71], [4, 4, 72]]],
  [29, [57, 60, 65, 69], [[0, 2, 77], [3, 1, 76], [4, 3, 72]]], [31, [55, 59, 62, 66], [[2, 1, 71], [3, 1, 74], [4, 4, 78]]],
  [33, [57, 60, 64, 71], [[0, 3, 79], [4, 1, 76], [5, 2, 72]]], [28, [55, 59, 64, 67], [[0, 2, 71], [3, 1, 67], [4, 3, 64]]],
  [29, [57, 60, 64, 65], [[1, 1, 69], [2, 1, 72], [3, 1, 76], [4, 4, 77]]], [28, [56, 59, 62, 64], [[0, 2, 76], [3, 1, 74], [4, 4, 68]]]];
ConanMusic.add(function (K) {
  var I = K.I, beat = 60 / 104, LITE = K.LITE;
  return { cyber: { n: ["Packet Trace", "Lần theo gói tin"], vol: 1.25, bar: function (c, o, n, t) {
    var b = B[n % 8], lead = n >= 4, two = n % 16 > 7, i;
    for (i = 0; i < 8; i++) {
      I.bass(c, o, t + i * beat / 2, b[0] + (i % 4 === 3 ? 12 : 0), beat * .4, i % 2 ? .1 : .16);
      if (!LITE || i % 2 === 0) K.osc(c, "square", K.hz(b[1][[0, 2, 1, 3, 2, 0, 3, 1][i]] + 12), t + i * beat / 2, t + i * beat / 2 + .2, K.env(c, K.low(c, 1500, o), t + i * beat / 2, .004, .022, .05));
    }
    I.strings(c, o, t, b[1][0], beat * 3.9, true, .02);
    if (n >= 2) { I.drum(c, o, t, .2); I.drum(c, o, t + 2.5 * beat, .13); }
    if (lead) b[2].forEach(function (x) { (two ? I.reed : I.vibe)(c, o, t + x[0] * beat / 2, x[2] - (two ? 12 : 0), x[1] * beat / 2); });
    return t + 4 * beat;
  } } };
});
})();
