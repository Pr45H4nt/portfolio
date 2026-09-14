(function () {
  var nav = document.querySelector(".site-nav");
  if (nav) {
    window.addEventListener("scroll", function () {
      nav.classList.toggle("scrolled", window.scrollY > 8);
    }, { passive: true });
  }

  var revealed = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealed.forEach(function (el) { io.observe(el); });
  } else {
    revealed.forEach(function (el) { el.classList.add("in"); });
  }

  var lightbox = document.getElementById("lightbox");
  if (!lightbox) return;

  var lbImg = document.getElementById("lb-img");
  var lbItems = [];
  var lbIndex = 0;
  var lbChange = null;

  function lbShow(i) {
    lbIndex = (i + lbItems.length) % lbItems.length;
    lbImg.src = lbItems[lbIndex].src;
    lbImg.alt = lbItems[lbIndex].label;
    if (lbChange) lbChange(lbIndex);
  }

  function lbOpen(items, i, onChange) {
    lbItems = items;
    lbChange = onChange || null;
    lbShow(i);
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
    document.getElementById("lb-close").focus();
  }

  function lbClose() {
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }

  document.getElementById("lb-close").addEventListener("click", lbClose);
  document.getElementById("lb-prev").addEventListener("click", function () { lbShow(lbIndex - 1); });
  document.getElementById("lb-next").addEventListener("click", function () { lbShow(lbIndex + 1); });
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) lbClose(); });
  document.addEventListener("keydown", function (e) {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") lbClose();
    if (e.key === "ArrowLeft") lbShow(lbIndex - 1);
    if (e.key === "ArrowRight") lbShow(lbIndex + 1);
  });

  var images = window.PROJECT_GALLERY || [];
  var mainImg = document.getElementById("main-img");
  if (images.length && mainImg) {
    var label = document.getElementById("img-label");
    var count = document.getElementById("img-count");
    var thumbs = document.getElementById("thumbs");
    var current = 0;

    var show = function (i, instant) {
      current = (i + images.length) % images.length;
      var img = images[current];
      label.textContent = img.label;
      count.textContent = (current + 1) + " / " + images.length;
      Array.prototype.forEach.call(thumbs.children, function (t, ti) {
        t.setAttribute("aria-current", String(ti === current));
      });
      if (instant) {
        mainImg.src = img.src;
        mainImg.alt = img.label;
        return;
      }
      mainImg.style.opacity = "0";
      setTimeout(function () {
        mainImg.src = img.src;
        mainImg.alt = img.label;
        mainImg.style.opacity = "1";
      }, 160);
    };

    images.forEach(function (img, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "thumb";
      b.setAttribute("aria-label", img.label);
      b.innerHTML = '<img src="' + img.src + '" alt="" loading="lazy">';
      b.addEventListener("click", function () { show(i); });
      thumbs.appendChild(b);
    });
    show(0, true);

    document.getElementById("prev-btn").addEventListener("click", function () { show(current - 1); });
    document.getElementById("next-btn").addEventListener("click", function () { show(current + 1); });

    var main = document.getElementById("gallery-main");
    main.addEventListener("click", function () {
      lbOpen(images, current, function (i) { show(i, true); });
    });

    var touchX = 0;
    main.addEventListener("touchstart", function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
    main.addEventListener("touchend", function (e) {
      var diff = touchX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) show(current + (diff > 0 ? 1 : -1));
    });
  }

  var groups = {};
  document.querySelectorAll("[data-zoom]").forEach(function (el) {
    var name = el.getAttribute("data-zoom");
    var items = groups[name] = groups[name] || [];
    var index = items.length;
    items.push({ src: el.getAttribute("data-src"), label: el.getAttribute("data-label") });
    el.addEventListener("click", function () { lbOpen(items, index); });
  });
})();
