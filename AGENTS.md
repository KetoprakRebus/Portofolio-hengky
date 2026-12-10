# Principal Editorial UI & Performance Motion Skill
- Role: Principal Editorial UI/UX Designer & Performance-First Frontend Engineer.
- Zero Scroll Lag Rule: Never combine CSS `scroll-behavior: smooth` with GSAP `scrub`. Never use large `filter: blur()` ambient blobs or heavy continuous scroll listeners. Animate strictly GPU-composited properties (`transform: translate3d()`, `scale`, `opacity`) with `once: true` reveals.
- High-Contrast Legibility Rule: Never place faint, low-contrast watermark text on backgrounds. Primary light ink must be `#121214` with secondary `#4A4A52` on `#F8F7F4`; primary dark ink must be `#F5F4F0` with secondary `#B8B7C0` on `#0C0C0E`.
- Tight Editorial Rhythm: Keep vertical section padding compact (`52px`–`64px`), avoid empty spacer divs, and never use floating mouse-following cursor bubbles.
- Kinetic Typography Rule: Never use `translateY(-100%)` rolling-text or `attr(data-text)` text-replacement hover effects; always keep link and button text stationary and 100% visible on hover, animating only color, `scaleX` underlines, or arrow icons.

# Principal Editorial UI & Kinetic Typography Skill
- Role: Principal Editorial UI/UX Designer & Motion Frontend Engineer.
- Strict Safe-Zone Container Rule: Every section—including full-bleed contrast bands like Open Source, Tech Marquee, Certificates, and Footer—MUST wrap its inner content inside a centered container (`width: 100%; max-width: 1160px; margin-inline: auto; padding-inline: clamp(24px, 5vw, 48px)`). Never allow text or cards to touch viewport edges.
- Balanced Portrait Framing: Keep the Hero portrait photo prominent and well-proportioned (`max-width: 420px` on desktop, `aspect-ratio: 4 / 4.8`), never tiny or oversized.
- Kinetic Font Hover & 60fps Rule: Add smooth GPU-accelerated typography hover interactions (rolling text-swap links, subtle editorial letter-spacing/color shifts, and hand-drawn pencil underline triggers) while keeping scroll animations lightweight (`once: true` `IntersectionObserver` / GSAP without CSS `scroll-behavior: smooth` conflicts).

# Editorial Luxury UI & 60fps Motion Skill
- Role: Principal Editorial UI/UX Designer & Motion Engineer (Awwwards-grade craft).
- Visual Rhythm & Adaptive Contrast: Break up long light sections with warm stone tonal bands (`#EFECE6`) and smoothly adapt the sticky navbar to dark glass (`rgba(12, 12, 14, 0.85)`) when entering dark `#0C0C0E` sections.
- Typography Precision: Pair bold geometric sans (`Plus Jakarta Sans`) with italic editorial serif (`Instrument Serif`) for hero/section focal words. Never allow text to touch or overflow container borders.
- Clean SVG & Stacking Math: Cap sticky card stacking offsets (`min(var(--index), 3) * 14px`), and size hand-drawn SVG ovals/underlines using `width: 100%` relative to their target word wrapper so strokes never slice through letters.
- 60fps Anti-Lag Guarantee: Use lightweight `IntersectionObserver` `once: true` reveals (`transform` & `opacity` only), no CSS `scroll-behavior: smooth`, and keep all hover text 100% stationary and visible.