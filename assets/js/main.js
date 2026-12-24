/* ══════════════════════════════════════════════════════════════
   CHAKIB KADI — interaction layer
   Vanilla JS, no dependencies.

   Motion rules this file sticks to:
     · transform and opacity only, never width/height/top/left
     · one entrance per element, no stacked effects
     · no custom cursor, no cursor follower, no parallax
     · everything is visible if this script never runs
   ══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var body = document.body;

  var reduced  = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isNarrow = function () { return window.matchMedia("(max-width:880px)").matches; };
  var isShort  = function () { return window.matchMedia("(max-height:680px) and (min-width:881px)").matches; };

  var PROJECTS = window.PROJECTS || [];
  /* Set by buildReel once the reel exists; called by the Vimeo sync when
     the account turns out to hold more films than data.js lists. */
  var reelSync = null;
  var SHOWREEL = window.SHOWREEL || null;
  var CONTACT  = window.CONTACT  || {};
  var SERVICES = window.SERVICES || [];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* ── 1 · name, split for the entrance ──────────────────────── */
  (function kineticType() {
    var el = $("[data-kinetic]");
    if (!el) return;
    var text = el.textContent.trim();
    el.textContent = "";
    el.setAttribute("aria-label", text);
    text.split("").forEach(function (ch, i) {
      var s = document.createElement("span");
      s.className = "ch";
      s.style.setProperty("--i", i);
      s.textContent = ch === " " ? "\u00A0" : ch;
      s.setAttribute("aria-hidden", "true");
      el.appendChild(s);
    });
  })();

  /* ── 2 · content from data.js ──────────────────────────────── */
  (function buildStatic() {
    var sv = $("#services");
    if (sv) {
      if (SERVICES.length) {
        /* written as a sentence, not a row of pills or a dot-separated string */
        var list = SERVICES.slice();
        var last = list.pop();
        sv.textContent = list.join(", ") + (list.length ? " and " : "") + last + ".";
      } else { sv.remove(); }
    }

    var status = $("#statusLine");
    if (status) {
      if (CONTACT.available === false) status.remove();
      else if (CONTACT.availableText) status.textContent = CONTACT.availableText;
    }

    var wrap = $("#contactBlock");
    if (!wrap) return;
    var html = "";
    if (CONTACT.email) {
      html += '<a class="contact__line" href="mailto:' + esc(CONTACT.email) + '">' + esc(CONTACT.email) + "</a>";
    }
    if (CONTACT.phone) {
      html += '<a class="contact__line" href="tel:' + esc(CONTACT.phone.replace(/\s+/g, "")) + '">' + esc(CONTACT.phone) + "</a>";
    }
    if (CONTACT.location) html += '<p class="contact__meta">' + esc(CONTACT.location) + "</p>";
    if (CONTACT.socials && CONTACT.socials.length) {
      html += '<div class="socials">' + CONTACT.socials.map(function (s) {
        return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + "</a>";
      }).join("") + "</div>";
    }
    wrap.innerHTML = html;
  })();

  /* ── 3 · reveals ───────────────────────────────────────────── */
  function ink(scope)   { $$("[data-reveal]", scope || document).forEach(function (el) { el.classList.add("is-inked"); }); }
  function unink(scope) { $$("[data-reveal]", scope || document).forEach(function (el) { el.classList.remove("is-inked"); }); }

  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("is-inked"); });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$("[data-reveal]").forEach(function (el) { io.observe(el); });
  } else {
    ink();
  }

  /* ── 4 · intro ─────────────────────────────────────────────── */
  var introEl = $("#intro");

  (function intro() {
    var count = $("#introCount");
    var fill  = $("#introFill");
    if (!introEl) return;

    function finish() {
      body.classList.remove("is-loading");
      body.classList.add("is-ready", "is-cinema");
      window.setTimeout(function () { if (introEl) introEl.remove(); }, 900);
      remeasure();
      window.setTimeout(function () { ink($(".panel.is-active")); ink($(".brand")); }, 220);
    }

    if (reduced) {
      if (count) count.textContent = "100";
      if (fill) fill.style.transform = "scaleX(1)";
      finish();
      return;
    }

    var n = 0;
    var tick = window.setInterval(function () {
      n += Math.max(1, Math.round((100 - n) * 0.085));
      if (n >= 100) { n = 100; window.clearInterval(tick); window.setTimeout(finish, 300); }
      if (count) count.textContent = n < 10 ? "00" + n : n < 100 ? "0" + n : "100";
      if (fill)  fill.style.transform = "scaleX(" + (n / 100) + ")";
    }, 25);
  })();

  /* ── 5 · project index ─────────────────────────────────────── */
  var still      = $("#still");
  var stillVideo = $("#stillVideo");

  /* Title scramble: letters resolve left to right, like a credit roll.
     The width is locked first so the row cannot jitter mid-scramble. */
  var GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*/-+";

  /* Letter-scramble on project titles. Off: swapping glyphs frame by frame
     fights the smooth wipe next to it, and proportional letters make the
     line twitch. Set to true to bring it back. */
  var SCRAMBLE_TITLES = false;
  var SCRAMBLE_MS = 340;

  function stopScramble(el, finalText) {
    if (!el) return;
    if (el._raf) { cancelAnimationFrame(el._raf); el._raf = null; }
    el.textContent = finalText;
  }

  /* Driven by elapsed time, not frame count. Frame-counted animation drags
     out on a slow or backgrounded tab, which made this read as broken. */
  function scramble(el, finalText) {
    if (reduced) return;
    if (el._raf) { cancelAnimationFrame(el._raf); el._raf = null; }

    if (!el._locked) {
      el.style.minWidth = el.getBoundingClientRect().width + "px";
      el._locked = true;
    }

    var chars = finalText.split("");
    var n = chars.length;
    var started = null;

    function run(now) {
      if (started === null) started = now;
      var t = Math.min(1, (now - started) / SCRAMBLE_MS);

      var out = "";
      for (var i = 0; i < n; i++) {
        var from = (i / n) * 0.7;          /* this letter starts churning */
        var to   = from + 0.3;             /* and settles here           */
        if (chars[i] === " " || t >= to)  out += chars[i];
        else if (t >= from)               out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        else                              out += chars[i];
      }
      el.textContent = out;

      if (t < 1) el._raf = requestAnimationFrame(run);
      else { el.textContent = finalText; el._raf = null; }
    }

    el._raf = requestAnimationFrame(run);
  }

  /* Called once at load, and again if the Vimeo sync finds more films than
     data.js lists. Every row is thrown away and rebuilt, so the listeners
     go with the nodes they were attached to and nothing accumulates. */
  function buildIndex() {
    var list = $("#projectIndex");
    if (!list) return;

    list.innerHTML = "";

    if (!PROJECTS.length) {
      list.innerHTML = '<li class="row"><p style="color:var(--muted);padding:12px 0">Projects coming soon.</p></li>';
      return;
    }

    PROJECTS.forEach(function (p, i) {
      var li = document.createElement("li");
      li.className = "row";
      li.innerHTML =
        '<button class="row__btn" type="button" data-i="' + i + '" data-reveal style="--d:' + i + '" ' +
          'aria-label="Play ' + esc(p.title) + (p.client ? " for " + esc(p.client) : "") + '">' +
          '<span class="row__flood" aria-hidden="true"></span>' +
          '<span class="row__num">' + String(i + 1).padStart(2, "0") + "</span>" +
          '<span class="row__title">' + esc(p.title) + "</span>" +
          '<span class="row__tag">' + esc([p.client, p.tags].filter(Boolean).join(", ")) + "</span>" +
          '<span class="row__year">' + esc(p.year || "") + "</span>" +
        "</button>";
      list.appendChild(li);
    });

    /* The desktop index scrolls inside a fixed frame. Mark it only while
       something is actually cut off, and unmark it at the bottom, so the
       fade is a live signal that there is more work below rather than a
       decoration stuck on the last row. */
    (function cutMarker() {
      var more = function () {
        var cut = list.scrollHeight - list.clientHeight > 2;
        list.classList.toggle("is-cut", cut);
        list.classList.toggle(
          "at-end",
          cut && list.scrollTop + list.clientHeight >= list.scrollHeight - 2
        );
      };
      /* The rows are replaced on a rebuild but the list element is not, so
         these are bound once and left alone. */
      if (!list._cutBound) {
        list._cutBound = true;
        list.addEventListener("scroll", more, { passive: true });
        window.addEventListener("resize", more);
      }
      /* After layout, and again once webfonts have settled the row heights. */
      more();
      window.setTimeout(more, 300);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(more);
    })();

    /* Warm the stills so the first hover on each row does not hitch while
       the browser fetches the image mid-transition. */
    PROJECTS.forEach(function (p) {
      if (!p.poster) return;
      var im = new Image();
      im.decoding = "async";
      im.src = p.poster;
    });

    $$(".row__btn", list).forEach(function (btn) {
      var p = PROJECTS[+btn.getAttribute("data-i")];

      var titleEl = $(".row__title", btn);

      btn.addEventListener("pointerenter", function () {
        if (SCRAMBLE_TITLES && titleEl) scramble(titleEl, p.title);
        if (!still) return;
        if (p.poster) still.style.backgroundImage = 'url("' + p.poster + '")';
        still.classList.add("is-on");
        if (stillVideo && p.preview && !reduced) {
          if (stillVideo.getAttribute("src") !== p.preview) stillVideo.setAttribute("src", p.preview);
          var pr = stillVideo.play();
          if (pr && pr.catch) pr.catch(function () {});
          stillVideo.classList.add("is-on");
        }
      });

      btn.addEventListener("pointerleave", function () {
        stopScramble(titleEl, p.title);   /* never leave a row mid-garble */
        clearHover();
      });
      btn.addEventListener("click", function () { openLightbox(+btn.getAttribute("data-i")); });
    });
  }

  function clearHover() {
    if (still) still.classList.remove("is-on");
    if (stillVideo) { stillVideo.classList.remove("is-on"); stillVideo.pause(); }
  }

  /* ── 6 · panels, cross-dissolve transition, nav ───────────── */
  var rule       = $("#navRule");
  var links      = $$(".nav__link");
  var panels     = $$(".panel");
  var panelsWrap = $("#panels");

  function placeRule() {
    var active = $(".nav__link.is-active");
    if (!active || !rule) return;
    /* width is 1px in CSS, so scaleX doubles as the width */
    rule.style.transform = "translateX(" + active.offsetLeft + "px) scaleX(" + active.offsetWidth + ")";
  }

  /* The panels box sizes itself in CSS now. This only clears any inline
     height left over from an earlier version. */
  function sizePanels() {
    if (panelsWrap && panelsWrap.style.height) panelsWrap.style.height = "";
  }

  /* The contact panel is the shortest of the three, and on desktop the
     panels box stretches to fill the column whatever is inside it — so the
     buttons sat a long way under the phone number with nothing between.
     This measures how much of that stretch is dead space and hands it to
     CSS, which lifts the buttons by that much on the contact panel only.
     It is published as a length rather than applied here so the move is a
     composited translate with a transition, not a layout change: the
     outgoing panel keeps its box while it dissolves, and the buttons
     glide instead of jumping. 60px is left under the text, which is the
     gap the About panel already uses. */
  function liftCta() {
    if (!panelsWrap) return;
    var contact = null;
    panels.forEach(function (p) {
      if (p.getAttribute("data-panel") === "contact") contact = p;
    });
    if (!contact) return;

    var cta = $("#cta");
    if (!cta) return;

    /* Phones stack the column to its content, so the gap there is already a
       dozen pixels and there is nothing to reclaim. Zeroed rather than left
       at a stale desktop figure, so the value is never a trap for whatever
       reads it next. */
    if (!window.matchMedia("(min-width:881px)").matches) {
      body.style.setProperty("--cta-lift", "0px");
      return;
    }

    /* offsetTop is layout position, which a translate does not touch — so
       this reads the same whether the lift is currently applied or not,
       and never feeds its own output back in. Both boxes hang off the same
       offsetParent (the left column); if a future change breaks that, the
       guard below drops the lift rather than guessing. */
    if (cta.offsetParent !== panelsWrap.offsetParent) {
      body.style.setProperty("--cta-lift", "0px");
      return;
    }
    var slack = cta.offsetTop - (panelsWrap.offsetTop + contact.offsetHeight) - 60;

    body.style.setProperty("--cta-lift", Math.max(0, Math.round(slack)) + "px");
  }

  function remeasure() { sizePanels(); placeRule(); liftCta(); }

  var leaveTimer = null;

  function swap(name) {
    var next = null;

    panels.forEach(function (p) {
      if (p.getAttribute("data-panel") === name) next = p;
    });
    if (!next) return;

    /* Settle the new panel's lines while it is still invisible, so the only
       thing the eye sees is the panel itself dissolving across. */
    ink(next);

    panels.forEach(function (p) {
      if (p === next) return;
      if (p.classList.contains("is-active")) {
        p.classList.remove("is-active");
        p.classList.add("is-leaving");
      }
    });

    next.classList.remove("is-leaving");
    next.classList.add("is-active");

    body.setAttribute("data-panel", name);
    links.forEach(function (l) {
      var on = l.getAttribute("data-go") === name;
      l.classList.toggle("is-active", on);
      l.setAttribute("aria-current", on ? "true" : "false");
    });

    remeasure();

    /* tidy up once the outgoing copy has finished drifting out */
    if (leaveTimer) clearTimeout(leaveTimer);
    leaveTimer = window.setTimeout(function () {
      panels.forEach(function (p) {
        if (p.classList.contains("is-leaving")) {
          p.classList.remove("is-leaving");
          unink(p);
        }
      });
    }, 460);
  }

  function go(name, push) {
    if (body.getAttribute("data-panel") === name) return;
    clearHover();
    swap(name);
    if (push !== false && history.replaceState) history.replaceState(null, "", "#" + name);
  }

  links.forEach(function (l) {
    l.addEventListener("click", function () { go(l.getAttribute("data-go")); });
  });

  window.addEventListener("resize", remeasure);
  window.addEventListener("orientationchange", remeasure);
  window.addEventListener("load", remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
  remeasure();

  (function fromHash() {
    var h = (location.hash || "").replace("#", "");
    if (h === "projects" || h === "contact") { body.setAttribute("data-panel", ""); swap(h); }
  })();

  /* ── 7 · actions ───────────────────────────────────────────── */
  var hireBtn = $("#hireBtn");
  if (hireBtn) {
    hireBtn.addEventListener("click", function () {
      if (body.getAttribute("data-panel") === "contact") {
        var mail = $("#contactBlock .contact__line");
        if (mail) mail.click();
      } else {
        go("contact");
      }
    });
  }

  /* "Watch videos" opens the project list. There is no showreel any more —
     the client replaced that idea with this button — so pressing it while
     already on Projects does nothing rather than playing some other video
     the label never promised. */
  var reelBtn = $("#reelBtn");
  if (reelBtn) {
    reelBtn.addEventListener("click", function () { go("projects"); });
  }

  /* ── 7b · magnetic buttons and nav ─────────────────────────
     The element is pulled toward the pointer, never the cursor
     replaced. transform only, and off under reduced motion.     */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduced) {
    $$(".btn, .nav__link").forEach(function (el) {
      var isNav = el.classList.contains("nav__link");
      /* Buttons move as a whole. Only the nav labels move inside their
         hit area, because the active underline stays put. */
      var mover = isNav ? ($("span", el) || el) : el;
      var pullX = isNav ? 0.3 : 0.34;
      var pullY = isNav ? 0.42 : 0.4;
      /* Capped below the gap between neighbours, so two buttons can never
         slide into each other. See --sp-4 (16px) on .cta. */
      var maxX  = isNav ? 10 : 6;
      var maxY  = isNav ? 8  : 5;
      var raf = null, tx = 0, ty = 0, cx = 0, cy = 0;

      function clamp(v, m) { return v < -m ? -m : v > m ? m : v; }

      function loop() {
        cx += (tx - cx) * 0.15;
        cy += (ty - cy) * 0.15;
        mover.style.transform = "translate(" + cx.toFixed(2) + "px," + cy.toFixed(2) + "px)";
        if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) raf = requestAnimationFrame(loop);
        else { raf = null; if (!tx && !ty) mover.style.transform = ""; }
      }
      function kick() { if (!raf) raf = requestAnimationFrame(loop); }

      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        tx = clamp((e.clientX - (r.left + r.width / 2)) * pullX, maxX);
        ty = clamp((e.clientY - (r.top + r.height / 2)) * pullY, maxY);
        kick();
      });
      el.addEventListener("pointerleave", function () { tx = 0; ty = 0; kick(); });
    });
  }

  /* ── 7c · the rotating reel ─────────────────────────────────
     Fills the empty space under the About copy. It cycles through the
     projects and opens the full video on click.

     What keeps it smooth:
       · only opacity animates — never a layout property, so no frame
         ever costs a re-layout
       · two stacked layers, so a change is one cross-fade and never a
         swap that could show a blank
       · the next image is decoded BEFORE the fade begins. A slow
         connection delays the change rather than fading to nothing
       · the timer stops whenever the panel is closed, the reel is
         off-screen, the tab is in the background or the pointer is on
         it — it never animates where nobody is looking
       · no embed is loaded here. An autoplaying iframe would cost about
         a megabyte before the page has even settled and would stutter
         the entrance. The real player belongs to the lightbox, on click.
     ───────────────────────────────────────────────────────────── */
  function buildReel() {
    var host = $("#reel");
    if (!host || !PROJECTS.length) return;

    var DWELL = 4200;      /* long enough to register, short enough to move */

    /* YouTube publishes a still for every video at a fixed address, so a
       project needs no artwork of its own to appear here. Anything else
       falls back to a placeholder rather than an empty frame: a black
       rectangle on a black page reads as broken, not as "coming soon". */
    function ytStill(id, name) {
      return "https://i.ytimg.com/vi/" + encodeURIComponent(id) + "/" + name + ".jpg";
    }
    function artFor(p, i) {
      if (p.poster) return p.poster;
      /* maxresdefault is the only YouTube still that is genuinely 16:9 and
         sharp enough for this frame. hqdefault is 4:3 with black bars baked
         into the image — in a 16:9 box that is literally the black screen
         we are trying to avoid. Not every video has maxres, so the loader
         below falls back to mqdefault, which is small but the right shape. */
      if (p.type === "youtube" && p.id) return ytStill(p.id, "maxresdefault");
      return "assets/img/placeholder-0" + ((i % 6) + 1) + ".svg";
    }
    function altArtFor(p, i) {
      if (p.poster || p.type !== "youtube" || !p.id) return "";
      return ytStill(p.id, "mqdefault");
    }

    function itemsFrom(list) {
      return list.map(function (p, i) {
        return {
          p: p, i: i,
          art: artFor(p, i),
          alt: altArtFor(p, i),
          /* Last resort. A video with no stills at all would otherwise paint
             a dead URL and leave the frame black, which is the one outcome
             this whole thing exists to avoid. */
          ph: "assets/img/placeholder-0" + ((i % 6) + 1) + ".svg"
        };
      });
    }

    var items = itemsFrom(PROJECTS);
    if (!items.length) return;        /* nothing to show: stay hidden */

    /* The Vimeo sync lands after this has started rotating. Swapping the
       array is enough: the frame on screen is left alone and the next turn
       of the rotation comes from the new list, so films arriving from his
       account join the reel without it restarting or blinking. */
    reelSync = function () {
      var showing = items[cur] && items[cur].p;
      var next = itemsFrom(PROJECTS);
      if (!next.length) return;
      items = next;

      /* The still on screen is left where it is, so the counter under it
         has to follow the film rather than the slot: ten new uploads land
         at the top of the list and everything already showing shifts down
         by ten. Without this the frame would be labelled with someone
         else's number and the next turn would skip. */
      var at = -1;
      if (showing) {
        for (var i = 0; i < items.length; i++) {
          if (items[i].p === showing ||
              (showing.id && String(items[i].p.id) === String(showing.id))) { at = i; break; }
        }
      }
      cur = at >= 0 ? at : 0;

      countEl.textContent = String(cur + 1).padStart(2, "0") + " / " +
                            String(items.length).padStart(2, "0");
      items.forEach(hydrateVimeo);
    };

    /* Vimeo publishes no fixed thumbnail address the way YouTube does, so
       its stills are fetched once from the public oEmbed endpoint and
       filled in when they arrive. Until then the placeholder stands, and
       if the request fails the placeholder simply stays — the reel never
       ends up with an empty frame either way. */
    function hydrateVimeo(it) {
      if (it.p.poster || it.p.type !== "vimeo" || !it.p.id) return;
      if (typeof fetch !== "function") return;
      fetch("https://vimeo.com/api/oembed.json?width=1280&url=" +
            encodeURIComponent("https://vimeo.com/" + it.p.id))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (!d || !d.thumbnail_url) return;
          it.art = d.thumbnail_url;
          if (items[cur] === it) show(cur);   /* repaint if it is on screen */
        })
        .catch(function () {});
    }
    items.forEach(hydrateVimeo);

    host.hidden = false;
    host.innerHTML =
      '<button class="reel__btn" type="button">' +
        '<span class="reel__stage">' +
          '<span class="reel__slide"></span>' +
          '<span class="reel__slide"></span>' +
          '<span class="reel__play" aria-hidden="true"></span>' +
        "</span>" +
        '<span class="reel__meta">' +
          '<span class="reel__title"></span>' +
          '<span class="reel__count"></span>' +
        "</span>" +
        '<span class="reel__bar" aria-hidden="true"><i></i></span>' +
      "</button>";

    var btn     = $(".reel__btn", host);
    var layers  = $$(".reel__slide", host);
    var titleEl = $(".reel__title", host);
    var countEl = $(".reel__count", host);
    var bar     = $(".reel__bar i", host);

    var cur = 0, front = 1, timer = null, seq = 0;
    /* Pointer and keyboard are tracked apart. Sharing one flag meant moving
       the mouse away from a button that still had keyboard focus started the
       rotation again under the person reading it. */
    var hovered = false, focused = false, onScreen = true;
    var lbEl = $("#lightbox");

    function openPanel() { return body.getAttribute("data-panel") === "about"; }
    /* The lightbox covers the whole screen. Rotating behind it is work for
       an audience of nobody, and it would also have moved on by the time
       the viewer closed it and looked back. */
    function lbOpen()    { return !!lbEl && lbEl.classList.contains("is-on"); }
    function running()   { return !reduced && !hovered && !focused && onScreen &&
                                  openPanel() && !document.hidden && !lbOpen() &&
                                  items.length > 1; }

    function resetBar() {
      bar.style.transition = "none";
      bar.style.transform  = "scaleX(0)";
    }
    function runBar() {
      resetBar();
      if (!running()) return;
      void bar.offsetWidth;                    /* commit the reset first */
      bar.style.transition = "transform " + DWELL + "ms linear";
      bar.style.transform  = "scaleX(1)";
    }
    function holdBar() {
      var t = getComputedStyle(bar).transform;
      bar.style.transition = "none";
      if (t && t !== "none") bar.style.transform = t;
    }

    function schedule() {
      clearTimeout(timer);
      if (!running()) return;
      timer = setTimeout(function () { show((cur + 1) % items.length); }, DWELL);
    }

    function show(n) {
      var it = items[n];
      var back = layers[1 - front];
      /* A still that is slow to arrive must not land after a newer one has
         already been asked for. Without this, two loads finishing out of
         order each flip the layers and the pair ends up inverted — the
         fade then goes to the wrong frame, or to a blank one. */
      var mine = ++seq;
      var tall = false;

      /* Candidates in order: the best still, then a smaller one, then the
         placeholder. Stepping through them here rather than by re-entering
         show() keeps one sequence number for the whole attempt. */
      function nextCandidate() {
        if (it.alt && it.art !== it.alt && it.art !== it.ph) { it.art = it.alt; return true; }
        if (it.art !== it.ph) { it.art = it.ph; return true; }
        return false;
      }

      function attempt() {
        var im = new Image();
        im.decoding = "async";
        im.onload = function () {
          if (mine !== seq) return;
          /* Measured off the still itself rather than read from the data,
             so a wrongly tagged video still lands the right way up. */
          tall = im.naturalHeight > im.naturalWidth * 1.05;
          /* A load is not proof of a picture. YouTube answers a still it
             does not have with a 120x90 grey card and HTTP 200, never a
             404 — so onerror never fires and that card gets blown up to
             fill the frame, which is exactly the grey nothing this is
             meant to prevent. Anything this small is that card. */
          if (im.naturalWidth && im.naturalWidth <= 160 && nextCandidate()) { attempt(); return; }
          paint();
        };
        im.onerror = function () {
          if (mine !== seq) return;
          if (nextCandidate()) { attempt(); return; }
          paint();
        };
        im.src = it.art;
      }

      function paint() {
        if (mine !== seq) return;
        /* Nine of his fourteen films are shot vertical. Cropping a 9:16
           still to fill a 16:9 box throws away two thirds of the frame —
           on a videographer's own site that is the worst thing we could
           do to his composition. A tall still is fitted whole instead,
           over a blurred blow-up of itself, so the box stays the shape
           the layout needs and the shot stays the shape he framed. */
        back.classList.toggle("is-tall", tall);
        back.style.setProperty("--art", 'url("' + it.art + '")');
        back.style.backgroundImage = tall ? "none" : 'url("' + it.art + '")';
        back.classList.add("is-on");
        layers[front].classList.remove("is-on");
        front = 1 - front;
        cur = n;
        titleEl.textContent = it.p.title || "";
        countEl.textContent = String(n + 1).padStart(2, "0") + " / " +
                              String(items.length).padStart(2, "0");
        btn.setAttribute("aria-label", "Play " + (it.p.title || "video"));
        runBar();
        schedule();
      }

      attempt();
    }

    btn.addEventListener("click", function () { openLightbox(items[cur].i); });

    /* Hovering holds the current one so it can be read and clicked.
       Mouse and pen only: a touch fires pointerenter on tap, and the
       matching pointerleave is not guaranteed, so on a phone the hold
       could latch on and the reel would never move again. */
    function pointerHold(on) {
      return function (e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        hovered = on;
        sync();
      };
    }
    btn.addEventListener("pointerenter", pointerHold(true));
    btn.addEventListener("pointerleave", pointerHold(false));
    /* Belt and braces: if a stray enter ever latches, the next touch
       anywhere releases it. */
    document.addEventListener("touchstart", function () {
      if (hovered) { hovered = false; sync(); }
    }, { passive: true });
    btn.addEventListener("focusin",  function () { focused = true;  sync(); });
    btn.addEventListener("focusout", function () { focused = false; sync(); });

    /* Off-screen, in a background tab, or on another panel: stop entirely.
       Every one of these routes through the same check, so no single
       condition can restart it while another still says stop. */
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        onScreen = es[0].isIntersecting;
        sync();
      }, { threshold: 0.2 }).observe(host);
    }
    document.addEventListener("visibilitychange", sync);
    function sync() {
      if (running()) { runBar(); schedule(); }
      else { clearTimeout(timer); holdBar(); }
    }
    new MutationObserver(sync)
      .observe(body, { attributes: true, attributeFilter: ["data-panel"] });
    /* Opening and closing the lightbox is a class change on it and nothing
       else, so this is what tells the reel to stop and start again. */
    if (lbEl) {
      new MutationObserver(sync)
        .observe(lbEl, { attributes: true, attributeFilter: ["class"] });
    }

    show(0);
  }

  /* ── 8 · lightbox  (index -1 = showreel) ───────────────────── */
  var lb      = $("#lightbox");
  var lbMedia = $("#lbMedia");
  var lbTitle = $("#lbTitle");
  var lbSub   = $("#lbSub");
  var lbClose = $("#lbClose");
  var lbPrev  = $("#lbPrev");
  var lbNext  = $("#lbNext");
  var current = -2;
  var lastFocus = null;

  function itemAt(i) { return i === -1 ? SHOWREEL : PROJECTS[i]; }

  /* Poster sits behind the player, so a blocked embed still shows
     something real rather than a black box. */
  function fallbackFor(p) {
    var href = p.type === "youtube" ? "https://www.youtube.com/watch?v=" + encodeURIComponent(p.id)
             : p.type === "vimeo"   ? "https://vimeo.com/" + encodeURIComponent(p.id)
             : (p.src || "");
    var where = p.type === "vimeo" ? "Vimeo" : p.type === "youtube" ? "YouTube" : "a new tab";
    return '<div class="lb__fallback" style="background-image:url(\'' + esc(p.poster || "") + '\')">' +
             (href ? '<a class="lb__out" href="' + esc(href) + '" target="_blank" rel="noopener">Watch on ' + where + "</a>" : "") +
           "</div>";
  }

  function mediaFor(p) {
    if (p.type === "youtube") {
      return fallbackFor(p) +
        '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(p.id) +
        '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="' + esc(p.title) +
        '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    }
    if (p.type === "vimeo") {
      /* app_id, the allow list and referrerpolicy are copied from the embed
         code Vimeo's own oEmbed endpoint publishes for these videos. Hand-
         rolled Vimeo iframes are the usual cause of a player that loads for
         the owner and 401s for everyone else, so this matches theirs. */
      return fallbackFor(p) +
        '<iframe src="https://player.vimeo.com/video/' + encodeURIComponent(p.id) +
        '?app_id=122963&autoplay=1&title=0&byline=0&portrait=0&playsinline=1" title="' +
        esc(p.title) + '" referrerpolicy="strict-origin-when-cross-origin"' +
        ' allow="autoplay; fullscreen; picture-in-picture; clipboard-write;' +
        ' encrypted-media; web-share" allowfullscreen></iframe>';
    }
    return fallbackFor(p) +
      '<video src="' + esc(p.src || "") + '" poster="' + esc(p.poster || "") +
      '" controls autoplay muted playsinline preload="metadata"></video>';
  }

  function openLightbox(i) {
    var p = itemAt(i);
    if (!p || !lb) return;

    lastFocus = document.activeElement;
    current = i;

    /* "9/16" in the data becomes the number CSS sizes the player with.
       Anything missing or malformed falls back to 16:9 rather than
       collapsing the box to nothing. */
    var ar = String(p.ratio || "16/9").split("/");
    var arn = parseFloat(ar[0]) / parseFloat(ar[1]);
    lbMedia.style.setProperty("--lb-arn", (isFinite(arn) && arn > 0 ? arn : 16 / 9).toFixed(4));

    lbMedia.innerHTML = mediaFor(p);
    lbTitle.textContent = p.title;
    lbSub.textContent = [p.client, p.tags, p.year].filter(Boolean).join(", ");

    var solo = (i === -1) || PROJECTS.length < 2;
    if (lbPrev) lbPrev.hidden = solo;
    if (lbNext) lbNext.hidden = solo;

    lb.hidden = false;
    void lb.offsetWidth;
    lb.classList.add("is-on");
    document.documentElement.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lb || lb.hidden) return;
    lb.classList.remove("is-on");
    window.setTimeout(function () { lb.hidden = true; lbMedia.innerHTML = ""; }, 400);
    document.documentElement.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function step(dir) {
    if (!PROJECTS.length) return;
    var base = current < 0 ? 0 : current;
    openLightbox((base + dir + PROJECTS.length) % PROJECTS.length);
  }

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev)  lbPrev.addEventListener("click", function () { step(-1); });
  if (lbNext)  lbNext.addEventListener("click", function () { step(1); });
  if (lb) lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });

  document.addEventListener("keydown", function (e) {
    if (lb && !lb.hidden) {
      if (e.key === "Escape")     closeLightbox();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft")  step(-1);
      return;
    }
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === "1") go("about");
    if (e.key === "2") go("projects");
    if (e.key === "3") go("contact");
  });

  /* ── 9 · Vimeo sync ────────────────────────────────────────────
     Chakib uploads to Vimeo; the site reads his account on load so a new
     film appears here without anyone editing this project. The films in
     data.js are not replaced by this — they are the floor. If the feed is
     slow, blocked, offline or one day retired, the site shows exactly what
     it showed before this existed, which is why the whole thing can fail
     without anyone noticing.

     Where a film is in both, data.js wins: those titles were written by
     hand and read better than the upload names.
     ───────────────────────────────────────────────────────────── */
  var VIMEO_USER = window.VIMEO_USER || "";
  /* Nothing on screen is waiting on this, so the budget is generous: the
     two pages take about 1.7s cold on a desktop connection and a phone on
     mobile data will want several times that. Past this it gives up for
     the visit and the list stays as data.js has it. */
  var SYNC_MS    = 8000;

  /* "bladi hotel - HD 1080p" is a render preset, not a title. Strips the
     export suffix and sentence-cases the rest, so an upload named in a
     hurry still reads like a piece of work. Films listed in data.js never
     reach this — their titles are already written. */
  function tidyTitle(raw) {
    var s = String(raw == null ? "" : raw).replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
    s = s.replace(/\.(mp4|mov|m4v|avi|mkv)$/i, "");
    s = s.replace(/\s*[-–—]+\s*(hd|fhd|uhd|4k|sd)?\s*\d{3,4}p\s*$/i, "");
    s = s.replace(/\s*[-–—]+\s*(hd|fhd|uhd|4k)\s*$/i, "");
    s = s.replace(/\s+/g, " ").trim();
    if (!s) return "Untitled";

    var small = { of:1, the:1, and:1, for:1, a:1, an:1, to:1, in:1, on:1, at:1, by:1, with:1, from:1 };
    return s.toLowerCase().split(" ").map(function (w, i) {
      if (i > 0 && small[w]) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(" ");
  }

  function titleKey(s) {
    return String(s == null ? "" : s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  /* The feed pages at 20. Asks for the next page only when the last one
     came back full, and stops at 5 either way: a runaway loop against
     someone else's server is not a thing to ship. */
  function fetchVimeo(user, done) {
    var all = [], page = 1, settled = false;

    var giveUp = window.setTimeout(function () { finish(null); }, SYNC_MS);
    function finish(list) {
      if (settled) return;
      settled = true;
      window.clearTimeout(giveUp);
      done(list);
    }

    function next() {
      fetch("https://vimeo.com/api/v2/user/" + encodeURIComponent(user) +
            "/videos.json?page=" + page, { credentials: "omit" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (rows) {
          if (settled) return;
          if (!rows || !rows.length) return finish(all);
          all = all.concat(rows);
          if (rows.length < 20 || page >= 5) return finish(all);
          page++;
          next();
        })
        .catch(function () { finish(null); });
    }
    next();
  }

  /* Vimeo order, newest first — which is the order data.js is already in,
     so nothing jumps when the feed arrives. */
  function mergeVimeo(rows) {
    var baked = {};
    PROJECTS.forEach(function (p) {
      if (p.type === "vimeo" && p.id) baked[String(p.id)] = p;
    });

    /* One film in the account has been uploaded twice, and listing it
       twice would read as a fault in the site rather than a slip in the
       library. Two uploads of one film carry the same name on Vimeo even
       when the name here has been rewritten by hand, so the match is made
       on the raw upload name and the copy that data.js already describes
       is the one kept. Without a hand-written entry to prefer, the newest
       upload wins, which is the one he is most likely to have meant. */
    var pick = {};
    rows.forEach(function (v) {
      var id = String(v.id || ""), k = titleKey(v.title);
      if (!id || !k) return;
      if (!pick[k] || (baked[id] && !baked[pick[k]])) pick[k] = id;
    });

    /* A new upload that happens to land on a name already written by hand
       is held back too — same reason, different route in. */
    var claimed = {};
    PROJECTS.forEach(function (p) {
      if (p.title) claimed[titleKey(p.title)] = String(p.id);
    });

    var out = [], seen = {};
    rows.forEach(function (v) {
      var id = String(v.id || "");
      if (!id || seen[id]) return;

      var raw = titleKey(v.title);
      if (raw && pick[raw] && pick[raw] !== id) return;

      var mine = baked[id];
      var key  = titleKey(mine ? mine.title : tidyTitle(v.title));
      if (claimed[key] && claimed[key] !== id) return;
      claimed[key] = id;
      seen[id] = 1;

      if (mine) { out.push(mine); return; }

      var w = +v.width || 16, h = +v.height || 9;
      out.push({
        title: tidyTitle(v.title),
        type: "vimeo",
        id: id,
        ratio: w + "/" + h,
        poster: v.thumbnail_large || v.thumbnail_medium || "",
        client: "", year: "", tags: ""
      });
    });

    /* Anything in data.js the feed did not mention — a film set to private,
       or the feed only returning part of the account — is kept rather than
       quietly dropped. Better a stale row than a missing one. */
    PROJECTS.forEach(function (p) {
      if (p.type === "vimeo" && p.id && !seen[String(p.id)]) out.push(p);
      else if (p.type !== "vimeo") out.push(p);
    });

    return out;
  }

  /* The list in data.js goes up immediately. Waiting on Vimeo first was
     the obvious way to build this and the wrong one: the feed takes about
     1.7 seconds cold, over two pages, and a portfolio that holds its own
     work back for that long to ask a third party's permission has its
     priorities backwards. So the known films render at once and the
     account is read alongside them. */
  buildIndex();
  buildReel();

  if (VIMEO_USER && typeof window.fetch === "function") {
    fetchVimeo(VIMEO_USER, function (rows) {
      if (!rows || !rows.length) return;

      var merged = mergeVimeo(rows);
      /* Only ever trades up. A merge shorter than the list already on
         screen means something went wrong upstream, and the answer to that
         is to leave the list we know is good exactly where it is. */
      if (merged.length <= PROJECTS.length) return;

      /* Someone may be watching a film at this moment, and the list is
         about to change under them: new uploads come in at the top, so
         every film already open moves down the order. The lightbox holds a
         position, not a film, so the position is translated to wherever
         that same film now sits. Miss this and the next arrow steps from
         where the film used to be — the viewer presses next and lands ten
         films away. */
      var wasOpen = current >= 0 ? PROJECTS[current] : null;

      PROJECTS = merged;
      window.PROJECTS = merged;

      if (wasOpen) {
        for (var i = 0; i < PROJECTS.length; i++) {
          if (PROJECTS[i] === wasOpen ||
              (wasOpen.id && String(PROJECTS[i].id) === String(wasOpen.id))) { current = i; break; }
        }
      }

      buildIndex();
      if (reelSync) reelSync();

      /* The reveal class is handed out when a panel is opened. Rows built
         after that moment never got it, and would sit at zero opacity for
         good — so if the list is already on screen, ink the new rows. */
      var open = $('.panel[data-panel="projects"]');
      if (open && open.classList.contains("is-active")) ink(open);
    });
  }
})();
