(function () {
  "use strict";
  var cp = window.cp;
  if (!cp || !cp.movie) { console.error("[next] window.cp introuvable — sélectionne la frame du module."); return; }

  function currentSlideIndex() {
    if (cp.info && typeof cp.info.currentSlide !== "undefined") return cp.info.currentSlide;
    var st = cp.movie.stage;
    if (st) return st.currentSlideIndex != null ? st.currentSlideIndex
             : st.slideIndex != null ? st.slideIndex
             : st.currentSlide != null ? st.currentSlide : -1;
    return -1;
  }

  function currentSlideObjectNames() {
    var st = cp.movie.stage, idx = currentSlideIndex(), names = [];
    if (st && st.currentSlideObjectIDs) names = st.currentSlideObjectIDs.slice();
    else if (st && st.currentSlideIDs)  names = st.currentSlideIDs.slice();
    else if (cp.movie.slides && cp.movie.slides[idx]) {
      var s = cp.movie.slides[idx];
      if (Array.isArray(s.o)) names = s.o.slice();
      else if (Array.isArray(s.objects)) names = s.objects.slice();
      else if (Array.isArray(s.ids)) names = s.ids.slice();
    }
    if (!names.length && cp.D) Object.keys(cp.D).forEach(function (k) { names.push(k); });
    return names;
  }

  function unblockNextButton() {
    var names = currentSlideObjectNames(), patched = 0;
    names.forEach(function (name) {
      var d = cp.D && cp.D[name];
      if (!d) return;

      // Détecte un bouton « suivant » : action = jumpToNextSlide, ou nom Button/Next/Suivant
      var isNext = false;
      try {
        var ev = d.ev || d.events || (d.o && d.o.ev) || [];
        (Array.isArray(ev) ? ev : [ev]).forEach(function (e) {
          if (!e) return;
          var candidates = [];
          if (e.act)     candidates.push(e.act);
          if (e.action)  candidates.push(e.action);
          if (e.actions) candidates = candidates.concat(e.actions);
          candidates.forEach(function (c) {
            var s = (typeof c === "string") ? c : (c && c.n ? c.n : "");
            if (/jumpToNextSlide|goNextSlide|nextSlide|goToNextSlide/i.test(s)) isNext = true;
          });
        });
      } catch (e) {}
      if (!isNext && /^(Button|Next|Suivant)/i.test(String(name))) isNext = true;
      if (!isNext) return;

      // Abaisse le « from frame » à 0 → bouton visible dès le début de la slide
      ["from", "stframe", "startFrame", "ff", "appearFrame"].forEach(function (p) {
        if (typeof d[p] === "number" && d[p] > 0) { d[p] = 0; patched++; }
        if (d.o && typeof d.o[p] === "number" && d.o[p] > 0) { d.o[p] = 0; patched++; }
      });
      try { if (typeof cp.show === "function") cp.show(name); } catch (e) {}
    });
    console.log("[next] slide", currentSlideIndex(), "— bouton suivant débloqué (" + patched + " patchs)");
  }

  // Hook sur chaque entrée de slide
  try {
    if (cp.events && typeof cp.events.addEventListener === "function") {
      cp.events.addEventListener("CPAPI_SLIDEENTER", unblockNextButton);
      console.log("[next] hook CPAPI_SLIDEENTER installé");
    } else { throw "no events api"; }
  } catch (e) {
    var last = currentSlideIndex();
    setInterval(function () {
      var cur = currentSlideIndex();
      if (cur !== last) { last = cur; unblockNextButton(); }
    }, 400);
    console.log("[next] hook polling installé (400 ms)");
  }

  // Applique dès maintenant sur la slide courante
  unblockNextButton();
})();
