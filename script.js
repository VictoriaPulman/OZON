(() => {
  "use strict";

  const farLayer = document.getElementById("spheres-far");
  const midLayer = document.getElementById("spheres-mid");
  const nearLayer = document.getElementById("spheres-near");
  const frontLayer = document.getElementById("front-orbs");
  const dashboardShell = document.querySelector(".dashboard-shell");

  if (!farLayer || !midLayer || !nearLayer || !frontLayer || !dashboardShell) {
    return;
  }

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sceneSeed = (Math.random() * 2147483647) | 0;

  const createRng = (seed) => {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const variants = ["sphere--blue", "sphere--pink", "sphere--split"];

  const createSphere = (options) => {
    const wrap = document.createElement("div");
    wrap.className = `sphere-wrap${options.extraClass ? ` ${options.extraClass}` : ""}`;
    wrap.style.setProperty("--size", `${options.size.toFixed(1)}px`);
    wrap.style.setProperty("--duration", `${options.duration.toFixed(1)}s`);
    wrap.style.setProperty("--delay", `${options.delay.toFixed(1)}s`);
    wrap.style.setProperty("--drift-x", `${options.driftX.toFixed(1)}px`);
    wrap.style.setProperty("--drift-y", `${options.driftY.toFixed(1)}px`);

    if (options.usePositionVars) {
      wrap.style.setProperty("--left", `calc(${options.left.toFixed(2)}% - ${(options.size / 2).toFixed(1)}px)`);
      wrap.style.setProperty("--top", `calc(${options.top.toFixed(2)}% - ${(options.size / 2).toFixed(1)}px)`);
    }

    const sphere = document.createElement("div");
    sphere.className = `sphere ${options.variant}`;
    wrap.appendChild(sphere);
    return wrap;
  };

  const buildBackground = () => {
    farLayer.replaceChildren();
    midLayer.replaceChildren();
    nearLayer.replaceChildren();

    const rand = createRng(sceneSeed + window.innerWidth * 13 + window.innerHeight * 7);
    const scale = clamp(window.innerWidth / 1440, 0.62, 1.25);
    const compact = window.innerWidth < 700;

    const layerDefs = [
      {
        element: farLayer,
        count: compact ? 13 : 18,
        min: 140,
        max: 440,
        sizeScale: 1,
        depth: 10
      },
      {
        element: midLayer,
        count: compact ? 11 : 16,
        min: 105,
        max: 350,
        sizeScale: 0.92,
        depth: 19
      },
      {
        element: nearLayer,
        count: compact ? 9 : 13,
        min: 80,
        max: 270,
        sizeScale: 0.85,
        depth: 32
      }
    ];

    layerDefs.forEach((definition, layerIndex) => {
      const fragment = document.createDocumentFragment();

      for (let i = 0; i < definition.count; i += 1) {
        const size = (definition.min + Math.pow(rand(), 1.45) * (definition.max - definition.min)) * scale * definition.sizeScale;
        const boostedSize = i % 7 === 0 ? Math.min(size * 1.38, 640) : size;

        let left = ((i * 0.61803398875 + layerIndex * 0.19 + rand() * 0.06) % 1) * 112 - 6;
        if (i % 4 === 0) {
          left = rand() > 0.5 ? -9 + rand() * 15 : 94 + rand() * 15;
        }
        left += (rand() - 0.5) * 3;

        const top =
          ((((i + 0.5) / definition.count + layerIndex * 0.07) % 1) * 100) +
          (rand() - 0.5) * 8;

        const variant = variants[(i + layerIndex * 2) % variants.length];
        const duration = 14 + rand() * 14;
        const delay = -rand() * duration;
        const driftX = (rand() - 0.5) * 18;
        const driftY = -6 - rand() * 12;

        fragment.appendChild(
          createSphere({
            size: boostedSize,
            left,
            top,
            variant,
            duration,
            delay,
            driftX,
            driftY,
            usePositionVars: true
          })
        );
      }

      definition.element.appendChild(fragment);
      definition.element.dataset.depth = String(definition.depth);
    });

    /* A few oversized anchor spheres keep the side edges and the lower page full. */
    const anchors = [
      { left: -4, top: 17, size: 440, variant: "sphere--pink", driftX: 11, driftY: -13 },
      { left: 105, top: 37, size: 500, variant: "sphere--blue", driftX: -12, driftY: -10 },
      { left: -3, top: 69, size: 470, variant: "sphere--split", driftX: 10, driftY: -15 },
      { left: 104, top: 89, size: 390, variant: "sphere--pink", driftX: -9, driftY: -12 },
      { left: 50, top: 2, size: 330, variant: "sphere--blue", driftX: 8, driftY: -9 }
    ];

    const anchorFragment = document.createDocumentFragment();
    anchors.forEach((anchor, index) => {
      anchorFragment.appendChild(
        createSphere({
          size: anchor.size * scale,
          left: anchor.left,
          top: anchor.top,
          variant: anchor.variant,
          duration: 18 + index * 1.7,
          delay: -index * 4.2,
          driftX: anchor.driftX,
          driftY: anchor.driftY,
          usePositionVars: true
        })
      );
    });
    nearLayer.appendChild(anchorFragment);
  };

  const buildFrontOrbs = () => {
    frontLayer.replaceChildren();

    const shellWidth = dashboardShell.clientWidth;
    if (!shellWidth) {
      return;
    }

    const base = clamp(shellWidth * 0.17, 106, 252);
    const definitions = [
      {
        extraClass: "front-orb front-orb--top",
        size: base * 1.02,
        variant: "sphere--pink",
        driftX: 4,
        driftY: -5
      },
      {
        extraClass: "front-orb front-orb--left",
        size: base * 0.9,
        variant: "sphere--blue",
        driftX: -4,
        driftY: -4
      },
      {
        extraClass: "front-orb front-orb--right",
        size: base * 0.82,
        variant: "sphere--split",
        driftX: 4,
        driftY: -4
      },
      {
        extraClass: "front-orb front-orb--top-right",
        size: base * 0.56,
        variant: "sphere--blue",
        driftX: 3,
        driftY: -3
      }
    ];

    const fragment = document.createDocumentFragment();
    definitions.forEach((definition, index) => {
      fragment.appendChild(
        createSphere({
          size: definition.size,
          variant: definition.variant,
          extraClass: definition.extraClass,
          duration: 14 + index * 2.2,
          delay: -index * 3.4,
          driftX: definition.driftX,
          driftY: definition.driftY,
          usePositionVars: false
        })
      );
    });
    frontLayer.appendChild(fragment);
  };

  /* ------------------------------------------------------------------------
     Soft pointer parallax
     ------------------------------------------------------------------------ */

  const motionLayers = [
    { element: farLayer, depth: 10 },
    { element: midLayer, depth: 19 },
    { element: nearLayer, depth: 32 },
    { element: frontLayer, depth: 4 }
  ];

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = 0;

  const applyParallax = (force) => {
    if (reduceMotion.matches) {
      motionLayers.forEach((layer) => {
        layer.element.style.transform = "none";
      });
      return;
    }

    const x = force ? targetX : currentX;
    const y = force ? targetY : currentY;

    motionLayers.forEach((layer) => {
      layer.element.style.transform = `translate3d(${(x * layer.depth).toFixed(2)}px, ${(y * layer.depth).toFixed(2)}px, 0)`;
    });
  };

  const animateParallax = () => {
    if (reduceMotion.matches) {
      rafId = 0;
      applyParallax(true);
      return;
    }

    currentX += (targetX - currentX) * 0.075;
    currentY += (targetY - currentY) * 0.075;
    applyParallax(false);

    if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
      rafId = window.requestAnimationFrame(animateParallax);
    } else {
      currentX = targetX;
      currentY = targetY;
      applyParallax(true);
      rafId = 0;
    }
  };

  const kickParallax = () => {
    if (!rafId && !reduceMotion.matches) {
      rafId = window.requestAnimationFrame(animateParallax);
    }
  };

  const onPointerMove = (event) => {
    targetX = clamp((event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2, -1, 1);
    targetY = clamp((event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2, -1, 1);
    kickParallax();
  };

  const resetParallax = () => {
    targetX = 0;
    targetY = 0;
    kickParallax();
  };

  const syncMotionPreference = () => {
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerleave", resetParallax);

    if (reduceMotion.matches) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      targetX = 0;
      targetY = 0;
      currentX = 0;
      currentY = 0;
      applyParallax(true);
      return;
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", resetParallax, { passive: true });
    applyParallax(true);
  };

  /* ------------------------------------------------------------------------
     Layout and startup
     ------------------------------------------------------------------------ */

  let resizeTimer = 0;

  const rebuild = () => {
    buildBackground();
    buildFrontOrbs();
    applyParallax(true);
  };

  const scheduleRebuild = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(rebuild, 160);
  };

  window.addEventListener("resize", scheduleRebuild, { passive: true });

  if ("ResizeObserver" in window) {
    let lastWidth = dashboardShell.clientWidth;
    const observer = new ResizeObserver(() => {
      const width = dashboardShell.clientWidth;
      if (width !== lastWidth) {
        lastWidth = width;
        scheduleRebuild();
      }
    });
    observer.observe(dashboardShell);
  }

  reduceMotion.addEventListener("change", () => {
    syncMotionPreference();
    applyParallax(true);
  });

  syncMotionPreference();
  rebuild();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(buildFrontOrbs);
  }
})();
