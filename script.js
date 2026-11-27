/* VetCare: interações. JS puro, sem dependências. */
(() => {
  "use strict";

  // ---- CONFIGURAÇÃO: substituir pelo número real (DDI + DDD + número, só dígitos) ----
  const WHATSAPP_NUMERO = "5511999990000";
  const WHATSAPP_MSG = "Olá! Gostaria de agendar um atendimento para meu pet.";

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // WhatsApp
  const wa = $("#wa");
  if (wa)
    wa.href = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(WHATSAPP_MSG)}`;

  // Header: muda ao rolar
  const header = $(".header");
  const onScroll = () => header.classList.toggle("scrolled", scrollY > 24);
  onScroll();

  // Menu mobile
  const burger = $(".burger"),
    nav = $("#menu");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () =>
    setMenu(!nav.classList.contains("open")),
  );
  $$("a", nav).forEach((a) =>
    a.addEventListener("click", () => setMenu(false)),
  );
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      burger.focus();
    }
  });
  matchMedia("(min-width: 901px)").addEventListener("change", () =>
    setMenu(false),
  );

  // Revelação por seção (cada grupo entra com pequeno atraso próprio)
  const items = $$("[data-reveal]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("visible"));
  } else {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const sib = $$("[data-reveal]", en.target.parentElement).indexOf(
            en.target,
          );
          en.target.style.setProperty("--d", `${Math.max(sib, 0) * 0.08}s`);
          en.target.classList.add("visible");
          obs.unobserve(en.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -6% 0px" },
    );
    items.forEach((el) => io.observe(el));
  }

  // Contador de anos de experiência
  const counter = $("[data-count]");
  if (counter && !reduce && "IntersectionObserver" in window) {
    const target = +counter.dataset.count;
    counter.textContent = "0";
    new IntersectionObserver(
      ([en], obs) => {
        if (!en.isIntersecting) return;
        obs.disconnect();
        const t0 = performance.now(),
          dur = 1400;
        const step = (t) => {
          const p = Math.min((t - t0) / dur, 1);
          counter.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    ).observe(counter);
  }

  // Parallax discreto (apenas imagens marcadas, desliga em telas pequenas)
  const px = $$("[data-parallax]");
  let ticking = false;
  const parallax = () => {
    ticking = false;
    if (reduce || innerWidth < 700)
      return px.forEach((i) => (i.style.transform = ""));
    px.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const off =
        (r.top + r.height / 2 - innerHeight / 2) *
        parseFloat(img.dataset.parallax);
      img.style.transform = `translate3d(0, ${(-off - r.height * 0.05).toFixed(1)}px, 0)`;
    });
  };
  addEventListener(
    "scroll",
    () => {
      onScroll();
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(parallax);
      }
    },
    { passive: true },
  );
  addEventListener("resize", parallax);
  parallax();
})();
