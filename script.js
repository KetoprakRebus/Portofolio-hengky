document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  // Mobile full-screen navigation drawer.
  const menuToggle = $("#mobileToggle");
  const nav = $("#navLinks");
  function closeMenu() {
    nav?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation");
    document.body.classList.remove("menu-open");
  }
  menuToggle?.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav?.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
  });
  $$("#navLinks a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });

  // Active navigation, progress bar, and floating scroll ring share one rAF update.
  const progress = $("#scrollProgress");
  const scrollRing = $("#scrollRing");
  const ringFill = $("#ringFill");
  const RING_LEN = 2 * Math.PI * 19;
  if (ringFill) { ringFill.style.strokeDasharray = RING_LEN; ringFill.style.strokeDashoffset = RING_LEN; }
  scrollRing?.addEventListener("click", () => scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" }));
  const navLinks = $$(".site-nav a");
  const sections = navLinks.map(link => [link, $(link.getAttribute("href"))]).filter(([, section]) => section);
  let scrollFrame = 0;
  function updateScroll() {
    scrollFrame = 0;
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, scrollY / maxScroll) : 0;
    if (progress) progress.style.transform = `scaleX(${ratio})`;
    if (ringFill && scrollRing) {
      ringFill.style.strokeDashoffset = RING_LEN * (1 - ratio);
      scrollRing.classList.toggle("is-visible", scrollY > innerHeight * .5);
    }
    let active;
    for (const [link, section] of sections) if (section.getBoundingClientRect().top <= innerHeight * .4) active = link;
    navLinks.forEach(link => {
      const selected = link === active;
      link.classList.toggle("active", selected);
      if (selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  function queueScroll() { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll); }
  addEventListener("scroll", queueScroll, { passive: true });
  addEventListener("resize", queueScroll);
  addEventListener("load", queueScroll);
  updateScroll();

  // Initial, once-only section and masked headline reveals.
  const hero = $(".hero");
  requestAnimationFrame(() => hero?.classList.add("is-visible"));
  if (!reducedMotion.matches && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add("is-visible");
      revealObserver.unobserve(target);
    }), { threshold: .08 });
    $$(".section:not(.hero), .recognition, .contact-footer").forEach(section => {
      section.classList.add("reveal-ready");
      revealObserver.observe(section);
    });
    // Stagger cards and certificate rows within their section.
    $$(".projects-grid").forEach(grid => { grid.classList.add("reveal-ready"); [...grid.children].forEach(card => card.classList.add("reveal-item")); revealObserver.observe(grid); });
    $$(".certificate-list").forEach(list => { list.classList.add("reveal-ready"); [...list.children].forEach(row => row.classList.add("reveal-item")); revealObserver.observe(list); });
  } else {
    $$(".section,.recognition,.contact-footer").forEach(section => section.classList.add("is-visible"));
  }

  // Rotate real roles already present in the portfolio.
  const typing = $("#typingText");
  const roles = ["Web Developer", "UI/UX Designer", "IoT Enthusiast", "Tech Explorer", "Creative Thinker"];
  if (typing && !reducedMotion.matches) {
    let index = 0;
    setInterval(() => {
      if (document.hidden || reducedMotion.matches) return;
      index = (index + 1) % roles.length;
      typing.animate([{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-8px)" }], { duration: 140, easing: "ease-in" }).onfinish = () => {
        typing.textContent = roles[index];
        typing.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" });
      };
    }, 3200);
  }

  // Filter real project categories & recalculate stacking --index.
  const filters = $$(".filter-btn");
  const projects = $$(".project-card");
  function updateStackIndices() {
    let visibleIdx = 0;
    projects.forEach(project => {
      if (!project.classList.contains("hidden")) {
        project.style.setProperty("--index", visibleIdx);
        visibleIdx++;
      }
    });
  }
  updateStackIndices();

  filters.forEach(button => button.addEventListener("click", () => {
    const category = button.dataset.filter;
    filters.forEach(filter => {
      const selected = filter === button;
      filter.classList.toggle("active", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
    projects.forEach((project) => {
      const visible = category === "all" || project.dataset.category === category;
      project.classList.toggle("hidden", !visible);
    });
    updateStackIndices();
  }));

  // Sticky stacking cards depth scale & dimming via single passive rAF scroll listener.
  let stackFrame = 0;
  function updateStackDepth() {
    stackFrame = 0;
    if (innerWidth < 768 || reducedMotion.matches) return;
    const visibleCards = projects.filter(p => !p.classList.contains("hidden"));
    visibleCards.forEach((card, idx) => {
      const rect = card.getBoundingClientRect();
      const nextCard = visibleCards[idx + 1];
      if (nextCard) {
        const nextRect = nextCard.getBoundingClientRect();
        // If next card is rising to cover this card
        if (nextRect.top <= rect.top + 60) {
          const distance = (rect.top + 60) - nextRect.top;
          const progress = Math.min(1, Math.max(0, distance / 120));
          const scale = 1 - progress * 0.05;
          const brightness = 1 - progress * 0.06;
          card.style.setProperty("--stack-scale", scale.toFixed(3));
          card.style.setProperty("--stack-brightness", brightness.toFixed(3));
          return;
        }
      }
      card.style.setProperty("--stack-scale", "1");
      card.style.setProperty("--stack-brightness", "1");
    });
  }
  function queueStackDepth() { if (!stackFrame) stackFrame = requestAnimationFrame(updateStackDepth); }
  addEventListener("scroll", queueStackDepth, { passive: true });
  addEventListener("resize", queueStackDepth);

  // Pause ambient marquee when pointer hovers or document is hidden.
  const marquee = $(".tech-marquee .marquee-track");
  if (marquee) {
    marquee.parentElement.addEventListener("pointerenter", () => { marquee.style.animationPlayState = "paused"; });
    marquee.parentElement.addEventListener("pointerleave", () => { marquee.style.animationPlayState = document.hidden || reducedMotion.matches ? "paused" : "running"; });
    document.addEventListener("visibilitychange", () => { if (document.hidden) marquee.style.animationPlayState = "paused"; });
  }

  // Focus timer; session totals remain local to current visit.
  const timerDisplay = $("#timerDisplay");
  const timerProgress = $("#timerProgress");
  const timerStart = $("#timerStart");
  const timerReset = $("#timerReset");
  const timerSound = $("#timerSound");
  if (timerDisplay && timerProgress && timerStart && timerReset) {
    const circumference = 2 * Math.PI * 105;
    let duration = 25 * 60, remaining = duration, interval = 0, sessions = 0, minutes = 0, sound = false;
    const updateTimer = () => {
      timerDisplay.textContent = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
      timerProgress.style.strokeDasharray = circumference;
      timerProgress.style.strokeDashoffset = circumference * (1 - remaining / duration);
    };
    $$(".focus-mode").forEach(button => button.addEventListener("click", () => {
      clearInterval(interval); interval = 0; timerStart.innerHTML = '<i class="ph ph-play-fill"></i> START';
      $$(".focus-mode").forEach(item => item.classList.toggle("active", item === button));
      duration = Number(button.dataset.minutes) * 60; remaining = duration;
      $("#timerLabel").textContent = button.dataset.mode === "focus" ? "TIME TO FOCUS" : "TAKE A BREAK";
      $("#focusStatus").textContent = button.dataset.mode === "focus" ? "READY TO FOCUS" : "BREAK TIME";
      updateTimer();
    }));
    timerStart.addEventListener("click", () => {
      if (interval) { clearInterval(interval); interval = 0; timerStart.innerHTML = '<i class="ph ph-play-fill"></i> RESUME'; $("#focusStatus").textContent = "PAUSED"; return; }
      timerStart.innerHTML = '<i class="ph ph-pause-fill"></i> PAUSE'; $("#focusStatus").textContent = "FOCUSING";
      interval = setInterval(() => {
        remaining--;
        if (remaining <= 0) {
          clearInterval(interval); interval = 0; remaining = 0; timerStart.innerHTML = '<i class="ph ph-play-fill"></i> START'; $("#focusStatus").textContent = "SESSION COMPLETE";
          if ($(".focus-mode.active")?.dataset.mode === "focus") { sessions++; minutes += duration / 60; $("#focusSessions").textContent = sessions; $("#focusMinutes").textContent = `${minutes} min`; }
          if (sound && "Notification" in window && Notification.permission === "granted") new Notification("Focus session complete");
        }
        updateTimer();
      }, 1000);
    });
    timerReset.addEventListener("click", () => { clearInterval(interval); interval = 0; remaining = duration; timerStart.innerHTML = '<i class="ph ph-play-fill"></i> START'; $("#focusStatus").textContent = "READY TO FOCUS"; updateTimer(); });
    timerSound?.addEventListener("click", async () => {
      sound = !sound;
      if (sound && "Notification" in window && Notification.permission === "default") await Notification.requestPermission();
      timerSound.innerHTML = sound ? '<i class="ph ph-speaker-high"></i>' : '<i class="ph ph-speaker-simple-x"></i>';
      timerSound.setAttribute("aria-pressed", String(sound));
    });
    updateTimer();
  }

  // Technology orbit detail content.
  const techInfo = {
    HTML5: ["HTML5", "Markup language for structuring web content and interfaces.", ["WEB", "STRUCTURE", "ACCESSIBILITY"]],
    CSS3: ["CSS3", "Style sheet language for layout, responsive design, and motion.", ["WEB", "DESIGN", "LAYOUT"]],
    JavaScript: ["JavaScript", "Programming language for interactive experiences on the web.", ["WEB", "INTERACTION", "LOGIC"]],
    Python: ["Python", "General-purpose programming language explored for software and AI.", ["SOFTWARE", "AI", "AUTOMATION"]],
    React: ["React", "JavaScript library for building component-based user interfaces.", ["UI", "COMPONENTS", "WEB"]],
    PHP: ["PHP", "Server-side language used in web application development.", ["BACKEND", "WEB", "SERVER"]],
    Laravel: ["Laravel", "PHP framework used for web application development.", ["PHP", "WEB", "FRAMEWORK"]],
    Flutter: ["Flutter", "UI toolkit for building applications with Dart.", ["DART", "APPLICATION", "UI"]]
  };
  $$(".orbit-tech").forEach(button => button.addEventListener("click", () => {
    const [title, description, tags] = techInfo[button.dataset.tech];
    $("#orbitTitle").textContent = title;
    $("#orbitDescription").textContent = description;
    $("#orbitTags").replaceChildren(...tags.map(tag => { const span = document.createElement("span"); span.textContent = tag; return span; }));
  }));

  // Interactive terminal uses textContent for user-provided commands.
  const terminalForm = $("#terminalForm"), terminalInput = $("#terminalInput"), terminalOutput = $("#terminalOutput");
  const commands = {
    help: ["Available commands:", "about     - About Hengky", "skills    - View technologies", "projects  - Explore projects", "github    - Open GitHub profile", "contact   - Contact information", "clear     - Clear terminal", "coffee    - Secret command"],
    about: ["Name: Hengky Kurniawan", "Field: Informatics", "Location: Lampung, Indonesia", "Mindset: Always learning."],
    skills: ["Exploring HTML, CSS, JavaScript, PHP, Python,", "Laravel, React, Flutter, MySQL, Figma, MQTT,", "Node-RED, Arduino, and more."],
    projects: ["Available projects:", "Sistem Pengaduan Masyarakat", "FinAI", "Smart City", "Portal Sekolah", "Embedded System", "UI/UX Sistem Alumni"],
    contact: ["Email: hengkykurniawan219@gmail.com", "Phone: +62 819-9413-9915"],
    coffee: ["☕ Coffee mode activated.", "Code. Debug. Coffee. Repeat."]
  };
  function terminalLine(text, className = "") { const p = document.createElement("p"); p.textContent = text; if (className) p.className = className; terminalOutput.append(p); terminalOutput.scrollTop = terminalOutput.scrollHeight; }
  terminalForm?.addEventListener("submit", event => {
    event.preventDefault(); const command = terminalInput.value.trim().toLowerCase(); if (!command) return;
    terminalLine(`visitor@hengky:~$ ${command}`);
    if (command === "clear") terminalOutput.replaceChildren();
    else if (command === "github") { terminalLine("Opening GitHub profile..."); window.open("https://github.com/KetoprakRebus", "_blank", "noopener"); }
    else (commands[command] || [`Command not found: ${command}. Type help.`]).forEach(line => terminalLine(line, commands[command] ? "" : "terminal-error"));
    terminalInput.value = "";
  });

  // Certificate preview modal, existing image paths and titles preserved.
  const modal = $("#imageModal"), modalImage = $("#modalImage"), modalTitle = $("#modalTitle");
  let previousFocus;
  function openModal(button) {
    previousFocus = button; modalImage.src = button.dataset.image; modalImage.alt = button.dataset.title;
    modalTitle.textContent = button.dataset.detail || button.dataset.title; modal.classList.add("open"); modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden"; $("#closeModal").focus();
  }
  function closeModal() {
    modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); document.body.style.overflow = "";
    modalImage.removeAttribute("src"); previousFocus?.focus();
  }
  $$(".certificate-row").forEach(button => button.addEventListener("click", () => openModal(button)));
  $("#closeModal")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", event => { if (event.target === modal) closeModal(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape" && modal?.classList.contains("open")) closeModal(); });

  // Copy the real email address with visible status and fallback.
  const copyButton = $("#copyEmail");
  copyButton?.addEventListener("click", async () => {
    const email = copyButton.dataset.email;
    try {
      if (navigator.clipboard && isSecureContext) await navigator.clipboard.writeText(email);
      else { const field = document.createElement("textarea"); field.value = email; field.style.position = "fixed"; field.style.opacity = "0"; document.body.append(field); field.select(); document.execCommand("copy"); field.remove(); }
      copyButton.classList.add("copied"); $(".copy-status", copyButton).textContent = "Copied!";
      setTimeout(() => { copyButton.classList.remove("copied"); $(".copy-status", copyButton).textContent = "Copy email"; }, 1800);
    } catch { $(".copy-status", copyButton).textContent = "Select email"; }
  });

  $("#contactForm")?.addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = `Portfolio inquiry from ${String(data.get("name")).trim()}`;
    const body = `${String(data.get("message")).trim()}\n\nFrom: ${String(data.get("name")).trim()}\nReply to: ${String(data.get("email")).trim()}`;
    location.href = `mailto:hengkykurniawan219@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  $("#year").textContent = new Date().getFullYear();

  // Developer fact rotation for the playground card.
  const factText = $("#factText"), factNumber = $("#factNumber"), nextFact = $("#nextFact");
  if (factText && nextFact) {
    const facts = [
      "Every great developer started somewhere.",
      "The first computer bug was an actual moth, found in 1947.",
      "You can learn more from reading error messages than from luck.",
      "Clean code is written for the next person who reads it.",
      "The best way to understand a system is to build a small one.",
      "Coffee is not a requirement, but it helps.",
      "Debugging is twice as hard as writing code, so write simply."
    ];
    let factIndex = 0;
    nextFact.addEventListener("click", () => {
      factIndex = (factIndex + 1) % facts.length;
      factText.textContent = facts[factIndex];
      if (factNumber) factNumber.textContent = `FACT #${String(factIndex + 1).padStart(3, "0")}`;
    });
  }



  // Smooth anchor scrolling in JS (avoids CSS scroll-behavior fighting scroll).
  $$('a[href^="#"]').forEach(link => {
    const id = link.getAttribute("href");
    if (!id || id === "#") return;
    const target = $(id);
    if (!target) return;
    link.addEventListener("click", event => {
      event.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
    });
  });

  // Lightweight once-only scroll reveals (GSAP + ScrollTrigger, GPU-composited).
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  if (hasGSAP && !reducedMotion.matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.context(() => {
      $$(".projects-grid.reveal-ready, .certificate-list.reveal-ready").forEach(el => el.classList.remove("reveal-ready"));

      const reveal = (els, triggerEl) => {
        if (!els.length) return;
        gsap.from(els, {
          opacity: 0, y: 20, duration: .55, ease: "power2.out", stagger: .08,
          scrollTrigger: { trigger: triggerEl || els[0].parentElement, start: "top 86%", once: true }
        });
      };

      reveal($$(".about-bento > *"), ".about-bento");
      reveal($$(".capability"), ".capability-list");
      reveal($$(".project-card"), ".projects-grid");
      reveal($$(".certificate-row"), ".certificate-list");
      reveal($$(".timeline-item"), ".timeline");
      reveal($$(".play-card"), ".playground-grid");
    });
  }
});
