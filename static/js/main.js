/* LetsGhumi — interaction layer
   cursor · header · reveals · parallax · tilt · journey preview · sliders */

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- custom cursor ---------- */
if (finePointer) {
  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  if (dot && ring) {
    let mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("mouseover", (e) => {
      document.body.classList.toggle("cursor-hover", !!e.target.closest("a, button, input, textarea, select, label"));
    });
  }
}

/* ---------- header scroll state + progress bar ---------- */
const header = document.querySelector("[data-header]");
const progress = document.querySelector(".scroll-progress span");
const onScroll = () => {
  if (header) header.classList.toggle("scrolled", window.scrollY > 24);
  if (progress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  }
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- mobile menu ---------- */
const navToggle = document.querySelector("[data-nav-toggle]");
if (navToggle) {
  navToggle.addEventListener("click", () => document.body.classList.toggle("menu-open"));
  document.querySelectorAll(".mobile-menu a").forEach((a) =>
    a.addEventListener("click", () => document.body.classList.remove("menu-open"))
  );
}

/* ---------- scroll reveals ---------- */
const revealables = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !prefersReduced) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  revealables.forEach((el) => io.observe(el));
} else {
  revealables.forEach((el) => el.classList.add("in"));
}

/* hero title line reveal on load */
window.addEventListener("load", () => {
  document.querySelectorAll(".hero-title, .cat-title, .detail-title").forEach((el) =>
    el.classList.add("lines-in")
  );
});
/* fallback in case load already fired or fonts are slow */
setTimeout(() => {
  document.querySelectorAll(".hero-title, .cat-title, .detail-title").forEach((el) =>
    el.classList.add("lines-in")
  );
}, 700);

/* ---------- hero parallax (scroll + mouse) ---------- */
const parallaxEls = [...document.querySelectorAll("[data-parallax]")];
const heroSection = document.querySelector("[data-hero]");
if (parallaxEls.length && !prefersReduced) {
  let mouseX = 0, mouseY = 0;
  if (finePointer && heroSection) {
    heroSection.addEventListener("mousemove", (e) => {
      const r = heroSection.getBoundingClientRect();
      mouseX = (e.clientX - r.left) / r.width - 0.5;
      mouseY = (e.clientY - r.top) / r.height - 0.5;
    }, { passive: true });
  }
  let ticking = false;
  const applyParallax = () => {
    const sy = window.scrollY;
    parallaxEls.forEach((el) => {
      const depth = parseFloat(el.dataset.parallax) || 0.2;
      const y = sy * depth * 0.6 + mouseY * depth * -46;
      const x = mouseX * depth * -60;
      el.style.translate = `${x}px ${y}px`;
    });
    ticking = false;
  };
  const requestTick = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(applyParallax); }
  };
  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("mousemove", requestTick, { passive: true });
  applyParallax();
}

/* ---------- detail hero parallax bg ---------- */
const parallaxBg = document.querySelector("[data-parallax-bg] img");
if (parallaxBg && !prefersReduced) {
  window.addEventListener("scroll", () => {
    requestAnimationFrame(() => {
      parallaxBg.style.transform = `translateY(${window.scrollY * 0.28}px) scale(1.06)`;
    });
  }, { passive: true });
}

/* ---------- journey index hover preview ---------- */
const journeyIndex = document.querySelector("[data-journey-index]");
if (journeyIndex && finePointer) {
  const preview = journeyIndex.querySelector(".journey-preview");
  const previewImg = preview?.querySelector("img");
  if (preview && previewImg) {
    let px = 0, py = 0, cx = 0, cy = 0, active = false;
    journeyIndex.querySelectorAll(".journey-row").forEach((row) => {
      row.addEventListener("mouseenter", () => {
        const src = row.dataset.preview;
        if (src && previewImg.getAttribute("src") !== src) previewImg.src = src;
        preview.classList.add("show");
        active = true;
      });
    });
    journeyIndex.addEventListener("mouseleave", () => {
      preview.classList.remove("show");
      active = false;
    });
    journeyIndex.addEventListener("mousemove", (e) => { px = e.clientX; py = e.clientY; }, { passive: true });
    const followLoop = () => {
      cx += (px - cx) * 0.12;
      cy += (py - cy) * 0.12;
      if (active || Math.abs(px - cx) > 0.5) {
        preview.style.left = `${cx + 30}px`;
        preview.style.top = `${cy - 105}px`;
      }
      requestAnimationFrame(followLoop);
    };
    followLoop();
  }
}

/* ---------- 3D tilt on cards ---------- */
if (finePointer && !prefersReduced) {
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    let raf = null;
    card.addEventListener("mousemove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
        raf = null;
      });
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

/* ---------- magnetic buttons ---------- */
if (finePointer && !prefersReduced) {
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18;
      const y = (e.clientY - r.top - r.height / 2) * 0.28;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });
}

/* ---------- trip card image sliders ---------- */
const rotateImageSliders = () => {
  document.querySelectorAll(".trip-image-slider").forEach((slider) => {
    const images = [...slider.querySelectorAll("img")];
    if (images.length <= 1) return;
    let index = images.findIndex((img) => img.classList.contains("active"));
    if (index < 0) index = 0;
    const next = (index + 1) % images.length;
    images[index].classList.remove("active");
    images[next].classList.add("active");
    const dots = slider.closest(".trip-media")?.querySelectorAll(".slider-dots i");
    if (dots && dots.length) {
      dots.forEach((d, i) => d.classList.toggle("on", i === next));
    }
  });
};
window.setInterval(rotateImageSliders, 4200);

/* ---------- instagram embeds (kept for compatibility) ---------- */
window.addEventListener("load", () => {
  if (window.instgrm?.Embeds?.process) window.instgrm.Embeds.process();
});
