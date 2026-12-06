/* ZhioStudio — scroll showcase driver.
   One pinned stage, three sample-site scenes, driven purely by scroll
   position: the Ember burger assembles from its layer PNGs, Noir
   Essence's bottle closes in as its veil lifts, Anar's plate rises,
   and the studio finale fades in. Transforms/opacity only. */
(function () {
  var section = document.getElementById("scrollshow");
  if (!section) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var stage = document.getElementById("ss-stage");
  var burger = document.getElementById("ss-burger");
  var layers = Array.prototype.slice.call(burger.querySelectorAll(".ss-layer"));
  var ember = document.getElementById("ss-scene-ember");
  var noir = document.getElementById("ss-scene-noir");
  var noirImg = document.getElementById("ss-noir-img");
  var noirVeil = document.getElementById("ss-noir-veil");
  var anar = document.getElementById("ss-scene-anar");
  var anarFrame = document.getElementById("ss-anar-frame");
  var finale = document.getElementById("ss-finale");
  var bar = document.getElementById("ss-progress-bar");
  var hint = document.getElementById("ss-scrollhint");

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var spread = 30;
  function measure() {
    if (!burger.offsetHeight) return;
    spread = clamp((stage.clientHeight * 0.94 - burger.offsetHeight) / (layers.length - 1), 10, 40);
  }

  var mid = (layers.length - 1) / 2;

  function render() {
    var rect = section.getBoundingClientRect();
    var total = section.offsetHeight - window.innerHeight;
    var p = total > 0 ? clamp(-rect.top / total, 0, 1) : 0;

    /* Scene 1 — Ember: layers fly together over the first stretch */
    var q = easeOut(seg(p, 0.015, 0.30));
    var k = 1 - q;
    for (var i = 0; i < layers.length; i++) {
      var d = i - mid;
      var drift = (i % 2 ? 1 : -1) * 12 * k;
      layers[i].style.transform =
        "translate3d(" + drift.toFixed(1) + "px," + (d * spread * k).toFixed(1) + "px,0) rotate(" + (d * 1.15 * k).toFixed(2) + "deg)";
      var lab = layers[i].querySelector(".ss-lab");
      if (lab) lab.style.opacity = clamp(1.15 - q * 1.6, 0, 1).toFixed(2);
    }
    burger.style.transform = "translateY(" + (-14 * seg(p, 0.30, 0.44)).toFixed(1) + "px)";
    var eOut = seg(p, 0.385, 0.455);
    ember.style.opacity = (1 - eOut).toFixed(3);
    ember.style.transform = "translateY(" + (-36 * eOut).toFixed(1) + "px)";
    ember.style.pointerEvents = eOut > 0.5 ? "none" : "auto";

    /* Scene 2 — Noir Essence: fade in, bottle closes in, veil lifts */
    var nIn = seg(p, 0.415, 0.475);
    var nOut = seg(p, 0.665, 0.725);
    noir.style.opacity = (nIn * (1 - nOut)).toFixed(3);
    noir.style.pointerEvents = nIn > 0.5 && nOut < 0.5 ? "auto" : "none";
    var nZoom = easeInOut(seg(p, 0.415, 0.725));
    noirImg.style.transform = "scale(" + (1.18 - 0.16 * nZoom).toFixed(3) + ")";
    noirVeil.style.opacity = (1 - 0.45 * seg(p, 0.45, 0.66)).toFixed(3);

    /* Scene 3 — Anar: plate rises into frame */
    var aIn = seg(p, 0.695, 0.765);
    var aDim = seg(p, 0.895, 0.965);
    anar.style.opacity = (aIn * (1 - 0.72 * aDim)).toFixed(3);
    anar.style.pointerEvents = aIn > 0.5 && aDim < 0.5 ? "auto" : "none";
    var aRise = easeOut(seg(p, 0.695, 0.83));
    anarFrame.style.transform = "translateY(" + (46 * (1 - aRise)).toFixed(1) + "px) scale(" + (0.955 + 0.045 * aRise).toFixed(3) + ")";

    /* Finale */
    var fIn = seg(p, 0.90, 0.97);
    finale.style.opacity = fIn.toFixed(3);
    finale.style.pointerEvents = fIn > 0.5 ? "auto" : "none";

    /* Chrome: progress bar + scroll hint */
    bar.style.width = (p * 100).toFixed(1) + "%";
    hint.style.opacity = (1 - seg(p, 0.0, 0.035)).toFixed(2);
  }

  var ticking = false;
  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(function () { render(); ticking = false; });
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { measure(); onScroll(); });
  window.addEventListener("load", function () { measure(); render(); });
  measure();
  render();
})();
