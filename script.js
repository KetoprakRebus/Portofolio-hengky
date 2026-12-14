import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { animate } from "motion";

document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  // 1. Initialize Lenis Smooth Scroll & GSAP ScrollTrigger Sync
  let lenis = null;
  if (!reducedMotion.matches) {
    lenis = new Lenis({
      duration: 0.8,
      ease: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on("scroll", ScrollTrigger.update);
    }

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // 2. Mobile navigation drawer
  const menuToggle = $("#mobileToggle");
  const nav = $("#navLinks");
  function closeMenu() {
    nav?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation");
    document.body.classList.remove("menu-open");
    lenis?.start();
  }
  menuToggle?.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
      "aria-label",
      open ? "Close navigation" : "Open navigation",
    );
    nav?.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    if (open) lenis?.stop();
    else lenis?.start();
  });
  $$("#navLinks a").forEach((link) =>
    link.addEventListener("click", closeMenu),
  );
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  // 3. Active navigation, scroll progress bar & floating scroll ring
  const progress = $("#scrollProgress");
  const scrollRing = $("#scrollRing");
  const ringFill = $("#ringFill");
  const RING_LEN = 2 * Math.PI * 19;
  if (ringFill) {
    ringFill.style.strokeDasharray = RING_LEN;
    ringFill.style.strokeDashoffset = RING_LEN;
  }
  scrollRing?.addEventListener("click", () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.2 });
    } else {
      scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
    }
  });

  const navLinks = $$(".site-nav a");
  const sections = navLinks
    .map((link) => [link, $(link.getAttribute("href"))])
    .filter(([, section]) => section);
  let scrollFrame = 0;
  function updateScroll() {
    scrollFrame = 0;
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    const currentY = lenis ? lenis.scroll : window.scrollY;
    const ratio =
      maxScroll > 0 ? Math.min(1, Math.max(0, currentY / maxScroll)) : 0;
    if (progress) progress.style.transform = `scaleX(${ratio})`;
    if (ringFill && scrollRing) {
      ringFill.style.strokeDashoffset = RING_LEN * (1 - ratio);
      scrollRing.classList.toggle("is-visible", currentY > innerHeight * 0.5);
    }
    let active;
    for (const [link, section] of sections) {
      if (section.getBoundingClientRect().top <= innerHeight * 0.4)
        active = link;
    }
    navLinks.forEach((link) => {
      const selected = link === active;
      link.classList.toggle("active", selected);
      if (selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  function queueScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }
  addEventListener("scroll", queueScroll, { passive: true });
  addEventListener("resize", queueScroll);
  addEventListener("load", queueScroll);
  updateScroll();

  // Smooth anchor scrolling
  $$('a[href^="#"]').forEach((link) => {
    const id = link.getAttribute("href");
    if (!id || id === "#") return;
    const target = $(id);
    if (!target) return;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      closeMenu();
      if (lenis) {
        lenis.scrollTo(target, { offset: -78, duration: 1.2 });
      } else {
        target.scrollIntoView({
          behavior: reducedMotion.matches ? "auto" : "smooth",
          block: "start",
        });
      }
    });
  });

  // 4. TAHAP 3: GSAP SplitText Title Animations (Word by word, fade in & slide up, screen-reader friendly)
  function initKineticTitles() {
    if (reducedMotion.matches) return;
    try {
      gsap.registerPlugin(SplitText, ScrollTrigger);
      const headings = $$(
        ".section-heading h2, .github-inner h2, .contact-footer h2",
      );

      headings.forEach((heading) => {
        if (heading.dataset.splitDone) return;
        heading.dataset.splitDone = "true";

        const split = new SplitText(heading, {
          type: "words,lines",
          linesClass: "title-line-wrap",
          wordsClass: "title-word-item",
        });

        // Ensure accessibility
        heading.setAttribute("aria-label", heading.textContent);

        gsap.fromTo(
          split.words,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.05,
            scrollTrigger: {
              trigger: heading,
              start: "top 88%",
              once: true,
            },
          },
        );
      });
    } catch (e) {
      console.warn("SplitText init warning:", e);
    }
  }

  // 5. TAHAP 4: Motion Card Animations (Fade and slide up, once, alternating/staggered) + Hover Effects
  function initCardMotion() {
    if (reducedMotion.matches) return;

    // Hero entrance
    const hero = $(".hero");
    if (hero) {
      hero.classList.add("is-visible");
      animate(
        ".hero-copy > :not(.mega)",
        { opacity: [0, 1], transform: ["translateY(35px)", "translateY(0px)"] },
        { duration: 0.8, delay: (i) => i * 0.12, ease: [0.22, 1, 0.36, 1] }
      );
    }

    const cardGroups = [
      { trigger: ".about-bento", items: ".about-panel, .terminal" },
      { trigger: ".capability-list", items: ".capability" },
      { trigger: ".projects-grid", items: ".project-card:not(.hidden)" },
      { trigger: ".github-inner", items: ".github-profile, .github-tech span" },
      { trigger: ".playground-grid", items: ".play-card" },
      { trigger: ".timeline", items: ".timeline-item" },
      { trigger: ".certificate-list", items: ".certificate-row" },
    ];

    cardGroups.forEach(({ trigger, items }) => {
      const triggerEl = $(trigger);
      if (!triggerEl) return;
      const itemEls = $$(items, triggerEl);
      if (!itemEls.length) return;

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              obs.unobserve(entry.target);
              animate(
                itemEls,
                {
                  opacity: [0, 1],
                  transform: ["translateY(40px) scale(0.96)", "translateY(0px) scale(1)"],
                },
                { duration: 0.65, delay: (i) => i * 0.08, ease: [0.22, 1, 0.36, 1] }
              );
            }
          });
        },
        { threshold: 0.15 }
      );
      observer.observe(triggerEl);
    });

    // Hover effect for cards (slight lift, scale, soft shadow)
    $$(".project-card, .play-card, .about-panel, .terminal, .github-profile, .certificate-row").forEach((card) => {
      card.addEventListener("pointerenter", () => {
        animate(
          card,
          { transform: "translateY(-4px) scale(1.01)" },
          { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
        );
      });
      card.addEventListener("pointerleave", () => {
        animate(
          card,
          { transform: "translateY(0px) scale(1)" },
          { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
        );
      });
    });
  }

  // Picu animasi garis pensil saat section terlihat
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-visible"); seen.unobserve(e.target); }
  }), { threshold: 0.1 });
  $$(".section, .contact-footer").forEach((el) => seen.observe(el));

  // Parallax pita biru dan foto saat scroll
  if (!reducedMotion.matches) {
    gsap.registerPlugin(ScrollTrigger);
    const scrollTrigger = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  }

  initCardMotion();

  // 6. Typing Role Rotation
  const typing = $("#typingText");
  const roles = [
    "Web Developer",
    "UI/UX Designer",
    "IoT Enthusiast",
    "Tech Explorer",
    "Creative Thinker",
  ];
  if (typing && !reducedMotion.matches) {
    let index = 0;
    setInterval(() => {
      if (document.hidden || reducedMotion.matches) return;
      index = (index + 1) % roles.length;
      animate(
        typing,
        { opacity: [1, 0], transform: ["translateY(0px)", "translateY(-8px)"] },
        { duration: 0.14 }
      ).finished.then(() => {
        typing.textContent = roles[index];
        animate(
          typing,
          { opacity: [0, 1], transform: ["translateY(8px)", "translateY(0px)"] },
          { duration: 0.22, ease: [0.16, 1, 0.3, 1] }
        );
      });
    }, 3200);
  }

  // 7. Project Filtering
  const filters = $$(".filter-btn");
  const projects = $$(".project-card");
  function updateStackIndices() {
    let visibleIdx = 0;
    projects.forEach((project) => {
      if (!project.classList.contains("hidden")) {
        project.style.setProperty("--index", visibleIdx);
        visibleIdx++;
      }
    });
  }
  updateStackIndices();

  filters.forEach((button) =>
    button.addEventListener("click", () => {
      const category = button.dataset.filter;
      filters.forEach((filter) => {
        const selected = filter === button;
        filter.classList.toggle("active", selected);
        filter.setAttribute("aria-pressed", String(selected));
      });

      const visibleCards = [];
      projects.forEach((project) => {
        const visible =
          category === "all" || project.dataset.category === category;
        project.classList.toggle("hidden", !visible);
        if (visible) visibleCards.push(project);
      });

      updateStackIndices();

      if (!reducedMotion.matches && visibleCards.length > 0) {
        animate(
          visibleCards,
          {
            opacity: [0, 1],
            transform: ["translateY(20px) scale(0.97)", "translateY(0px) scale(1)"],
          },
          { duration: 0.45, delay: (i) => i * 0.05, ease: [0.22, 1, 0.36, 1] }
        );
      }

      if (typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.refresh();
      }
    }),
  );

  // 8. Sticky Stacking Cards Depth Scale & Dimming
  let stackFrame = 0;
  function updateStackDepth() {
    stackFrame = 0;
    if (innerWidth < 768 || reducedMotion.matches) return;
    const visibleCards = projects.filter(
      (p) => !p.classList.contains("hidden"),
    );
    visibleCards.forEach((card, idx) => {
      const rect = card.getBoundingClientRect();
      const nextCard = visibleCards[idx + 1];
      if (nextCard) {
        const nextRect = nextCard.getBoundingClientRect();
        if (nextRect.top <= rect.top + 60) {
          const distance = rect.top + 60 - nextRect.top;
          const progressVal = Math.min(1, Math.max(0, distance / 120));
          const scale = 1 - progressVal * 0.05;
          const brightness = 1 - progressVal * 0.06;
          card.style.setProperty("--stack-scale", scale.toFixed(3));
          card.style.setProperty("--stack-brightness", brightness.toFixed(3));
          return;
        }
      }
      card.style.setProperty("--stack-scale", "1");
      card.style.setProperty("--stack-brightness", "1");
    });
  }
  function queueStackDepth() {
    if (!stackFrame) stackFrame = requestAnimationFrame(updateStackDepth);
  }
  addEventListener("scroll", queueStackDepth, { passive: true });
  addEventListener("resize", queueStackDepth);

  // 9. Marquee Pause on Hover
  const marquee = $(".tech-marquee .marquee-track");
  if (marquee) {
    marquee.parentElement?.addEventListener("pointerenter", () => {
      marquee.style.animationPlayState = "paused";
    });
    marquee.parentElement?.addEventListener("pointerleave", () => {
      marquee.style.animationPlayState =
        document.hidden || reducedMotion.matches ? "paused" : "running";
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) marquee.style.animationPlayState = "paused";
    });
  }

  // 10. Focus Timer
  const timerDisplay = $("#timerDisplay");
  const timerProgress = $("#timerProgress");
  const timerStart = $("#timerStart");
  const timerReset = $("#timerReset");
  const timerSound = $("#timerSound");
  const focusStatus = $("#focusStatus");
  if (timerDisplay && timerProgress && timerStart && timerReset) {
    const circumference = 2 * Math.PI * 105;
    let duration = 25 * 60,
      remaining = duration,
      interval = 0,
      sessions = 0,
      minutes = 0,
      sound = false;
    const updateTimer = () => {
      timerDisplay.textContent = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
      timerProgress.style.strokeDasharray = circumference;
      timerProgress.style.strokeDashoffset =
        circumference * (1 - remaining / duration);
    };
    $$(".focus-mode").forEach((button) =>
      button.addEventListener("click", () => {
        clearInterval(interval);
        interval = 0;
        timerStart.innerHTML = '<i class="ph ph-play-fill"></i> START';
        $$(".focus-mode").forEach((item) =>
          item.classList.toggle("active", item === button),
        );
        duration = Number(button.dataset.minutes) * 60;
        remaining = duration;
        if (focusStatus) {
          focusStatus.textContent =
            button.dataset.mode === "focus" ? "READY TO FOCUS" : "BREAK TIME";
        }
        updateTimer();
      }),
    );
    timerStart.addEventListener("click", () => {
      if (interval) {
        clearInterval(interval);
        interval = 0;
        timerStart.innerHTML = '<i class="ph ph-play-fill"></i> RESUME';
        if (focusStatus) focusStatus.textContent = "PAUSED";
        return;
      }
      timerStart.innerHTML = '<i class="ph ph-pause-fill"></i> PAUSE';
      if (focusStatus) focusStatus.textContent = "FOCUSING";
      interval = setInterval(() => {
        remaining--;
        if (remaining <= 0) {
          clearInterval(interval);
          interval = 0;
          remaining = 0;
          timerStart.innerHTML = '<i class="ph ph-play-fill"></i> START';
          if (focusStatus) focusStatus.textContent = "SESSION COMPLETE";
          if ($(".focus-mode.active")?.dataset.mode === "focus") {
            sessions++;
            minutes += duration / 60;
            const sessionsEl = $("#focusSessions");
            const minutesEl = $("#focusMinutes");
            if (sessionsEl) sessionsEl.textContent = sessions;
            if (minutesEl) minutesEl.textContent = `${minutes} min`;
          }
          if (
            sound &&
            "Notification" in window &&
            Notification.permission === "granted"
          )
            new Notification("Focus session complete");
        }
        updateTimer();
      }, 1000);
    });
    timerReset.addEventListener("click", () => {
      clearInterval(interval);
      interval = 0;
      remaining = duration;
      timerStart.innerHTML = '<i class="ph ph-play-fill"></i> START';
      if (focusStatus) focusStatus.textContent = "READY TO FOCUS";
      updateTimer();
    });
    timerSound?.addEventListener("click", async () => {
      sound = !sound;
      if (
        sound &&
        "Notification" in window &&
        Notification.permission === "default"
      )
        await Notification.requestPermission();
      timerSound.innerHTML = sound
        ? '<i class="ph ph-speaker-high"></i>'
        : '<i class="ph ph-speaker-simple-x"></i>';
      timerSound.setAttribute("aria-pressed", String(sound));
    });
    updateTimer();
  }

  // 11. Tech Orbit Detail
  const techInfo = {
    HTML5: [
      "HTML5",
      "Markup language for structuring web content and interfaces.",
      ["WEB", "STRUCTURE", "ACCESSIBILITY"],
    ],
    CSS3: [
      "CSS3",
      "Style sheet language for layout, responsive design, and motion.",
      ["WEB", "DESIGN", "LAYOUT"],
    ],
    JavaScript: [
      "JavaScript",
      "Programming language for interactive experiences on the web.",
      ["WEB", "INTERACTION", "LOGIC"],
    ],
    Python: [
      "Python",
      "General-purpose programming language explored for software and AI.",
      ["SOFTWARE", "AI", "AUTOMATION"],
    ],
    React: [
      "React",
      "JavaScript library for building component-based user interfaces.",
      ["UI", "COMPONENTS", "WEB"],
    ],
    PHP: [
      "PHP",
      "Server-side language used in web application development.",
      ["BACKEND", "WEB", "SERVER"],
    ],
    Laravel: [
      "Laravel",
      "PHP framework used for web application development.",
      ["PHP", "WEB", "FRAMEWORK"],
    ],
    Flutter: [
      "Flutter",
      "UI toolkit for building applications with Dart.",
      ["DART", "APPLICATION", "UI"],
    ],
  };
  $$(".orbit-tech").forEach((button) =>
    button.addEventListener("click", () => {
      const info = techInfo[button.dataset.tech];
      if (!info) return;
      const [title, description, tags] = info;
      const orbitTitle = $("#orbitTitle");
      const orbitDescription = $("#orbitDescription");
      const orbitTags = $("#orbitTags");
      if (orbitTitle) orbitTitle.textContent = title;
      if (orbitDescription) orbitDescription.textContent = description;
      if (orbitTags) {
        orbitTags.replaceChildren(
          ...tags.map((tag) => {
            const span = document.createElement("span");
            span.textContent = tag;
            return span;
          }),
        );
      }
    }),
  );

  // 12. Interactive Terminal
  const terminalForm = $("#terminalForm"),
    terminalInput = $("#terminalInput"),
    terminalOutput = $("#terminalOutput");
  const commands = {
    help: [
      "Available commands:",
      "about     - About Hengky",
      "skills    - View technologies",
      "projects  - Explore projects",
      "github    - Open GitHub profile",
      "contact   - Contact information",
      "clear     - Clear terminal",
      "coffee    - Secret command",
    ],
    about: [
      "Name: Hengky Kurniawan",
      "Field: Informatics",
      "Location: Lampung, Indonesia",
      "Mindset: Always learning.",
    ],
    skills: [
      "Exploring HTML, CSS, JavaScript, PHP, Python,",
      "Laravel, React, Flutter, MySQL, Figma, MQTT,",
      "Node-RED, Arduino, and more.",
    ],
    projects: [
      "Available projects:",
      "Sistem Pengaduan Masyarakat",
      "FinAI",
      "Smart City",
      "Portal Sekolah",
      "Embedded System",
      "UI/UX Sistem Alumni",
    ],
    contact: [
      "Email: hengkykurniawan219@gmail.com",
      "Phone: +62 819-9413-9915",
    ],
    coffee: ["☕ Coffee mode activated.", "Code. Debug. Coffee. Repeat."],
  };
  function terminalLine(text, className = "") {
    const p = document.createElement("p");
    p.textContent = text;
    if (className) p.className = className;
    terminalOutput?.append(p);
    if (terminalOutput) terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }
  terminalForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const command = terminalInput.value.trim().toLowerCase();
    if (!command) return;
    terminalLine(`visitor@hengky:~$ ${command}`);
    if (command === "clear") terminalOutput?.replaceChildren();
    else if (command === "github") {
      terminalLine("Opening GitHub profile...");
      window.open("https://github.com/KetoprakRebus", "_blank", "noopener");
    } else
      (
        commands[command] || [`Command not found: ${command}. Type help.`]
      ).forEach((line) =>
        terminalLine(line, commands[command] ? "" : "terminal-error"),
      );
    terminalInput.value = "";
  });

  // 13. Certificate Preview Modal
  const modal = $("#imageModal"),
    modalImage = $("#modalImage"),
    modalTitle = $("#modalTitle");
  let previousFocus;
  function openModal(button) {
    previousFocus = button;
    if (modalImage) {
      modalImage.src = button.dataset.image;
      modalImage.alt = button.dataset.title;
    }
    if (modalTitle) {
      modalTitle.textContent = button.dataset.detail || button.dataset.title;
    }
    modal?.classList.add("open");
    modal?.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    lenis?.stop();
    $("#closeModal")?.focus();
  }
  function closeModal() {
    modal?.classList.remove("open");
    modal?.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lenis?.start();
    modalImage?.removeAttribute("src");
    previousFocus?.focus();
  }
  $$(".certificate-row").forEach((button) =>
    button.addEventListener("click", () => openModal(button)),
  );
  $("#closeModal")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal?.classList.contains("open"))
      closeModal();
  });

  // 14. Copy Email Action
  const copyButton = $("#copyEmail");
  copyButton?.addEventListener("click", async () => {
    const email = copyButton.dataset.email;
    try {
      if (navigator.clipboard && isSecureContext)
        await navigator.clipboard.writeText(email);
      else {
        const field = document.createElement("textarea");
        field.value = email;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.append(field);
        field.select();
        document.execCommand("copy");
        field.remove();
      }
      copyButton.classList.add("copied");
      const statusEl = $(".copy-status", copyButton);
      if (statusEl) statusEl.textContent = "Copied!";
      setTimeout(() => {
        copyButton.classList.remove("copied");
        if (statusEl) statusEl.textContent = "Copy email";
      }, 1800);
    } catch {
      const statusEl = $(".copy-status", copyButton);
      if (statusEl) statusEl.textContent = "Select email";
    }
  });

  // 15. Contact Form Submit
  // Isi data-formspree di index.html dengan ID form dari formspree.io
  $("#contactForm")?.addEventListener("submit", async (event) => {
    const id = event.currentTarget.dataset.formspree;
    if (id) {
      event.preventDefault();
      const el = event.currentTarget, button = el.querySelector('[type="submit"]');
      if (!el.reportValidity()) return;
      button.disabled = true;
      let ok = false;
      try {
        ok = (await fetch(`https://formspree.io/f/${id}`, { method: "POST", body: new FormData(el), headers: { Accept: "application/json" } })).ok;
      } catch {}
      button.disabled = false;
      if (ok) el.reset();
      let note = el.querySelector(".send-status");
      if (!note) { note = document.createElement("p"); note.className = "send-status"; note.setAttribute("role", "status"); el.append(note); }
      note.textContent = ok ? "Pesan terkirim. Terima kasih!" : "Pesan gagal dikirim. Coba lagi atau kirim lewat email.";
      return;
    }
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = `Portfolio inquiry from ${String(data.get("name")).trim()}`;
    const body = `${String(data.get("message")).trim()}\n\nFrom: ${String(data.get("name")).trim()}\nReply to: ${String(data.get("email")).trim()}`;
    location.href = `mailto:hengkykurniawan219@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 16. Developer Fact Rotation
  const factText = $("#factText"),
    factNumber = $("#factNumber"),
    nextFact = $("#nextFact");
  if (factText && nextFact) {
    const facts = [
      "Every great developer started somewhere.",
      "The first computer bug was an actual moth, found in 1947.",
      "You can learn more from reading error messages than from luck.",
      "Clean code is written for the next person who reads it.",
      "The best way to understand a system is to build a small one.",
      "Coffee is not a requirement, but it helps.",
      "Debugging is twice as hard as writing code, so write simply.",
    ];
    let factIndex = 0;
    nextFact.addEventListener("click", () => {
      factIndex = (factIndex + 1) % facts.length;
      factText.textContent = facts[factIndex];
      if (factNumber)
        factNumber.textContent = `FACT #${String(factIndex + 1).padStart(3, "0")}`;
    });
  }

  // Cleanup on unload / unmount
  window.addEventListener("beforeunload", () => {
    lenis?.destroy();
    ScrollTrigger.getAll().forEach((t) => t.kill());
  });
});
