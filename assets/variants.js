/* The page where you choose a variant (variants.html). Without this file all six are simply listed under each other.
   Tabs change the stage, a wish ("Solve a mystery") dims the variants that do not fit, "Surprise me" lets a light run over the tabs,
   and the button at the bottom plays the music of the variant on show (assets/music.js). */
(function () {
"use strict";
var html = document.documentElement, $ = function (id) { return document.getElementById(id); }, stage = $("vrStage"), FX = window.ConanFX;
var tabs = [].slice.call(document.querySelectorAll(".vr-tab")), panels = [].slice.call(stage.querySelectorAll(".vr-panel")), KEY = "conanVariant", cur = -1, wipe = null, run = 0, listen = false;
function L(en, vi) { return html.lang === "vi" ? vi : en; }
function moving() { return html.classList.contains("mo"); }
/* One Case, Three Times had a tab of its own once: old links and an old choice lead to Beika */
function at(id) { if (id === "time") id = "beika"; return tabs.findIndex(function (t) { return t.dataset.v === id; }); }

$("vrTabs").setAttribute("role", "tablist"); $("vrAsk").hidden = false;
/* the panels get other names, or the browser would scroll a link such as #cluedo past the tabs */
tabs.forEach(function (t, i) { panels[i].id = "vr-" + t.dataset.v; t.setAttribute("role", "tab"); t.setAttribute("aria-controls", panels[i].id); panels[i].setAttribute("role", "tabpanel"); panels[i].setAttribute("aria-labelledby", t.id); });

function show(i, first) {
  panels.forEach(function (p, n) { p.classList.toggle("on", n === i); }); stage.classList.add("ready"); music();
  if (first || !moving()) return;
  var p = panels[i], go = function (el, k, d, ms) { el.animate(k, { duration: ms, delay: d, easing: "cubic-bezier(.2,.8,.25,1)", fill: "backwards" }); };
  [].forEach.call(p.querySelector(".vr-words").children, function (e, n) { go(e, [{ opacity: 0, translate: "-22px 0" }, { opacity: 1, translate: "0 0" }], 120 + n * 60, 380); });
  [].forEach.call(p.querySelectorAll(".vr-cards img"), function (e, n) { go(e, [{ opacity: 0, translate: "140px -60px", rotate: "40deg" }, { opacity: 1, translate: "0 0", rotate: "0deg" }], 180 + n * 110, 520); });
}
/* i: which variant; first: the page has just opened */
function pick(i, first) {
  if (i < 0 || i === cur) return; cur = i;
  tabs.forEach(function (t, n) { t.setAttribute("aria-selected", String(n === i)); t.tabIndex = n === i ? 0 : -1; });
  try { localStorage.setItem(KEY, tabs[i].dataset.v); } catch (e) {}
  if (first || !moving()) { if (wipe) { wipe.remove(); wipe = null; } show(i, first); return; }
  /* a dark band sweeps over the stage; behind it the scene changes. Choosing again on the way only changes what appears */
  if (wipe) return;
  var w = wipe = document.createElement("i"); w.className = "vr-wipe"; stage.appendChild(w);
  w.animate([{ transform: "translateX(-101%)" }, { transform: "none" }], { duration: 210, easing: "ease-in", fill: "forwards" }).onfinish = function () {
    if (wipe !== w) return; show(cur);
    w.animate([{ transform: "none" }, { transform: "translateX(101%)" }], { duration: 260, easing: "ease-out", fill: "forwards" }).onfinish = function () { w.remove(); if (wipe === w) wipe = null; if (!panels[cur].classList.contains("on")) show(cur); };
  };
}
function choose(i) { pick(i); try { history.replaceState(null, "", "#" + tabs[i].dataset.v); } catch (e) {} }

$("vrTabs").addEventListener("click", function (e) { var t = e.target.closest(".vr-tab"); if (!t || e.metaKey || e.ctrlKey) return; e.preventDefault(); stop(); choose(tabs.indexOf(t)); });
$("vrTabs").addEventListener("keydown", function (e) {
  var n = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (e.key === " ") n = tabs.indexOf(e.target.closest(".vr-tab"));
  if (n === undefined || n !== n) return; e.preventDefault(); stop(); n = (n + tabs.length) % tabs.length; choose(n); tabs[n].focus();
});

/* ---------- a wish, or chance ---------- */
var chips = [].slice.call(document.querySelectorAll("[data-tag]"));
function fits(t, tag) { return t.dataset.tags.split(" ").indexOf(tag) > -1; }
function wish(tag) {
  chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.dataset.tag === tag)); });
  tabs.forEach(function (t) { t.classList.toggle("no", !!tag && !fits(t, tag)); });
  if (tag && !fits(tabs[cur], tag)) choose(tabs.findIndex(function (t) { return fits(t, tag); }));
}
function stop() { run++; tabs.forEach(function (t) { t.classList.remove("spot"); }); }
$("vrAsk").addEventListener("click", function (e) {
  var b = e.target.closest("button"); if (!b) return; stop();
  if (b.dataset.tag) { wish(b.getAttribute("aria-pressed") === "true" ? "" : b.dataset.tag); return; }
  /* chance keeps to the wish, if there is one, and never lands on the variant already on show */
  var can = tabs.map(function (t, i) { return i; }).filter(function (i) { return i !== cur && !tabs[i].classList.contains("no"); }); if (!can.length) { wish(""); can = tabs.map(function (t, i) { return i; }).filter(function (i) { return i !== cur; }); }
  var to = can[Math.floor(Math.random() * can.length)]; if (!moving()) { choose(to); return; }
  var me = run, left = 10, n = ((to - left) % tabs.length + tabs.length) % tabs.length;
  (function hop() {
    if (me !== run) return; tabs.forEach(function (t, i) { t.classList.toggle("spot", i === n); });
    if (!left) { setTimeout(function () { if (me !== run) return; stop(); choose(to); }, 420); return; }
    left--; n = (n + 1) % tabs.length; setTimeout(hop, 60 + (10 - left) * (10 - left) * 2.4);
  })();
});

/* ---------- its music ---------- */
function music() {
  var M = window.ConanMusic; if (!FX || !M || cur < 0) return;
  M.sync(listen, Object.assign({}, FX.settings, { music: true }), { style: panels[cur].dataset.music });
  var b = $("vrListen"), n = M.title(); $("vrMusic").hidden = false; b.setAttribute("aria-pressed", String(listen));
  b.textContent = listen ? "◼ " + L(n[0], n[1]) : "♪ " + L("Hear its music", "Nghe nhạc");
  $("vrVol").innerHTML = listen ? FX.slider("volMusic", L("Music volume", "Âm lượng nhạc nền")) : "";
}
$("vrListen").addEventListener("click", function () { listen = !listen; music(); });
document.addEventListener("conan-lang", music);

/* ---------- the button remembers a campaign you have started ---------- */
function labels() {
  var on = [["conanBeika", "C"], ["conanBeikaTime", "X"], ["conanBeikaDream", "C"], ["conanBeikaLost", "C"]].some(function (x) { try { return !!JSON.parse(localStorage.getItem(x[0]))[x[1]]; } catch (e) { return false; } });
  if (on) panels[at("beika")].querySelector(".vr-go").textContent = L("Continue your campaign", "Tiếp tục chiến dịch");
}
document.addEventListener("conan-lang", labels); labels();

/* the cards lean toward the pointer; the scene rests while nobody can see it */
stage.addEventListener("pointermove", function (e) {
  if (e.pointerType === "touch" || !moving() || cur < 0) return; var r = stage.getBoundingClientRect(), c = panels[cur].querySelector(".vr-cards");
  c.style.setProperty("--px", ((e.clientX - r.left) / r.width - .5).toFixed(3)); c.style.setProperty("--py", ((e.clientY - r.top) / r.height - .5).toFixed(3));
}, { passive: true });
if (window.IntersectionObserver) new IntersectionObserver(function (l) { stage.classList.toggle("rest", !l[l.length - 1].isIntersecting); }).observe(stage);

function fromLink() { return at(location.hash.slice(1)); }
window.addEventListener("hashchange", function () { if (fromLink() > -1) pick(fromLink()); });
var first = fromLink(); if (first < 0) try { first = at(localStorage.getItem(KEY)); } catch (e) {}
pick(Math.max(0, first), true);
if (fromLink() > -1) window.addEventListener("load", function () { if (document.activeElement === document.body) scrollTo(0, 0); });
})();
