(function () {
  "use strict";

  // ---------- Result tabs ----------
  document.querySelectorAll("[data-tabs]").forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));

    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") next = tabs[0];
        if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  });

  // ---------- Before / after comparison ----------
  var compare = document.querySelector("[data-compare]");
  if (compare) {
    var stage = compare.querySelector(".compare-stage");
    var base = compare.querySelector(".compare-base");
    var ref = compare.querySelector(".compare-ref");
    var divider = compare.querySelector(".compare-divider");
    var refLabel = compare.querySelector("[data-ref-label]");
    var note = compare.querySelector("[data-scene-note]");

    var REFS = { input: "Input", onerestore: "OneRestore", moceir: "MoCE-IR", gt: "Ground truth" };
    var SCENES = {
      "haze": {
        name: "haze",
        size: [542, 365],
        note: "On haze, OneRestore introduces a color cast and MoCE-IR leaves residual haze, while CART preserves natural tones."
      },
      "haze-rain": {
        name: "haze + rain",
        size: [542, 365],
        note: "On haze + rain, both baselines keep visible rain streaks and washed-out colors, while CART removes the streaks cleanly and recovers sharper texture."
      },
      "low-haze-rain": {
        name: "low-light + haze + rain",
        size: [542, 347],
        note: "With low light, haze and rain combined, the baselines again leave streaks and washed-out colors; CART removes the streaks and recovers sharper texture."
      }
    };
    var state = { scene: "haze", ref: "input", pos: 50 };
    var token = 0;

    function src(scene, method) {
      return "static/images/compare/" + scene + "_" + method + ".jpg";
    }

    function preload(url) {
      return new Promise(function (resolve) {
        var im = new Image();
        im.onload = im.onerror = function () { resolve(); };
        im.src = url;
      });
    }

    function render() {
      var mine = ++token;
      var scene = SCENES[state.scene];
      var a = src(state.scene, "cart");
      var b = src(state.scene, state.ref);
      Promise.all([preload(a), preload(b)]).then(function () {
        if (mine !== token) return; // a newer selection won
        base.width = ref.width = scene.size[0];
        base.height = ref.height = scene.size[1];
        base.src = a;
        ref.src = b;
        base.alt = "CART restoration of the " + scene.name + " scene";
        ref.alt = REFS[state.ref] + " for the " + scene.name + " scene";
        refLabel.textContent = REFS[state.ref];
        note.textContent = scene.note;
      });
    }

    function setPos(p) {
      state.pos = Math.max(0, Math.min(100, p));
      stage.style.setProperty("--pos", state.pos + "%");
      divider.setAttribute("aria-valuenow", String(Math.round(state.pos)));
      divider.setAttribute("aria-valuetext", Math.round(state.pos) + "% of the " + REFS[state.ref].toLowerCase() + " shown");
    }

    function posFromEvent(e) {
      var r = stage.getBoundingClientRect();
      return ((e.clientX - r.left) / r.width) * 100;
    }

    var dragging = false;
    stage.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      dragging = true;
      stage.setPointerCapture(e.pointerId);
      setPos(posFromEvent(e));
      divider.focus({ preventScroll: true });
    });
    stage.addEventListener("pointermove", function (e) {
      if (dragging) setPos(posFromEvent(e));
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (type) {
      stage.addEventListener(type, function () { dragging = false; });
    });

    divider.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 10 : 2;
      var next = null;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = state.pos - step;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") next = state.pos + step;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = 100;
      if (next !== null) { e.preventDefault(); setPos(next); }
    });

    function bindGroup(attr, key) {
      var buttons = compare.querySelectorAll("[data-" + attr + "]");
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          state[key] = btn.getAttribute("data-" + attr);
          buttons.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
          setPos(state.pos);
          render();
        });
      });
    }
    bindGroup("scene", "scene");
    bindGroup("ref", "ref");
  }

  // ---------- Copy BibTeX ----------
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    var label = btn.querySelector("span");
    btn.addEventListener("click", function () {
      var text = document.querySelector(btn.getAttribute("data-copy")).textContent;
      var done = function (ok) {
        label.textContent = ok ? "Copied" : "Press ⌘/Ctrl+C";
        setTimeout(function () { label.textContent = "Copy"; }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        document.body.removeChild(ta);
        done(ok);
      }
    });
  });

  // ---------- Highlight the current section in the top nav ----------
  var links = document.querySelectorAll(".topnav-links a");
  if ("IntersectionObserver" in window && links.length) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    // sections without their own link highlight the closest preceding one
    var sections = document.querySelectorAll("header[id], main section[id]");
    var linkFor = {};
    var last = null;
    sections.forEach(function (sec) {
      if (byId[sec.id]) last = byId[sec.id];
      linkFor[sec.id] = last;
    });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove("active"); });
        var link = linkFor[entry.target.id];
        if (!link) return;
        link.classList.add("active");
        // keep the active link visible when the nav strip scrolls (small screens)
        var strip = link.parentElement;
        if (strip.scrollWidth > strip.clientWidth) {
          strip.scrollTo({ left: link.offsetLeft - strip.offsetLeft - 16, behavior: "smooth" });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (sec) { observer.observe(sec); });
  }
})();
