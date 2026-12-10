(()=>{const root=document.documentElement,button=document.querySelector('[data-sk-mode-toggle]'),hamburger=document.querySelector('.nav-hamburger'),navLinks=document.querySelector('.nav-links'),key='sk-mode-vhs-club';try{const saved=localStorage.getItem(key);if(saved==='light'||saved==='dark')root.dataset.skMode=saved}catch{}const sync=()=>{const light=root.dataset.skMode==='light';button.textContent=light?'Use dark mode':'Use light mode';button.setAttribute('aria-pressed',String(light))};sync();if(hamburger&&navLinks){hamburger.addEventListener('click',()=>{const open=hamburger.classList.toggle('open');navLinks.classList.toggle('open',open);hamburger.setAttribute('aria-expanded',String(open));hamburger.setAttribute('aria-label',open?'Close menu':'Open menu')});document.addEventListener('click',e=>{if(!hamburger.closest('.nav')?.contains(e.target)){hamburger.classList.remove('open');navLinks.classList.remove('open');hamburger.setAttribute('aria-expanded','false');hamburger.setAttribute('aria-label','Open menu')}})}button.addEventListener('click',()=>{root.dataset.skMode=root.dataset.skMode==='light'?'dark':'light';try{localStorage.setItem(key,root.dataset.skMode)}catch{}sync()});document.querySelector('.contact-card')?.addEventListener('submit',event=>{event.preventDefault();event.currentTarget.querySelector('.form-note').textContent='Thanks — this demo form is ready for your own endpoint.'})})();/* ============================================================
   SkinKit extended kit behaviors — shared by this theme package.
   Progressively enhances .tabs and .stat-value[data-count].
   Everything stays fully functional without JavaScript.
   ============================================================ */
(() => {
  "use strict";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Accessible tabs: click + arrow-key navigation, hidden panels. */
  document.querySelectorAll(".tabs").forEach((root) => {
    const tabs = [...root.querySelectorAll(".tab")];
    const panels = [...root.querySelectorAll(".tab-panel")];
    if (tabs.length < 2) return;
    const select = (tab, focus) => {
      tabs.forEach((item) => {
        const on = item === tab;
        item.setAttribute("aria-selected", String(on));
        item.tabIndex = on ? 0 : -1;
      });
      panels.forEach((panel) => {
        const on = panel.id === tab.getAttribute("aria-controls");
        panel.hidden = !on;
        panel.classList.toggle("is-active", on);
      });
      if (focus) tab.focus();
    };
    tabs.forEach((tab, index) => {
      tab.setAttribute("tabindex", tab.getAttribute("aria-selected") === "true" ? "0" : "-1");
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (event) => {
        const dir = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1
          : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
        if (!dir) return;
        event.preventDefault();
        select(tabs[(index + dir + tabs.length) % tabs.length], true);
      });
    });
  });

  /* One-shot animated counters; final value is the server-rendered text. */
  document.querySelectorAll(".stat-value[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target) || reduceMotion || !("IntersectionObserver" in window)) return;
    const render = (n) => {
      el.textContent = Number.isInteger(target) ? String(Math.round(n)) : String(Number(n.toFixed(1)));
    };
    render(0);
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const duration = 1400;
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        render(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
  });
})();

