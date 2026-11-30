(function () {
  "use strict";

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var ua = navigator.userAgent;
  var isIOS = /iPad|iPhone|iPod/.test(ua);
  var isIOSWebKit = isIOS && !/CriOS|FxiOS|OPiOS|EdgiOS/.test(ua);
  var animate = Boolean(gsap && ScrollTrigger && !reduceMotion && !isIOSWebKit);

  if (animate) gsap.registerPlugin(ScrollTrigger);

  /* ---------------- Navigation ---------------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Open navigation" : "Close navigation");
      nav.classList.toggle("is-open", !open);
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation");
        nav.classList.remove("is-open");
      }
    });
  }

  /* ---------------- Contact form ---------------- */
  var form = document.getElementById("project-form");
  var note = document.getElementById("form-note");
  if (form && note) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(form);
      var name = String(data.get("name") || "").trim();
      var email = String(data.get("email") || "").trim();
      var message = String(data.get("message") || "").trim();

      if (!name || !email || !message) {
        note.textContent = "Please complete all fields before sending.";
        note.className = "form-note error";
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        note.textContent = "Please enter a valid email address.";
        note.className = "form-note error";
        return;
      }

      var subject = encodeURIComponent("Project enquiry from " + name);
      var body = encodeURIComponent(
        "Name: " + name + "\nEmail: " + email + "\n\nProject brief:\n" + message
      );
      window.location.href =
        "mailto:hello@nabheyatechnologies.com?subject=" + subject + "&body=" + body;
      note.textContent = "Your email app should open with the brief ready to send.";
      note.className = "form-note success";
    });
  }

  /* ---------------- Fallback (no GSAP / reduced motion) ---------------- */
  if (!animate) {
    var mobileAnimated = "IntersectionObserver" in window && !reduceMotion;
    var fallbackItems = document.querySelectorAll(".reveal");
    if (mobileAnimated) {
      document.documentElement.classList.add("js-mobile-anim");
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      fallbackItems.forEach(function (item) { io.observe(item); });
    } else {
      fallbackItems.forEach(function (item) { item.classList.add("is-visible"); });
    }

    var firstFrame = document.querySelector('.showcase-frame[data-frame="0"]');
    var firstStep = document.querySelector('.showcase-step[data-step="0"]');
    if (firstFrame) firstFrame.classList.add("is-active");
    if (firstStep) firstStep.classList.add("is-active");

    if (mobileAnimated) {
      var steps = document.querySelectorAll(".showcase-step");
      var frames = document.querySelectorAll(".showcase-frame");
      if (steps.length && frames.length) {
        var stepObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (!entry.isIntersecting) return;
              var index = parseInt(entry.target.getAttribute("data-step"), 10) || 0;
              frames.forEach(function (frame, i) { frame.classList.toggle("is-active", i === index); });
              steps.forEach(function (step, i) { step.classList.toggle("is-active", i === index); });
            });
          },
          { threshold: 0.5 }
        );
        steps.forEach(function (step) { stepObserver.observe(step); });
      }

      document.querySelectorAll("[data-count]").forEach(function (el) {
        var target = parseFloat(el.getAttribute("data-count"));
        var suffix = el.getAttribute("data-suffix") || "";
        if (isNaN(target)) return;
        var started = false;
        var countObserver = new IntersectionObserver(
          function (entries) {
            if (!entries[0].isIntersecting || started) return;
            started = true;
            var start = performance.now();
            function tick(now) {
              var p = Math.min(1, (now - start) / 1100);
              el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
              if (p < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
            countObserver.disconnect();
          },
          { threshold: 0.5 }
        );
        countObserver.observe(el);
      });
    }

    setupFilters(null);
    setupMagnetic(null);
    return;
  }

  /* ---------------- Scroll progress + header state ---------------- */
  var progress = document.getElementById("scroll-progress");
  gsap.to(progress, {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.2 }
  });

  var header = document.querySelector(".site-header");
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: function (self) {
      if (header) header.classList.toggle("is-scrolled", self.scroll() > 24);
    }
  });

  /* ---------------- Hero intro ---------------- */
  var intro = gsap.timeline({ defaults: { ease: "power3.out" } });
  intro
    .from(".eyebrow.hero-anim", { y: 16, opacity: 0, duration: 0.6 })
    .from(".title-line > span", { yPercent: 112, duration: 1, stagger: 0.12, ease: "power4.out" }, "-=0.3")
    .from(".hero-lead.hero-anim", { y: 22, opacity: 0, duration: 0.7 }, "-=0.65")
    .from(".hero-actions.hero-anim", { y: 18, opacity: 0, duration: 0.6 }, "-=0.45")
    .from(".hero-stats.hero-anim > div", { y: 18, opacity: 0, duration: 0.55, stagger: 0.08 }, "-=0.35")
    .from(".visual-card-main", { opacity: 0, scale: 0.92, rotate: 5, duration: 1 }, "-=1.1")
    .from(".visual-card-float", { opacity: 0, x: 28, duration: 0.7 }, "-=0.55")
    .from(".orbit", { opacity: 0, scale: 0.8, duration: 0.9, stagger: 0.12 }, "-=0.8");

  /* ---------------- Parallax (Apple-style rAF/scroll scrub) ---------------- */
  gsap.utils.toArray("[data-parallax]").forEach(function (el) {
    var factor = parseFloat(el.getAttribute("data-parallax")) || 0.1;
    var section = el.closest("section") || el;
    gsap.to(el, {
      y: function () { return window.innerHeight * factor; },
      ease: "none",
      scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true }
    });
  });

  /* ---------------- Generic reveals + lazy reveals ---------------- */
  gsap.utils.toArray(".reveal:not(.service-card)").forEach(function (el) {
    gsap.fromTo(
      el,
      { opacity: 0, y: 34 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      }
    );
  });

  /* Safety net: if ScrollTrigger misses an element, still show it on mobile */
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          if (parseFloat(getComputedStyle(el).opacity) < 0.1) {
            gsap.to(el, { opacity: 1, y: 0, duration: 0.45, overwrite: "auto" });
          }
          if (el.hasAttribute("data-anim-lazy-image")) {
            gsap.set(el, { clipPath: "inset(0% 0% 0% 0%)", scale: 1 });
          }
          revealObserver.unobserve(el);
        });
      },
      { threshold: 0.05 }
    );
    gsap.utils.toArray(".reveal, [data-anim-lazy-image]").forEach(function (el) { revealObserver.observe(el); });
  }

  /* Safety net: hero/CTA copy must never stay invisible on a slow mobile tab */
  window.setTimeout(function () {
    document.querySelectorAll(".hero-anim, .cta-anim, .title-line > span").forEach(function (el) {
      if (parseFloat(getComputedStyle(el).opacity) < 0.1) {
        gsap.set(el, { opacity: 1, clearProps: "transform" });
      }
    });
  }, 3000);

  gsap.utils.toArray("[data-anim-lazy-image]").forEach(function (el) {
    gsap.fromTo(
      el,
      { clipPath: "inset(100% 0% 0% 0%)", scale: 1.08 },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        scale: 1,
        duration: 1.05,
        ease: "power4.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true }
      }
    );
  });

  /* ---------------- Count-up statistics ---------------- */
  gsap.utils.toArray("[data-count]").forEach(function (el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    if (isNaN(target)) return;
    var counter = { value: 0 };
    gsap.to(counter, {
      value: target,
      duration: 1.6,
      ease: "power2.out",
      onUpdate: function () { el.textContent = Math.round(counter.value) + suffix; },
      scrollTrigger: { trigger: el, start: "top 90%", once: true }
    });
  });

  /* ---------------- Pinned horizontal services ---------------- */
  if (window.matchMedia("(min-width: 981px)").matches) {
    var track = document.getElementById("services-track");
    var pin = document.querySelector(".services-pin");
    if (track && pin) {
      var distance = function () { return Math.max(0, track.scrollWidth - window.innerWidth + 48); };
      gsap.to(track, {
        x: function () { return -distance(); },
        ease: "none",
        scrollTrigger: {
          trigger: pin,
          start: "top 88px",
          end: function () { return "+=" + distance(); },
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });
    }
  }

  /* ---------------- Sticky showcase ---------------- */
  var frames = gsap.utils.toArray(".showcase-frame");
  var steps = gsap.utils.toArray(".showcase-step");
  function activateFrame(index) {
    frames.forEach(function (frame, i) {
      var active = i === index;
      gsap.to(frame, {
        opacity: active ? 1 : 0,
        y: active ? 0 : 22,
        scale: active ? 1 : 0.97,
        duration: 0.55,
        ease: "power2.out",
        overwrite: "auto"
      });
      if (active) {
        gsap.fromTo(
          frame.querySelectorAll(".frame-bars i"),
          { scaleX: 0 },
          { scaleX: 1, duration: 0.65, stagger: 0.1, ease: "power2.out" }
        );
      }
    });
    steps.forEach(function (step, i) { step.classList.toggle("is-active", i === index); });
  }
  if (frames.length && steps.length) {
    activateFrame(0);
    steps.forEach(function (step, index) {
      ScrollTrigger.create({
        trigger: step,
        start: "top 62%",
        end: "bottom 38%",
        onEnter: function () { activateFrame(index); },
        onEnterBack: function () { activateFrame(index); }
      });
    });
  }

  /* ---------------- CTA reveal ---------------- */
  gsap.from(".cta-anim", {
    y: 30,
    opacity: 0,
    duration: 0.85,
    stagger: 0.09,
    ease: "power3.out",
    scrollTrigger: { trigger: ".cta", start: "top 72%", once: true }
  });

  setupFilters(gsap);
  setupMagnetic(gsap);

  /* ---------------- Portfolio filters ---------------- */
  function setupFilters(gsapLib) {
    var buttons = document.querySelectorAll(".filter-btn");
    var grid = document.getElementById("portfolio-grid");
    if (!buttons.length || !grid) return;
    var items = Array.prototype.slice.call(grid.querySelectorAll(".project"));

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        buttons.forEach(function (b) { b.classList.toggle("is-active", b === button); });
        var filter = button.getAttribute("data-filter");
        var matches = function (item) {
          var cats = (item.getAttribute("data-category") || "").split(/\s+/);
          return filter === "all" || cats.indexOf(filter) !== -1;
        };

        if (!gsapLib) {
          items.forEach(function (item) { item.style.display = matches(item) ? "" : "none"; });
          return;
        }

        gsapLib.to(items, {
          opacity: 0,
          y: 14,
          duration: 0.24,
          stagger: 0.025,
          overwrite: "auto",
          onComplete: function () {
            items.forEach(function (item) { item.style.display = matches(item) ? "" : "none"; });
            var visible = items.filter(matches);
            gsapLib.fromTo(
              visible,
              { opacity: 0, y: 14 },
              {
                opacity: 1,
                y: 0,
                duration: 0.42,
                stagger: 0.05,
                ease: "power2.out",
                onComplete: function () { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); }
              }
            );
          }
        });
      });
    });
  }

  /* ---------------- Magnetic / glow buttons ---------------- */
  function setupMagnetic(gsapLib) {
    document.querySelectorAll(".magnetic").forEach(function (el) {
      var xTo = gsapLib && gsapLib.quickTo ? gsapLib.quickTo(el, "x", { duration: 0.35, ease: "power2.out" }) : null;
      var yTo = gsapLib && gsapLib.quickTo ? gsapLib.quickTo(el, "y", { duration: 0.35, ease: "power2.out" }) : null;
      el.addEventListener("pointermove", function (event) {
        var rect = el.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width;
        var py = (event.clientY - rect.top) / rect.height;
        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        if (xTo) {
          xTo((px - 0.5) * 10);
          yTo((py - 0.5) * 8);
        }
      });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--mx", "50%");
        el.style.setProperty("--my", "50%");
        if (xTo) { xTo(0); yTo(0); }
      });
    });
  }
})();
