import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

// Emoticon lucu di tiap section
const face = (color, shape) => `<svg viewBox="0 0 100 100" stroke="#000" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><g fill="${color}">${shape}</g><g class="eyes"><ellipse cx="39" cy="47" rx="5" ry="7" fill="#000"/><ellipse cx="61" cy="47" rx="5" ry="7" fill="#000"/></g><path fill="none" d="M36 62Q50 76 64 62"/><g fill="#ff8fab" stroke="none"><circle cx="27" cy="60" r="5"/><circle cx="73" cy="60" r="5"/></g></svg>`;
const shapes = {
  bulat: '<circle cx="50" cy="52" r="44"/>',
  bintang: '<path d="M50 3L65 26 95 34 77 58 81 91 50 82 19 91 23 58 5 34 35 26Z"/>',
  awan: '<path d="M24 86C2 86 0 54 22 50 16 22 52 8 64 30 88 22 104 52 88 62 104 72 92 88 76 86Z"/>',
  kotak: '<rect x="9" y="11" width="82" height="82" rx="26"/>',
  hati: '<path d="M50 92C-12 52 8 8 34 14Q46 17 50 28Q54 17 66 14C92 8 112 52 50 92Z"/>',
};
function addEmoji() {
  [["#about", "bulat", "#ffd731", "r"], ["#skills", "awan", "#fff", "l"], ["#projects", "bintang", "#fb4903", "r"],
   ["#github", "kotak", "#55db9c", "l"], ["#playground", "hati", "#ff6b8b", "r"], ["#experience", "bulat", "#4da2ff", "l"],
   ["#certificates", "bintang", "#ffd731", "r"], [".contact-footer", "awan", "#e9ccff", "r"], [".showcase", "hati", "#fb4903", "l"],
   [".statement", "kotak", "#5c4ade", "r"], [".deck", "awan", "#4da2ff", "l"]].forEach(([sel, shape, color, side], i) => {
    const host = document.querySelector(sel);
    if (!host) return;
    const el = document.createElement("span");
    el.className = `emo emo-${side}`;
    el.setAttribute("aria-hidden", "true");
    el.style.animationDelay = `${-i * 0.6}s`;
    el.innerHTML = face(color, shapes[shape]);
    host.append(el);
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  addEmoji();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  await document.fonts.ready;

  const NS = "http://www.w3.org/2000/svg";
  // Buat coretan pensil (SVG) di dalam sebuah elemen
  const doodle = (parent, cls, paths, box) => {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", box);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "doodle " + cls);
    paths.forEach((d) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      p.setAttribute("pathLength", "1");
      svg.append(p);
    });
    parent.append(svg);
    return svg.querySelectorAll("path");
  };
  const draw = (paths, vars = {}) =>
    gsap.fromTo(paths, { strokeDasharray: 1, strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 1.1, stagger: 0.35, ease: "power1.inOut", ...vars });

  // 2. Judul section: muncul per kata mengikuti scroll, lalu dicoret
  document.querySelectorAll(".section-heading h2, .github-inner h2, .contact-footer h2").forEach((h) => {
    const split = new SplitText(h, { type: "words" });
    const scrollTrigger = { trigger: h, start: "top 92%", end: "top 55%", scrub: true };
    gsap.fromTo(split.words, { opacity: 0, yPercent: 80, rotate: 8 },
      { opacity: 1, yPercent: 0, rotate: 0, stagger: 0.2, ease: "power2.out", scrollTrigger });
    draw(doodle(h, "d-under", ["M4 14C80 4 200 6 296 10", "M30 22C110 14 190 16 270 18"], "0 0 300 28"),
      { scrollTrigger: { trigger: h, start: "top 70%", toggleActions: "play none none reverse" } });
  });

  // 3. Pita biru meliuk + efek gaya video
  gsap.from(".mega > span:not(.stk)", { yPercent: 110, rotate: 12, opacity: 0, stagger: 0.08, delay: 1, duration: 0.9, ease: "back.out(1.8)" });
  gsap.from(".mega .stk", { scale: 0, rotate: -180, stagger: 0.12, delay: 1.6, duration: 0.8, ease: "back.out(2)" });
  gsap.utils.toArray(".stk").forEach((el, i) =>
    gsap.to(el, { y: i % 2 ? 16 : -16, duration: 1.6 + (i % 3) * 0.4, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.5 }));

  // Stiker mengikuti gerak mouse
  const arts = gsap.utils.toArray(".mega .art svg").map((el, i) => ({ x: gsap.quickTo(el, "x", { duration: 0.6 }), y: gsap.quickTo(el, "y", { duration: 0.6 }), k: (i % 2 ? -1 : 1) * (8 + i * 2) }));
  addEventListener("pointermove", (e) => arts.forEach((a) => { a.x((e.clientX / innerWidth - 0.5) * a.k); a.y((e.clientY / innerHeight - 0.5) * a.k); }), { passive: true });

  const scrub = (trigger, start = "top bottom", end = "bottom top") => ({ trigger, start, end, scrub: true });
  gsap.utils.toArray(".showcase figure").forEach((f, i) =>
    gsap.fromTo(f, { y: 110, rotate: (i - 1) * 30, x: (1 - i) * 180 },
      { y: 0, rotate: (i - 1) * 7, x: 0, ease: "none", scrollTrigger: scrub(".showcase", "top bottom", "center center") }));
  gsap.utils.toArray(".statement p").forEach((p, i) =>
    gsap.fromTo(p, { xPercent: i % 2 ? 60 : -60, opacity: 0 },
      { xPercent: 0, opacity: 1, ease: "none", scrollTrigger: scrub(p, "top bottom", "top 55%") }));
  const track = document.querySelector(".deck-track");
  gsap.fromTo(track, { x: 140 }, { x: () => Math.min(-140, innerWidth - track.scrollWidth - 48), ease: "none",
    scrollTrigger: { ...scrub(".deck", "top 75%", "bottom 25%"), invalidateOnRefresh: true } });
  gsap.utils.toArray(".stripes .row").forEach((r, i) =>
    gsap.fromTo(r, { xPercent: i % 2 ? -12 : 0 }, { xPercent: i % 2 ? 0 : -12, ease: "none", scrollTrigger: scrub(".stripes") }));

  // 4. Efek scroll: teks naik, gambar project parallax
  gsap.utils.toArray(".section-kicker, .about-lead, .github-note, .footer-contact-row").forEach((el) =>
    gsap.from(el, { x: -60, opacity: 0, duration: 0.8,
      scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none reverse" } }));
  gsap.utils.toArray(".project-image img").forEach((img) =>
    gsap.fromTo(img, { yPercent: -6, scale: 1.15 }, { yPercent: 6, scale: 1.15, ease: "none",
      scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));

  // Jeda animasi yang sedang tidak terlihat agar scroll ringan
  const pause = new IntersectionObserver((list) => list.forEach((e) => e.target.classList.toggle("is-off", !e.isIntersecting)));
  document.querySelectorAll(".hero, .ticker, .section, .github-section, .recognition, .contact-footer, .showcase, .statement, .deck, .tech-marquee").forEach((el) => pause.observe(el));
  ScrollTrigger.refresh();
});

import { inject } from "@vercel/analytics";
inject();

// Navbar sembunyi saat scroll ke bawah
const header = document.querySelector(".site-header");
let lastY = scrollY;
addEventListener("scroll", () => {
  const y = scrollY;
  if (Math.abs(y - lastY) < 6) return;
  header?.classList.toggle("is-hidden", y > lastY && y > 160 && !document.body.classList.contains("menu-open"));
  lastY = y;
}, { passive: true });
header?.addEventListener("focusin", () => header.classList.remove("is-hidden"));

// Easter egg: klik roket
document.querySelector(".mega .a-rocket")?.addEventListener("click", (e) => {
  const rocket = e.currentTarget.querySelector("svg");
  gsap.timeline({ overwrite: true })
    .to(rocket, { y: -innerHeight, scale: 1.4, duration: 0.9, ease: "power2.in" })
    .set(rocket, { y: innerHeight })
    .to(rocket, { y: 0, scale: 1, duration: 1, ease: "back.out(1.4)" });
});
// Roket yang sama juga terbang saat tombol ke atas diklik
document.querySelector("#scrollRing")?.addEventListener("click", () => {
  const fly = document.querySelector(".mega .a-rocket svg")?.cloneNode(true);
  if (!fly || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  fly.classList.add("fly");
  document.body.append(fly);
  gsap.fromTo(fly, { y: 0 }, { y: -innerHeight - 200, duration: 1.2, ease: "power2.in", onComplete: () => fly.remove() });
});
