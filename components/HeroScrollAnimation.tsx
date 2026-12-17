// Smooth, damped differential depth-parallax exit across the full hero height.
const heroScrollScript = `{
  const hero = document.querySelector("[data-hero-scroll]");
  if (hero) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, start = 0, range = 1, current = 0, target = 0;
    const applyVars = (p) => {
      const eased = 1 - Math.pow(1 - p, 2.2);
      hero.style.setProperty("--hero-copy-y", (-eased * 26).toFixed(2) + "px");
      hero.style.setProperty("--hero-copy-opacity", (1 - eased * 0.72).toFixed(3));
      hero.style.setProperty("--hero-art-x", "0px");
      hero.style.setProperty("--hero-art-y", (-eased * 44).toFixed(2) + "px");
      hero.style.setProperty("--hero-art-scale", (1 - eased * 0.035).toFixed(4));
      hero.style.setProperty("--hero-art-opacity", (1 - eased * 0.78).toFixed(3));
    };
    const tick = () => {
      frame = 0;
      if (reduceMotion.matches) { current = 0; target = 0; applyVars(0); return; }
      const diff = target - current;
      if (Math.abs(diff) < 0.001) { current = target; applyVars(current); return; }
      current += diff * 0.16;
      applyVars(current);
      frame = requestAnimationFrame(tick);
    };
    const syncTarget = () => {
      target = reduceMotion.matches ? 0 : Math.min(Math.max((window.scrollY - start) / range, 0), 1);
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const measure = () => {
      start = Math.max(hero.offsetTop - 80, 0);
      range = Math.max(260, hero.offsetHeight * 0.85);
      syncTarget();
    };
    measure();
    window.addEventListener("scroll", syncTarget, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    reduceMotion.addEventListener("change", syncTarget);
  }
}`;

export function HeroScrollAnimation() {
  return <script dangerouslySetInnerHTML={{ __html: heroScrollScript }} />;
}
