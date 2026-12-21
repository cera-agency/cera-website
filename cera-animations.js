/* CERA animations. Add before </body> on every page: <script src="cera-animations.js" defer></script> */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mark the current page in the nav (powers the underline)
  var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll("nav a").forEach(function (a) {
    var target = (a.getAttribute("href") || "").split("/").pop().toLowerCase();
    if (target === here) a.setAttribute("aria-current", "page");
  });

  // Header shadow on scroll
  var header = document.querySelector("header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Tag cards (any block holding exactly one h3) so they get hover lift
  var cards = [];
  document.querySelectorAll("h3").forEach(function (h3) {
    var card = h3.parentElement;
    if (!card || card.tagName === "SECTION" || card.tagName === "MAIN") return;
    if (card.querySelectorAll("h3").length !== 1) return;
    if (card.closest("footer")) return;
    card.classList.add("a-card");
    cards.push(card);
  });

  if (reduce) return; // no entrance motion for people who prefer less

  document.documentElement.classList.add("anim");

  // Hero headline: split into words that rise in
  var h1 = document.querySelector("h1");
  if (h1) {
    var words = h1.textContent.trim().split(/\s+/);
    h1.setAttribute("aria-label", h1.textContent.trim());
    h1.innerHTML = words
      .map(function (w, i) {
        return '<span class="a-word" aria-hidden="true" style="--i:' + i +
          '"><span>' + w + "</span></span>";
      })
      .join(" ");

    // Everything else in the hero follows
    var n = 0;
    Array.prototype.forEach.call(h1.parentElement.children, function (el) {
      if (el === h1) return;
      el.classList.add("a-hero-follow");
      el.style.setProperty("--i", n++);
    });
  }

  // Scroll reveal: cards (staggered within their group) and section headings
  var targets = [];
  cards.forEach(function (card) {
    var siblings = Array.prototype.filter.call(card.parentElement.children, function (c) {
      return c.classList.contains("a-card");
    });
    card.style.setProperty("--i", siblings.indexOf(card));
    targets.push(card);
  });
  document.querySelectorAll("section h2").forEach(function (h2) {
    if (h2.closest("footer")) return;
    targets.push(h2);
    var next = h2.nextElementSibling;
    if (next && next.tagName === "P") {
      next.style.setProperty("--i", 1);
      targets.push(next);
    }
  });

  targets.forEach(function (el) { el.classList.add("a-reveal"); });

  if (!("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("is-in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  targets.forEach(function (el) { io.observe(el); });
})();
