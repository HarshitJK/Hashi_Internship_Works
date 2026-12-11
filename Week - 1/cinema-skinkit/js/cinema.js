/* Restore the palette before paint, then enhance controls after parsing. */
(() => {
  "use strict";

  const root = document.documentElement;
  const storageKey = "sk-mode-cinema";
  const isMode = (value) => value === "dark" || value === "light";
  let preference;
  try {
    preference = localStorage.getItem(storageKey);
  } catch {
    // The root attribute still works.
  }
  if (isMode(preference)) root.dataset.skMode = preference;
  else if (!isMode(root.dataset.skMode)) root.dataset.skMode = "dark";

  function init() {
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const toggles = document.querySelectorAll("[data-sk-mode-toggle], [data-theme-mode-toggle]");
    function syncMode() {
      const light = root.dataset.skMode === "light";
      for (const button of toggles) {
        const label = button.querySelector("[data-mode-label]") || button;
        label.textContent = light ? "Use dark mode" : "Use light mode";
        button.setAttribute("aria-pressed", String(light));
        button.hidden = false;
      }
    }
    for (const button of toggles) {
      button.addEventListener("click", () => {
        root.dataset.skMode = root.dataset.skMode === "light" ? "dark" : "light";
        try {
          localStorage.setItem(storageKey, root.dataset.skMode);
        } catch {
          // The current page can still switch modes.
        }
        syncMode();
      });
    }
    syncMode();

    document.querySelectorAll(".nav").forEach((nav) => {
      const trigger = nav.querySelector(".nav-hamburger");
      const links = nav.querySelector(".nav-links");
      if (!trigger || !links) return;
      (trigger.parentElement === links.parentElement ? trigger.parentElement : nav).dataset.cinemaMenu = "";
      const mobile = matchMedia("(max-width: 57rem)");
      if (links.id) trigger.setAttribute("aria-controls", links.id);

      function setMenu(open, returnFocus = false) {
        trigger.classList.toggle("open", open);
        links.classList.toggle("open", open);
        trigger.setAttribute("aria-expanded", String(open));
        trigger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        if (returnFocus && mobile.matches) trigger.focus();
      }
      const expanded = () => trigger.getAttribute("aria-expanded") === "true";
      setMenu(false);
      trigger.addEventListener("click", () => setMenu(!expanded()));
      nav.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && expanded()) {
          event.preventDefault();
          setMenu(false, true);
        }
      });
      links.addEventListener("click", (event) => {
        if (event.target.closest("a[href]")) setMenu(false);
      });
      document.addEventListener("click", (event) => {
        if (!nav.contains(event.target) && expanded()) setMenu(false, links.contains(document.activeElement));
      });
      mobile.addEventListener("change", () => setMenu(false, links.contains(document.activeElement)));
    });

    const panelActions = new Map();
    document.querySelectorAll(".tab-list, .lib-tabs").forEach((list) => {
      const pairs = [...list.querySelectorAll(".tab, .lib-tab")].map((tab) => {
        const id = tab.getAttribute("aria-controls") || (tab.dataset.tab ? "panel-" + tab.dataset.tab : "");
        return { tab, panel: document.getElementById(id) };
      }).filter(({ panel }) => panel);
      if (pairs.length < 2) return;

      list.setAttribute("role", "tablist");
      if (list.dataset.tabLabel) list.setAttribute("aria-label", list.dataset.tabLabel);
      function select(next, focus = false) {
        for (const pair of pairs) {
          const active = pair === next;
          pair.tab.setAttribute("aria-selected", String(active));
          pair.tab.tabIndex = active ? 0 : -1;
          pair.panel.hidden = !active;
          pair.panel.classList.toggle("is-active", active);
        }
        if (focus) next.tab.focus();
      }
      pairs.forEach((pair, index) => {
        const { tab, panel } = pair;
        if (!tab.id) {
          let suffix = 1;
          let id = panel.id + "-tab";
          while (document.getElementById(id)) id = panel.id + "-tab-" + (++suffix);
          tab.id = id;
        }
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-controls", panel.id);
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", tab.id);
        panel.tabIndex = 0;
        panelActions.set(panel, () => select(pair));
        tab.addEventListener("click", () => select(pair));
        tab.addEventListener("keydown", (event) => {
          let next;
          switch (event.key) {
            case "ArrowRight": next = (index + 1) % pairs.length; break;
            case "ArrowLeft": next = (index - 1 + pairs.length) % pairs.length; break;
            case "Home": next = 0; break;
            case "End": next = pairs.length - 1; break;
            default: return;
          }
          event.preventDefault();
          select(pairs[next], true);
        });
      });
      select(pairs.find(({ tab }) => tab.getAttribute("aria-selected") === "true") || pairs[0]);
    });

    function revealAnchor(hash) {
      if (!hash || hash === "#") return null;
      let id;
      try {
        id = decodeURIComponent(hash.slice(1));
      } catch {
        return null;
      }
      const target = document.getElementById(id);
      if (!target) return null;
      panelActions.get(target.closest('[role="tabpanel"]'))?.();
      return target;
    }
    function restoreAnchor() {
      const target = revealAnchor(location.hash);
      if (target?.closest('[role="tabpanel"]')) target.scrollIntoView();
    }
    restoreAnchor();
    window.addEventListener("hashchange", restoreAnchor);
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href^="#"]');
      if (!link || link.target || link.hasAttribute("download")) return;
      const target = revealAnchor(link.hash);
      if (!target) return;
      // Keep native anchor scrolling and history, then move keyboard focus to the target.
      requestAnimationFrame(() => {
        if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      });
    });

    document.querySelectorAll("form[data-cinema-demo]").forEach((form) => {
      const note = form.querySelector(".form-note");
      const submit = form.querySelector('button[type="submit"]');
      if (!note || !submit) return;
      form.addEventListener("invalid", (event) => {
        const field = event.target;
        field.setAttribute("aria-invalid", "true");
        if (note.dataset.status === "error") return;
        const label = field.labels?.[0]?.textContent.trim();
        note.dataset.status = "error";
        note.textContent = label ? label + " — " + field.validationMessage : field.validationMessage;
      }, true);
      function clearFeedback(event) {
        event.target.setCustomValidity?.("");
        event.target.removeAttribute("aria-invalid");
        note.removeAttribute("data-status");
        note.textContent = "";
      }
      form.addEventListener("input", clearFeedback);
      form.addEventListener("change", clearFeedback);
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        form.querySelectorAll('input[type="text"][required], textarea[required]').forEach((field) => {
          field.setCustomValidity(field.value.trim() ? "" : "Enter a value for this field.");
        });
        if (!form.reportValidity()) return;
        form.reset();
        form.querySelectorAll("[aria-invalid]").forEach((field) => field.removeAttribute("aria-invalid"));
        note.dataset.status = "success";
        note.textContent = "Demo brief received. No information was sent or saved.";
      });
      submit.disabled = false;
    });


    /* Dialogs enhance native disclosure and gallery anchors. */
    const openings = new WeakMap();
    function openDialog(dialog, opener) {
      if (dialog.open) return;
      openings.set(dialog, opener);
      dialog.showModal();
    }
    function restoreDialogFocus(dialog) {
      const opener = openings.get(dialog);
      openings.delete(dialog);
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    }
    const detailDialog = document.getElementById("film-dialog");
    if (typeof detailDialog?.showModal === "function") {
      const title = detailDialog.querySelector("#film-dialog-title");
      const target = detailDialog.querySelector("[data-film-content]");
      function openDetails(source, opener) {
        title.textContent = source.dataset.filmTitle;
        target.replaceChildren(source.querySelector(".cinema-detail-copy").cloneNode(true));
        openDialog(detailDialog, opener);
      }
      for (const details of document.querySelectorAll(".cinema-film-notes")) {
        const summary = details.querySelector("summary");
        const button = document.createElement("button");
        button.type = "button";
        button.className = summary.className + " cinema-film-trigger";
        button.append(...[...summary.childNodes].map((node) => node.cloneNode(true)));
        button.setAttribute("aria-label", "View details for " + details.dataset.filmTitle);
        button.setAttribute("aria-haspopup", "dialog");
        button.addEventListener("click", () => openDetails(details, button));
        details.before(button);
        details.hidden = true;
      }
      const featured = document.querySelector("[data-feature-detail]");
      const featuredNotes = document.getElementById("featured-notes");
      if (featured && featuredNotes) {
        featuredNotes.hidden = true;
        featured.setAttribute("aria-haspopup", "dialog");
        featured.addEventListener("click", (event) => {
          event.preventDefault();
          openDetails(featuredNotes, featured);
        });
      }
      detailDialog.addEventListener("close", () => {
        restoreDialogFocus(detailDialog);
        target.replaceChildren();
      });
    }

    const strip = document.getElementById("filmstrip");
    const frames = strip ? [...strip.querySelectorAll(".cinema-frame")] : [];
    const galleryControls = document.querySelector(".cinema-gallery-controls");
    if (galleryControls && frames.length > 1) {
      const controls = [...galleryControls.querySelectorAll("[data-strip-step]")];
      function updateStrip() {
        const atStart = strip.scrollLeft < 2;
        const atEnd = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
        controls[0].setAttribute("aria-disabled", String(atStart));
        controls[1].setAttribute("aria-disabled", String(atEnd));
      }
      for (const button of controls) {
        button.addEventListener("click", () => {
          if (button.getAttribute("aria-disabled") === "true") return;
          const direction = Number(button.dataset.stripStep);
          const stride = frames[1].offsetLeft - frames[0].offsetLeft;
          strip.scrollBy({ left: direction * stride, behavior: reduceMotion.matches ? "instant" : "smooth" });
        });
      }
      strip.addEventListener("scroll", updateStrip, { passive: true });
      window.addEventListener("resize", updateStrip, { passive: true });
      galleryControls.hidden = false;
      updateStrip();
    }

    const reel = document.getElementById("reel-dialog");
    const reelLink = document.querySelector("[data-showreel]");
    if (reelLink && typeof reel?.showModal === "function" && frames.length) {
      const artwork = reel.querySelector("use");
      const caption = reel.querySelector("[data-reel-title]");
      const count = reel.querySelector("[data-reel-count]");
      const feedback = reel.querySelector("[data-reel-status]");
      const play = reel.querySelector("[data-reel-play]");
      let frameIndex = 0;
      let timer = null;

      function displayFrame(index, announce = false) {
        frameIndex = index;
        const frame = frames[index];
        artwork.setAttribute("href", frame.querySelector("use").getAttribute("href"));
        caption.textContent = frame.querySelector("figcaption strong").textContent;
        count.textContent = (index + 1) + " / " + frames.length;
        if (announce) feedback.textContent = caption.textContent + ", frame " + count.textContent;
      }
      function pauseReel() {
        window.clearInterval(timer);
        timer = null;
        play.textContent = "Play";
      }
      function startReel() {
        if (timer !== null) return;
        if (frameIndex === frames.length - 1) displayFrame(0, true);
        play.textContent = "Pause";
        timer = window.setInterval(() => {
          displayFrame(frameIndex + 1);
          if (frameIndex === frames.length - 1) pauseReel();
        }, 2700);
      }
      reelLink.setAttribute("aria-haspopup", "dialog");
      reelLink.addEventListener("click", (event) => {
        event.preventDefault();
        displayFrame(0);
        openDialog(reel, reelLink);
        if (!reduceMotion.matches) startReel();
      });
      play.addEventListener("click", () => {
        if (timer === null) startReel();
        else pauseReel();
      });
      for (const button of reel.querySelectorAll("[data-reel-step]")) {
        button.addEventListener("click", () => {
          pauseReel();
          const next = (frameIndex + Number(button.dataset.reelStep) + frames.length) % frames.length;
          displayFrame(next, true);
        });
      }
      reel.addEventListener("close", () => {
        pauseReel();
        feedback.textContent = "";
        restoreDialogFocus(reel);
      });
      reduceMotion.addEventListener("change", () => {
        if (reduceMotion.matches) pauseReel();
      });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) pauseReel();
      });
    }

    if (!("IntersectionObserver" in window) || reduceMotion.matches) return;
    const format = new Intl.NumberFormat(root.lang || undefined, { maximumFractionDigits: 2 });
    const counters = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target;
        observer.unobserve(element);
        const value = Number(element.dataset.count);
        if (!Number.isFinite(value) || reduceMotion.matches) continue;

        const finalText = element.textContent;
        const readable = document.createElement("span");
        readable.className = "sr-only";
        readable.textContent = finalText;
        const display = document.createElement("span");
        display.setAttribute("aria-hidden", "true");
        const formatValue = (next) => /^0\d$/.test(finalText.trim())
          ? String(Math.round(next)).padStart(2, "0")
          : format.format(Number.isInteger(value) ? Math.round(next) : next);
        display.textContent = formatValue(value * .65);
        element.replaceChildren(readable, display);

        const start = performance.now();
        function draw(now) {
          const progress = Math.min((now - start) / 700, 1);
          if (progress >= 1 || reduceMotion.matches) {
            element.textContent = finalText;
            return;
          }
          const next = value * (.65 + .35 * (1 - (1 - progress) ** 3));
          display.textContent = formatValue(next);
          requestAnimationFrame(draw);
        }
        requestAnimationFrame(draw);
      }
    }, { threshold: .5 });
    document.querySelectorAll(".stat-value[data-count]").forEach((counter) => counters.observe(counter));

    const reveals = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (!reduceMotion.matches) entry.target.classList.add("reveal-visible");
      }
    }, { threshold: .18 });
    document.querySelectorAll(".reveal").forEach((element) => reveals.observe(element));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
