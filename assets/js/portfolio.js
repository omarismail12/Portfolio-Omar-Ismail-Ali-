(function () {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const cluster = document.getElementById("nav-cluster");

  if (toggle && cluster && header) {
    toggle.addEventListener("click", function () {
      const open = toggle.getAttribute("aria-expanded") === "true";
      const next = !open;
      toggle.setAttribute("aria-expanded", String(next));
      header.classList.toggle("is-open", next);
      cluster.classList.toggle("is-open", next);
      document.body.classList.toggle("nav-open", next);
    });

    cluster.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        header.classList.remove("is-open");
        cluster.classList.remove("is-open");
        document.body.classList.remove("nav-open");
      });
    });
  }

  const projectsSection = document.getElementById("projects");
  const projectsGrid =
    document.getElementById("projects-grid") ||
    (projectsSection && projectsSection.querySelector(".projects-grid"));
  const filterToolbar =
    (projectsSection && projectsSection.querySelector(".filter-row--projects")) ||
    (projectsSection && projectsSection.querySelector(".filter-row"));

  function initProjectsToolbar() {
    if (!projectsSection || !projectsGrid || !filterToolbar) return;

    var projectCards = projectsGrid.querySelectorAll(".project-card");
    var filterButtons = filterToolbar.querySelectorAll(".filter-btn[data-filter]");
    if (!projectCards.length || !filterButtons.length) return;

    function applyProjectsFilter(filterKey) {
      var f = (filterKey || "all").trim();
      projectCards.forEach(function (card) {
        var cat = (card.getAttribute("data-category") || "").trim();
        var match = f === "all" || cat === f;
        card.classList.toggle("is-filtered-out", !match);
        card.removeAttribute("hidden");
      });
    }

    function syncFilterButtons(activeBtn) {
      filterButtons.forEach(function (b) {
        var on = b === activeBtn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    filterToolbar.addEventListener("click", function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest(".filter-btn[data-filter]") : null;
      if (!btn || !filterToolbar.contains(btn)) return;
      ev.preventDefault();
      var filter = btn.getAttribute("data-filter") || "all";
      syncFilterButtons(btn);
      applyProjectsFilter(filter);
    });

    var initial =
      filterToolbar.querySelector(".filter-btn.is-active") ||
      filterToolbar.querySelector('.filter-btn[data-filter="all"]') ||
      filterButtons[0];
    syncFilterButtons(initial);
    applyProjectsFilter(initial ? initial.getAttribute("data-filter") : "all");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initProjectsToolbar, { once: true });
  } else {
    initProjectsToolbar();
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealEls = document.querySelectorAll(".reveal");
    var revObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revObs.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealEls.forEach(function (el) {
      revObs.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // Premium card/chart hover glow + depth motion
  if (!reduceMotion) {
    var glowTargets = document.querySelectorAll(
      ".interactive-glow, .skill-card, .project-card, .training-card, .media-card, .contact-channel, .timeline-body"
    );

    glowTargets.forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = ((e.clientX - r.left) / r.width) * 100;
        var y = ((e.clientY - r.top) / r.height) * 100;
        el.style.setProperty("--mx", x + "%");
        el.style.setProperty("--my", y + "%");

        var rotY = ((x - 50) / 50) * 4;
        var rotX = ((50 - y) / 50) * 4;
        el.style.transform = "perspective(900px) rotateX(" + rotX.toFixed(2) + "deg) rotateY(" + rotY.toFixed(2) + "deg) translateY(-4px)";
      });

      el.addEventListener("mouseleave", function () {
        el.style.removeProperty("--mx");
        el.style.removeProperty("--my");
        el.style.transform = "";
      });
    });
  }

  // Media: hover-preview videos (muted) for premium showcase
  if (!reduceMotion) {
    document.querySelectorAll(".media-card--video").forEach(function (card) {
      var v = card.querySelector("video");
      if (!v) return;

      // Keep the card clickable (LinkedIn) while video is just a preview layer
      v.muted = true;
      v.playsInline = true;
      v.loop = true;
      v.preload = "metadata";

      card.addEventListener("pointerenter", function () {
        try {
          v.currentTime = 0;
          var p = v.play();
          if (p && typeof p.catch === "function") p.catch(function () {});
        } catch (e) {}
      });

      card.addEventListener("pointerleave", function () {
        try {
          v.pause();
        } catch (e) {}
      });
    });
  }

  // Media: click-to-play in premium lightbox (no split layout)
  var vLightbox = document.getElementById("video-lightbox");
  var vPlayer = document.getElementById("video-lightbox-player");
  if (vLightbox && vPlayer) {
    function openVideo(src) {
      vPlayer.pause();
      vPlayer.removeAttribute("src");
      vPlayer.innerHTML = "";

      var source = document.createElement("source");
      source.src = src;
      source.type = "video/mp4";
      vPlayer.appendChild(source);

      vLightbox.hidden = false;
      document.body.classList.add("lightbox-open");

      try {
        var p = vPlayer.play();
        if (p && typeof p.catch === "function") p.catch(function () {});
      } catch (e) {}
    }

    function closeVideo() {
      vLightbox.hidden = true;
      document.body.classList.remove("lightbox-open");
      try {
        vPlayer.pause();
      } catch (e) {}
      vPlayer.removeAttribute("src");
      vPlayer.innerHTML = "";
    }

    document.querySelectorAll(".media-card--video[data-video]").forEach(function (card) {
      card.addEventListener("click", function (e) {
        e.preventDefault();
        var src = card.getAttribute("data-video") || "";
        if (src) openVideo(src);
      });
    });

    vLightbox.querySelectorAll("[data-video-close]").forEach(function (el) {
      el.addEventListener("click", function () {
        closeVideo();
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !vLightbox.hidden) closeVideo();
    });
  }

  // Gallery lightbox (certificate images)
  var gLightbox = document.getElementById("gallery-lightbox");
  var gImg = document.getElementById("gallery-lightbox-img");
  if (gLightbox && gImg) {
    function openGallery(src, alt) {
      gImg.src = src;
      gImg.alt = alt || "";
      gLightbox.hidden = false;
      document.body.classList.add("lightbox-open");
    }

    function closeGallery() {
      gLightbox.hidden = true;
      document.body.classList.remove("lightbox-open");
      gImg.src = "";
      gImg.alt = "";
    }

    document.querySelectorAll(".gallery-card[data-fullsrc]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var src = btn.getAttribute("data-fullsrc") || "";
        var img = btn.querySelector("img");
        var alt = (img && img.getAttribute("alt")) || "Gallery image";
        if (src) openGallery(src, alt);
      });
    });

    gLightbox.querySelectorAll("[data-gallery-close]").forEach(function (el) {
      el.addEventListener("click", function () {
        closeGallery();
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !gLightbox.hidden) closeGallery();
    });
  }
})();
