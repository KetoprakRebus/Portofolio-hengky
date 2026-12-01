
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;


/* =================================
   SMART NAVBAR SCROLL BEHAVIOR
================================= */

const smartNavbar = document.querySelector(".navbar");

let previousScroll = window.scrollY;
let navbarTicking = false;

function updateSmartNavbar() {
  const currentScroll = window.scrollY;
  const mobileMenuOpen =
    document.querySelector("#navLinks")?.classList.contains("open");

  if (currentScroll < 80 || mobileMenuOpen) {
    smartNavbar.classList.remove("nav-hidden");
    smartNavbar.classList.add("nav-visible");
  } else if (currentScroll > previousScroll + 5) {
    smartNavbar.classList.add("nav-hidden");
    smartNavbar.classList.remove("nav-visible");
  } else if (currentScroll < previousScroll - 5) {
    smartNavbar.classList.remove("nav-hidden");
    smartNavbar.classList.add("nav-visible");
  }

  previousScroll = currentScroll;
  navbarTicking = false;
}

window.addEventListener("scroll", () => {
  if (!navbarTicking) {
    requestAnimationFrame(updateSmartNavbar);
    navbarTicking = true;
  }
}, { passive: true });



  // =====================================
  // THEME
  // =====================================

  const themeButton = $("#themeToggle");

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("hengky-theme", theme);

    if (themeButton) {
      themeButton.innerHTML = theme === "dark"
        ? '<i class="ph ph-sun"></i>'
        : '<i class="ph ph-moon"></i>';
    }

    window.updateThreeTheme?.(theme);
  }

  setTheme(
    localStorage.getItem("hengky-theme") === "dark"
      ? "dark" : "light"
  );

  themeButton?.addEventListener("click", () => {
    setTheme(
      document.documentElement.dataset.theme === "dark"
        ? "light" : "dark"
    );
  });


  // =====================================
  // NAVIGATION
  // =====================================

  const nav = $("#navLinks");
  const mobileButton = $("#mobileToggle");

  mobileButton?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    mobileButton.innerHTML = open
      ? '<i class="ph ph-x"></i>'
      : '<i class="ph ph-list"></i>';
  });

  $$("#navLinks a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      mobileButton.innerHTML = '<i class="ph ph-list"></i>';
    });
  });

  // Active navigation
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      $$("#navLinks a").forEach(link => {
        link.classList.toggle(
          "active",
          link.getAttribute("href") === `#${entry.target.id}`
        );
      });
    });
  }, { rootMargin: "-35% 0px -55% 0px" });

  $$("main section[id]").forEach(section =>
    navObserver.observe(section)
  );


  // =====================================
  // SCROLL PROGRESS
  // =====================================

  const progress = $("#scrollProgress");
  const navbar = $("#navbar");

  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
    navbar.style.boxShadow = scrollY > 20
      ? "0 8px 30px rgba(0,0,0,.06)"
      : "none";
  }

  addEventListener("scroll", onScroll, { passive: true });
  onScroll();


  // =====================================
  // TYPING EFFECT
  // =====================================

  const typing = $("#typingText");
  const roles = [
    "Web Developer",
    "UI/UX Designer",
    "IoT Enthusiast",
    "Tech Explorer",
    "Creative Thinker"
  ];

  if (typing && !reduced) {
    let word = 0;
    let position = 0;
    let deleting = false;

    function type() {
      const current = roles[word];
      position += deleting ? -1 : 1;
      typing.textContent = current.slice(0, position);

      let delay = deleting ? 45 : 85;

      if (!deleting && position === current.length) {
        deleting = true;
        delay = 1500;
      }

      if (deleting && position === 0) {
        deleting = false;
        word = (word + 1) % roles.length;
        delay = 350;
      }

      setTimeout(type, delay);
    }

    setTimeout(type, 500);
  }


  // =====================================
  // SCROLL REVEAL
  // =====================================

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  $$(".reveal").forEach(element => {
    if (reduced) {
      element.classList.add("is-visible");
    } else {
      revealObserver.observe(element);
    }
  });


  /* =========================================
   FLEXIBLE SVG LANYARD
========================================= */

(() => {
  const stage = document.querySelector("#lanyardStage");
  const body = document.querySelector("#lanyardBody");
  const card = document.querySelector("#lanyardCard");
  const shadow = document.querySelector("#lanyardShadow");

  const leftPath = document.querySelector("#strapLeftPath");
  const rightPath = document.querySelector("#strapRightPath");
  const leftStitch = document.querySelector("#strapLeftStitch");
  const rightStitch = document.querySelector("#strapRightStitch");

  if (!stage || !body || !card || !leftPath || !rightPath) return;

  // ukuran koordinat SVG
  const STAGE_W = 420;
  const ANCHOR_Y = 78;
  const ANCHOR_LEFT_X = 175;
  const ANCHOR_RIGHT_X = 245;

  const BODY_BASE_X = 210;
  const BODY_BASE_Y = 246;

  const ATTACH_HALF = 18;

  let dragging = false;
  let pointerId = null;

  let x = 0;
  let y = 0;
  let rot = 0;

  let vx = 0;
  let vy = 0;
  let vr = 0;

  let lastX = 0;
  let lastY = 0;
  let lastT = 0;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function rotatePoint(px, py, deg) {
    const rad = deg * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    return {
      x: px * cos - py * sin,
      y: px * sin + py * cos
    };
  }

  function makePath(ax, ay, bx, by, side) {
    const sag = 88 + Math.max(0, y) * 0.55 + Math.abs(x) * 0.12;
    const dir = side === "left" ? -1 : 1;

    const c1x = ax + dir * 6;
    const c1y = ay + sag * 0.30;

    const c2x = bx + dir * -32;
    const c2y = by - sag * 0.42;

    return `M ${ax} ${ay} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${bx} ${by}`;
  }

  function render() {
    // body bergerak menyatu: buckle + clip + card
    body.style.transform =
      `translate(calc(-50% + ${x}px), ${y}px) rotate(${rot}deg)`;

    // titik sambungan strap ke buckle
    const leftAttach = rotatePoint(-ATTACH_HALF, 0, rot);
    const rightAttach = rotatePoint(ATTACH_HALF, 0, rot);

    const leftX = BODY_BASE_X + x + leftAttach.x;
    const leftY = BODY_BASE_Y + y + leftAttach.y;

    const rightX = BODY_BASE_X + x + rightAttach.x;
    const rightY = BODY_BASE_Y + y + rightAttach.y;

    const dLeft = makePath(
      ANCHOR_LEFT_X, ANCHOR_Y,
      leftX, leftY,
      "left"
    );

    const dRight = makePath(
      ANCHOR_RIGHT_X, ANCHOR_Y,
      rightX, rightY,
      "right"
    );

    leftPath.setAttribute("d", dLeft);
    rightPath.setAttribute("d", dRight);

    leftStitch?.setAttribute("d", dLeft);
    rightStitch?.setAttribute("d", dRight);

    if (shadow) {
      shadow.style.transform =
        `translateX(calc(-50% + ${x * 0.28}px)) scale(${1 + Math.abs(rot) / 160}, 1)`;
      shadow.style.opacity = `${0.16 + Math.min(0.12, Math.abs(y) / 500)}`;
    }
  }

  function onDown(e) {
    if (e.button !== undefined && e.button !== 0) return;

    dragging = true;
    pointerId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    lastT = performance.now();

    vx = 0;
    vy = 0;
    vr = 0;

    card.classList.add("is-dragging");

    card.setPointerCapture?.(pointerId);

    const hint = document.querySelector("#dragHint");
    if (hint) hint.style.opacity = "0";

    e.preventDefault();
  }

  function onMove(e) {
    if (!dragging || e.pointerId !== pointerId) return;

    const now = performance.now();
    const dt = Math.max(8, now - lastT);

    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;

    x = clamp(x + dx, -120, 120);
    y = clamp(y + dy, -12, 125);

    vx = dx / dt * 15;
    vy = dy / dt * 15;

    rot = clamp(rot + dx * 0.12, -32, 32);
    vr += dx * 0.0025;

    lastX = e.clientX;
    lastY = e.clientY;
    lastT = now;

    render();
  }

  function onUp() {
    dragging = false;
    pointerId = null;
    card.classList.remove("is-dragging");
  }

  card.addEventListener("pointerdown", onDown);
  card.addEventListener("pointermove", onMove);
  card.addEventListener("pointerup", onUp);
  card.addEventListener("pointercancel", onUp);
  card.addEventListener("lostpointercapture", onUp);

  function animate() {
    if (!dragging) {
      // spring balik ke posisi awal
      vx += -x * 0.018;
      vy += -y * 0.022;
      vr += -rot * 0.024;

      x += vx;
      y += vy;
      rot += vr;

      vx *= 0.90;
      vy *= 0.90;
      vr *= 0.88;

      if (Math.abs(x) < 0.05) x = 0;
      if (Math.abs(y) < 0.05) y = 0;
      if (Math.abs(rot) < 0.05) rot = 0;

      render();
    }

    requestAnimationFrame(animate);
  }

  render();
  animate();
})();



  // =====================================
  // PROJECT FILTER
  // =====================================

  const filters = $$(".filter-btn");
  const projects = $$(".project-card");

  filters.forEach(button => {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;

      filters.forEach(item =>
        item.classList.toggle("active", item === button)
      );

      projects.forEach((project, index) => {
        const visible =
          category === "all" ||
          project.dataset.category === category;

        project.classList.toggle("hidden", !visible);

        if (visible && !reduced) {
          project.animate(
            [
              { opacity: 0, transform: "translateY(15px)" },
              { opacity: 1, transform: "translateY(0)" }
            ],
            {
              duration: 400,
              delay: index * 35,
              easing: "ease-out"
            }
          );
        }
      });
    });
  });


  // =====================================
  // PROJECT 3D TILT
  // =====================================

  if (matchMedia("(pointer:fine)").matches && !reduced) {
    $$(".project-image").forEach(element => {
      element.addEventListener("pointermove", event => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        const rotateY = (x - .5) * 7;
        const rotateX = (.5 - y) * 7;

        element.style.transform =
          `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });

      element.addEventListener("pointerleave", () => {
        element.style.transform = "";
      });
    });
  }


  // =====================================
  // INTERACTIVE TERMINAL
  // =====================================

  const terminalForm = $("#terminalForm");
  const terminalInput = $("#terminalInput");
  const terminalOutput = $("#terminalOutput");

  const commands = {
    help: [
      "Available commands:",
      "about     - About Hengky",
      "skills    - View technologies",
      "projects  - Explore projects",
      "github    - Open GitHub profile",
      "contact   - Contact information",
      "clear     - Clear terminal",
      "coffee    - Secret command"
    ],

    about: [
      "Name: Hengky Kurniawan",
      "Field: Informatics",
      "Location: Lampung, Indonesia",
      "Mindset: Always learning."
    ],

    skills: [
      "Exploring HTML, CSS, JavaScript, PHP, Python,",
      "Laravel, React, Flutter, MySQL, Figma, MQTT,",
      "Node-RED, Arduino, and more."
    ],

    projects: [
      "Available projects:",
      "Sistem Pengaduan Masyarakat",
      "FinAI",
      "Smart City",
      "Portal Sekolah",
      "Embedded System",
      "UI/UX Sistem Alumni"
    ],

    contact: [
      "Email: hengkykurniawan219@gmail.com",
      "Phone: +62 819-9413-9915"
    ],

    coffee: [
      "☕ Coffee mode activated.",
      "Code. Debug. Coffee. Repeat."
    ]
  };

  function addTerminalLine(text, className = "") {
    const p = document.createElement("p");
    p.textContent = text;
    if (className) p.className = className;
    terminalOutput.appendChild(p);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  terminalForm?.addEventListener("submit", event => {
    event.preventDefault();

    const command = terminalInput.value.trim().toLowerCase();
    if (!command) return;

    addTerminalLine(`visitor@hengky:~$ ${command}`);

    if (command === "clear") {
      terminalOutput.innerHTML = "";
    } else if (commands[command]) {
      commands[command].forEach(line => addTerminalLine(line));
    } else if (command === "github") {
      addTerminalLine("Opening GitHub profile...");
      window.open("https://github.com/KetoprakRebus", "_blank", "noopener");
    } else {
      addTerminalLine(
        `Command not found: ${command}. Type help.`,
        "terminal-error"
      );
    }

    terminalInput.value = "";
  });


  // =====================================
  // CERTIFICATE MODAL
  // =====================================

  const modal = $("#imageModal");
  const modalImage = $("#modalImage");
  const modalTitle = $("#modalTitle");

  function openModal(src, title) {
    modalImage.src = src;
    modalTitle.textContent = title;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  $$(".cert-card").forEach(button => {
    button.addEventListener("click", () => {
      openModal(button.dataset.image, button.dataset.title);
    });
  });

  $("#closeModal")?.addEventListener("click", closeModal);

  modal?.addEventListener("click", event => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal();
  });


  // =====================================
  // THREE.JS TECHNOLOGY BACKGROUND
  // =====================================

  const canvas = $("#threeBackground");

  if (canvas && window.THREE) {
    const THREE = window.THREE;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      55,
      innerWidth / innerHeight,
      .1,
      100
    );

    camera.position.z = 9;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true
    });

    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(innerWidth, innerHeight);

    const world = new THREE.Group();
    scene.add(world);

    // Use the right side for decorative objects
    const rightSide = new THREE.Group();
    rightSide.position.x = 3.1;
    world.add(rightSide);

    // CPU / CHIP
    const chip = new THREE.Group();

    const chipBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 1.5, .22),
      new THREE.MeshStandardMaterial({
        color: 0x343b43,
        metalness: .8,
        roughness: .25
      })
    );

    chip.add(chipBody);

    const chipCore = new THREE.Mesh(
      new THREE.BoxGeometry(.75, .75, .28),
      new THREE.MeshStandardMaterial({
        color: 0xd96b42,
        emissive: 0x8e3214,
        emissiveIntensity: .65,
        metalness: .6,
        roughness: .25
      })
    );

    chipCore.position.z = .2;
    chip.add(chipCore);

    // CPU PINS
    const pinMaterial = new THREE.MeshStandardMaterial({
      color: 0xc5a477,
      metalness: .85,
      roughness: .25
    });

    for (let i = 0; i < 5; i++) {
      const offset = (i - 2) * .27;

      for (const side of [-1, 1]) {
        const horizontal = new THREE.Mesh(
          new THREE.BoxGeometry(.18, .045, .08),
          pinMaterial
        );

        horizontal.position.set(
          offset,
          side * .83,
          0
        );

        chip.add(horizontal);

        const vertical = new THREE.Mesh(
          new THREE.BoxGeometry(.045, .18, .08),
          pinMaterial
        );

        vertical.position.set(
          side * .83,
          offset,
          0
        );

        chip.add(vertical);
      }
    }

    chip.position.set(.5, .6, -1);
    chip.scale.setScalar(1.1);
    rightSide.add(chip);


    // NETWORK NODES
    const nodeGroup = new THREE.Group();
    nodeGroup.position.set(1.5, -1.7, -2);
    rightSide.add(nodeGroup);

    const nodes = [];
    const nodeMaterial = new THREE.MeshBasicMaterial({
      color: 0x4286a5
    });

    for (let i = 0; i < 14; i++) {
      const angle = i / 14 * Math.PI * 2;
      const radius = 1.4 + Math.random() * .7;

      const node = new THREE.Mesh(
        new THREE.SphereGeometry(.065, 12, 12),
        nodeMaterial.clone()
      );

      node.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        (Math.random() - .5) * .6
      );

      nodes.push(node);
      nodeGroup.add(node);
    }

    const linePositions = [];

    nodes.forEach((node, i) => {
      const next = nodes[(i + 1) % nodes.length];

      linePositions.push(
        node.position.x,
        node.position.y,
        node.position.z,
        next.position.x,
        next.position.y,
        next.position.z
      );
    });

    const networkGeometry = new THREE.BufferGeometry();

    networkGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(linePositions, 3)
    );

    const networkMaterial = new THREE.LineBasicMaterial({
      color: 0x4286a5,
      transparent: true,
      opacity: .5
    });

    nodeGroup.add(
      new THREE.LineSegments(networkGeometry, networkMaterial)
    );


    // FLOATING CODE BRACKETS
    const bracketGroup = new THREE.Group();
    bracketGroup.position.set(-1.5, -2.2, -2);
    rightSide.add(bracketGroup);

    const bracketMaterial = new THREE.MeshBasicMaterial({
      color: 0xd96b42,
      wireframe: true,
      transparent: true,
      opacity: .7
    });

    const bracket = new THREE.Mesh(
      new THREE.TorusGeometry(.6, .06, 8, 30, Math.PI * 1.2),
      bracketMaterial
    );

    bracket.rotation.z = Math.PI / 2;
    bracketGroup.add(bracket);

    const codeRing = new THREE.Mesh(
      new THREE.TorusGeometry(.8, .012, 8, 80),
      new THREE.MeshBasicMaterial({
        color: 0x4286a5,
        transparent: true,
        opacity: .4
      })
    );

    codeRing.rotation.x = 1.1;
    bracketGroup.add(codeRing);


    // FLOATING GEOMETRIES
    const floating = [];

    const geometryList = [
      new THREE.IcosahedronGeometry(.4, 1),
      new THREE.OctahedronGeometry(.42),
      new THREE.TetrahedronGeometry(.45),
      new THREE.DodecahedronGeometry(.4)
    ];

    for (let i = 0; i < 12; i++) {
      const object = new THREE.Mesh(
        geometryList[i % geometryList.length],
        new THREE.MeshBasicMaterial({
          color: i % 2 ? 0xd96b42 : 0x4286a5,
          wireframe: true,
          transparent: true,
          opacity: .42
        })
      );

      object.position.set(
        (Math.random() - .5) * 8,
        (Math.random() - .5) * 6,
        -2 - Math.random() * 3
      );

      object.userData.baseY = object.position.y;
      object.userData.speed = .5 + Math.random();

      floating.push(object);
      rightSide.add(object);
    }


    // PARTICLE FIELD
    const particleCount = innerWidth < 700 ? 180 : 400;
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] =
        (Math.random() - .5) * 17;

      particlePositions[i * 3 + 1] =
        (Math.random() - .5) * 11;

      particlePositions[i * 3 + 2] =
        -Math.random() * 8;
    }

    const particleGeometry = new THREE.BufferGeometry();

    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );

    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0xc18b6d,
        size: .025,
        transparent: true,
        opacity: .7
      })
    );

    scene.add(particles);


    // CIRCUIT BOARD LINES
    const circuitGroup = new THREE.Group();
    circuitGroup.position.set(1.5, 0, -4);
    rightSide.add(circuitGroup);

    const circuitMaterial = new THREE.LineBasicMaterial({
      color: 0x4286a5,
      transparent: true,
      opacity: .2
    });

    for (let i = 0; i < 8; i++) {
      const x = (Math.random() - .5) * 5;
      const y = (Math.random() - .5) * 4;

      const points = [
        new THREE.Vector3(x, y, 0),
        new THREE.Vector3(x + .5, y, 0),
        new THREE.Vector3(x + .5, y + .45, 0),
        new THREE.Vector3(x + 1.1, y + .45, 0)
      ];

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      circuitGroup.add(new THREE.Line(geometry, circuitMaterial));
    }


    // LIGHTS
    scene.add(new THREE.AmbientLight(0xffffff, 1.5));

    const light = new THREE.PointLight(0xf08b61, 25);
    light.position.set(2, 3, 4);
    scene.add(light);


    // THEME
    window.updateThreeTheme = theme => {
      const dark = theme === "dark";

      particleMaterialColor(dark ? 0xe6b596 : 0xc18b6d);

      chipCore.material.emissiveIntensity = dark ? 1.3 : .65;

      networkMaterial.color.set(
        dark ? 0x6caec9 : 0x4286a5
      );
    };

    function particleMaterialColor(color) {
      particles.material.color.setHex(color);
    }

    window.updateThreeTheme(
      document.documentElement.dataset.theme || "light"
    );


    // POINTER PARALLAX
    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;

    addEventListener("pointermove", event => {
      mouseX = event.clientX / innerWidth - .5;
      mouseY = event.clientY / innerHeight - .5;
    }, { passive: true });


    // RESPONSIVE
    function resize() {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    }

    addEventListener("resize", resize);


    // ANIMATION
    const clock = new THREE.Clock();
    let animationId;

    function animate() {
      animationId = requestAnimationFrame(animate);

      if (document.hidden) return;

      const t = clock.getElapsedTime();

      if (!reduced) {
        chip.rotation.x = Math.sin(t * .3) * .12;
        chip.rotation.y = t * .2;

        nodeGroup.rotation.z = t * .12;

        bracket.rotation.z = Math.sin(t * .4) * .15;
        bracketGroup.rotation.y = Math.sin(t * .3) * .25;

        floating.forEach((object, i) => {
          object.rotation.x += .002 * object.userData.speed;
          object.rotation.y += .003 * object.userData.speed;
          object.position.y =
            object.userData.baseY +
            Math.sin(t * object.userData.speed + i) * .15;
        });

        particles.rotation.y = t * .009;
        particles.rotation.x = t * .004;
      }

      currentX += (mouseX - currentX) * .025;
      currentY += (mouseY - currentY) * .025;

      // Keep decorative objects to the right
      rightSide.rotation.y = currentX * .16;
      rightSide.rotation.x = -currentY * .1;

      camera.position.x +=
        (currentX * .25 - camera.position.x) * .025;

      camera.position.y +=
        (-currentY * .15 - camera.position.y) * .025;

      renderer.render(scene, camera);
    }

    animate();

    addEventListener("pagehide", () => {
      cancelAnimationFrame(animationId);
      renderer.dispose();
      scene.traverse(object => {
        object.geometry?.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
    }, { once: true });
  }


  // =====================================
  // YEAR
  // =====================================

  $("#year").textContent = new Date().getFullYear();





});