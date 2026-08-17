(function () {
  const gsap = window.gsap;

  if (!gsap) {
    document.documentElement.classList.add("gsap-unavailable");
    return;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  gsap.defaults({
    duration: 0.28,
    ease: "expo.out",
    overwrite: "auto"
  });

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const clamp = gsap.utils.clamp;
  const mapRange = gsap.utils.mapRange;

  const hoverTween = (targets, enterVars, leaveVars) => {
    $$(targets).forEach((el) => {
      el.addEventListener("mouseenter", () => gsap.to(el, enterVars));
      el.addEventListener("mouseleave", () => gsap.to(el, leaveVars));
      el.addEventListener("focus", () => gsap.to(el, enterVars));
      el.addEventListener("blur", () => gsap.to(el, leaveVars));
    });
  };

  const runIntro = () => {
    gsap.set(".deck-card", { "--card-sheen": 0.32, "--edge-bright": 0.62 });

    const intro = gsap.timeline({
      defaults: {
        duration: 0.54,
        ease: "expo.out"
      }
    });

    intro
      .from(".sidebar", { x: -10, autoAlpha: 0 }, 0)
      .from(".topbar", { y: -8, autoAlpha: 0 }, 0.04)
      .from(".kpi-card", {
        y: 10,
        autoAlpha: 0,
        stagger: { each: 0.045, from: "start" }
      }, 0.1)
      .from(".task-heading", { y: 6, autoAlpha: 0 }, 0.18)
      .from([".task-list", ".hero-board", ".detail-panel"], {
        y: 10,
        autoAlpha: 0,
        stagger: 0.075
      }, 0.24)
      .fromTo(".hero-board", {
        "--hero-shine-x": "24%",
        "--hero-shine-y": "18%",
        "--hero-beam": 0.16
      }, {
        "--hero-shine-x": "48%",
        "--hero-shine-y": "38%",
        "--hero-beam": 0.22,
        duration: 0.82
      }, 0.32)
      .fromTo(".deck-card", {
        "--card-lift": "20px",
        "--card-boost": 0.992,
        autoAlpha: 0
      }, {
        "--card-lift": "0px",
        "--card-boost": 1,
        "--card-sheen": 0.68,
        "--edge-bright": 0.82,
        autoAlpha: 1,
        duration: 0.74,
        stagger: { each: 0.038, from: "center" }
      }, 0.4)
      .from(".timeline", { y: 10, autoAlpha: 0 }, 0.56)
      .fromTo(".bar", {
        scaleX: 0
      }, {
        scaleX: 1,
        duration: 0.58,
        stagger: 0.065,
        transformOrigin: "left center"
      }, 0.72)
      .from(".today-line", {
        scaleY: 0,
        transformOrigin: "top center",
        duration: 0.48
      }, 0.78)
      .from(".floating-actions button", {
        y: 6,
        autoAlpha: 0,
        duration: 0.26,
        stagger: 0.045
      }, 0.86)
      .set(".sidebar, .topbar, .kpi-card, .task-heading, .task-list, .hero-board, .detail-panel, .timeline, .bar", {
        clearProps: "filter"
      });
  };

  const wireGlassLight = () => {
    $$(".glass").forEach((panel) => {
      let rect = panel.getBoundingClientRect();
      const xTo = gsap.quickTo(panel, "--shine-x", { duration: 0.32, ease: "power3.out" });
      const yTo = gsap.quickTo(panel, "--shine-y", { duration: 0.32, ease: "power3.out" });
      const opacityTo = gsap.quickTo(panel, "--shine-opacity", { duration: 0.24, ease: "power3.out" });

      panel.addEventListener("pointerenter", () => {
        rect = panel.getBoundingClientRect();
      });

      panel.addEventListener("pointermove", (event) => {
        const x = clamp(8, 92, ((event.clientX - rect.left) / rect.width) * 100);
        const y = clamp(6, 82, ((event.clientY - rect.top) / rect.height) * 100);

        xTo(`${x}%`);
        yTo(`${y}%`);
        opacityTo(0.28);
      });

      panel.addEventListener("pointerleave", () => {
        xTo("18%");
        yTo("10%");
        opacityTo(0.18);
      });
    });
  };

  const wireHoverStates = () => {
    hoverTween(".kpi-card", {
      y: -3,
      filter: "brightness(1.025)",
      boxShadow: "0 24px 54px rgba(58, 82, 108, 0.14), 0 0 0 1px rgba(255, 255, 255, 0.46), inset 0 1px 0 rgba(255, 255, 255, 0.94)",
      duration: 0.22
    }, {
      y: 0,
      filter: "brightness(1)",
      boxShadow: "",
      duration: 0.24,
      clearProps: "boxShadow"
    });

    hoverTween(".nav-item, .task-row", {
      x: 3,
      filter: "brightness(1.018)",
      duration: 0.18
    }, {
      x: 0,
      filter: "brightness(1)",
      duration: 0.2
    });

    hoverTween(".chip, .board-tools button, .timeline-actions button, .icon-button, .round-button, .primary-button, .ai-card button, .floating-actions button", {
      y: -1,
      scale: 1.018,
      filter: "brightness(1.025)",
      duration: 0.16
    }, {
      y: 0,
      scale: 1,
      filter: "brightness(1)",
      duration: 0.18
    });

    hoverTween(".bar", {
      scaleY: 1.28,
      filter: "brightness(1.065)",
      duration: 0.16,
      transformOrigin: "left center"
    }, {
      scaleY: 1,
      filter: "brightness(1)",
      duration: 0.18,
      transformOrigin: "left center"
    });

    $$(".deck-card").forEach((card) => {
      card.addEventListener("mouseenter", () => {
        gsap.to(card, {
          "--card-lift": "-8px",
          "--card-boost": card.classList.contains("active") ? 1.024 : 1.018,
          "--card-sheen": 1,
          "--edge-bright": 1,
          filter: "brightness(1.032)",
          duration: 0.24
        });
      });

      card.addEventListener("mouseleave", () => {
        gsap.to(card, {
          "--card-lift": "0px",
          "--card-boost": 1,
          "--card-sheen": card.classList.contains("active") ? 0.82 : 0.68,
          "--edge-bright": 0.82,
          filter: "brightness(1)",
          duration: 0.28
        });
      });

      card.addEventListener("click", () => {
        const cards = $$(".deck-card");
        const index = cards.indexOf(card);

        gsap.to(cards, {
          "--card-lift": (i) => `${-Math.max(0, 8 - Math.abs(i - index) * 1.7)}px`,
          "--card-sheen": (i) => Math.max(0.72, 1 - Math.abs(i - index) * 0.045),
          duration: 0.2,
          repeat: 1,
          yoyo: true,
          stagger: { each: 0.018, from: index }
        });

        gsap.fromTo(".detail-panel", {
          "--shine-x": "35%",
          "--shine-y": "18%",
          "--shine-opacity": 0.38,
          filter: "brightness(1.05)"
        }, {
          "--shine-opacity": 0.18,
          filter: "brightness(1)",
          duration: 0.5
        });
      });
    });
  };

  const wireHeroParallax = () => {
    const hero = $(".hero-board");
    const deck = $(".deck");
    const softMap = $(".soft-map");

    if (!hero || !deck || !softMap) return;

    let bounds = hero.getBoundingClientRect();

    const deckX = gsap.quickTo(deck, "x", { duration: 0.48, ease: "power3.out" });
    const deckY = gsap.quickTo(deck, "y", { duration: 0.48, ease: "power3.out" });
    const deckRotationX = gsap.quickTo(deck, "rotationX", { duration: 0.5, ease: "power3.out" });
    const deckRotationY = gsap.quickTo(deck, "rotationY", { duration: 0.5, ease: "power3.out" });
    const mapX = gsap.quickTo(softMap, "x", { duration: 0.62, ease: "power3.out" });
    const mapY = gsap.quickTo(softMap, "y", { duration: 0.62, ease: "power3.out" });
    const shineX = gsap.quickTo(hero, "--hero-shine-x", { duration: 0.34, ease: "power3.out" });
    const shineY = gsap.quickTo(hero, "--hero-shine-y", { duration: 0.34, ease: "power3.out" });
    const beam = gsap.quickTo(hero, "--hero-beam", { duration: 0.3, ease: "power3.out" });

    const refreshBounds = () => {
      bounds = hero.getBoundingClientRect();
    };

    hero.addEventListener("mouseenter", refreshBounds);
    window.addEventListener("resize", refreshBounds);

    hero.addEventListener("mousemove", (event) => {
      const px = (event.clientX - bounds.left) / bounds.width;
      const py = (event.clientY - bounds.top) / bounds.height;
      const nx = px - 0.5;
      const ny = py - 0.5;

      deckX(nx * 10);
      deckY(ny * 6);
      deckRotationX(ny * -1.8);
      deckRotationY(nx * 2.8);
      mapX(nx * -9);
      mapY(ny * -5);
      shineX(`${mapRange(0, 1, 26, 70)(px)}%`);
      shineY(`${mapRange(0, 1, 18, 64)(py)}%`);
      beam(0.28);
    });

    hero.addEventListener("mouseleave", () => {
      deckX(0);
      deckY(0);
      deckRotationX(0);
      deckRotationY(0);
      mapX(0);
      mapY(0);
      shineX("48%");
      shineY("38%");
      beam(0.22);
    });
  };

  const wirePressFeedback = () => {
    const pressables = ".chip, .board-tools button, .timeline-actions button, .icon-button, .round-button, .primary-button, .ai-card button, .floating-actions button, .workspace-button";

    $$(pressables).forEach((button) => {
      button.addEventListener("pointerdown", () => {
        gsap.to(button, {
          y: 1,
          scale: 0.992,
          filter: "brightness(0.985)",
          duration: 0.08
        });
      });

      ["pointerup", "pointercancel", "pointerleave"].forEach((eventName) => {
        button.addEventListener(eventName, () => {
          gsap.to(button, {
            y: 0,
            scale: 1,
            filter: "brightness(1)",
            duration: 0.16
          });
        });
      });
    });
  };

  const wireTaskFeedback = () => {
    $$(".task-row").forEach((row) => {
      row.addEventListener("click", () => {
        gsap.fromTo(row, {
          backgroundColor: "rgba(255, 255, 255, 0.82)"
        }, {
          backgroundColor: "rgba(255, 255, 255, 0)",
          duration: 0.42
        });

        gsap.fromTo(".detail-panel", {
          y: -2,
          "--shine-opacity": 0.34
        }, {
          y: 0,
          "--shine-opacity": 0.18,
          duration: 0.32
        });
      });
    });
  };

  const runAmbient = () => {
    gsap.to(".deck-card.active", {
      "--card-sheen": 0.9,
      duration: 1.65,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });

    gsap.to(".today-line", {
      opacity: 0.62,
      duration: 1.4,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });
  };

  if (reduceMotion) {
    gsap.set(".sidebar, .topbar, .kpi-card, .task-heading, .task-list, .hero-board, .detail-panel, .timeline, .deck-card, .bar, .today-line, .floating-actions button", {
      autoAlpha: 1,
      clearProps: "transform,filter"
    });
    return;
  }

  runIntro();
  wireGlassLight();
  wireHoverStates();
  wireHeroParallax();
  wirePressFeedback();
  wireTaskFeedback();
  runAmbient();
})();
