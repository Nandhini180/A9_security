const loader = document.getElementById("loader");
const navbar = document.getElementById("mainNav");
const backToTop = document.getElementById("backToTop");
const year = document.getElementById("year");
const revealItems = document.querySelectorAll(".reveal");
const counters = document.querySelectorAll(".counter");
const filterButtons = document.querySelectorAll("[data-filter]");
const galleryGrid = document.querySelector(".gallery-grid");
const galleryItems = document.querySelectorAll(".gallery-item");
const gallerySection = document.getElementById("gallery");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxClose = document.getElementById("lightboxClose");
const contactForm = document.getElementById("contactForm");
const formSuccess = document.getElementById("formSuccess");
const pageTransition = document.getElementById("pageTransition");
const transitionLabel = document.getElementById("transitionLabel");

document.body.classList.add("is-loading");

year.textContent = new Date().getFullYear();

window.addEventListener("load", () => {
  setTimeout(() => {
    loader.classList.add("is-hidden");
    document.body.classList.remove("is-loading");
  }, 1250);
});

const updateChrome = () => {
  const isScrolled = window.scrollY > 40;
  navbar.classList.toggle("scrolled", isScrolled);
  backToTop.classList.toggle("show", window.scrollY > 600);
};

window.addEventListener("scroll", updateChrome, { passive: true });
updateChrome();

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index % 5, 4) * 70}ms`;
  revealObserver.observe(item);
});

const animateCounter = (counter) => {
  const target = Number(counter.dataset.target);
  const duration = 1400;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    counter.textContent = Math.floor(eased * target);
    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      counter.textContent = target;
    }
  };

  requestAnimationFrame(tick);
};

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.7 }
);

counters.forEach((counter) => counterObserver.observe(counter));

const replayGalleryEntrance = () => {
  if (!galleryGrid) return;

  const visibleItems = Array.from(galleryItems).filter((item) => !item.classList.contains("is-hidden"));
  const splitIndex = Math.ceil(visibleItems.length / 2);

  galleryItems.forEach((item) => {
    item.classList.remove("slide-from-left", "slide-from-right");
    item.style.transitionDelay = "";
  });

  visibleItems.forEach((item, index) => {
    const isLeftGroup = index < splitIndex;
    const localIndex = isLeftGroup ? index : index - splitIndex;
    item.classList.add(isLeftGroup ? "slide-from-left" : "slide-from-right");
    item.style.transitionDelay = `${localIndex * 90}ms`;
  });

  galleryGrid.classList.add("is-replaying");

  requestAnimationFrame(() => {
    setTimeout(() => galleryGrid.classList.remove("is-replaying"), 90);
  });
};

if (gallerySection && galleryGrid) {
  const galleryEntranceObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          replayGalleryEntrance();
        }
      });
    },
    { threshold: 0.28 }
  );

  galleryEntranceObserver.observe(gallerySection);
}

galleryItems.forEach((item) => {
  const image = item.querySelector("img");
  if (!image) return;

  const applyOrientation = () => {
    item.classList.toggle("portrait", image.naturalHeight > image.naturalWidth);
    item.classList.toggle("landscape", image.naturalWidth >= image.naturalHeight);
  };

  if (image.complete) {
    applyOrientation();
  } else {
    image.addEventListener("load", applyOrientation, { once: true });
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");

    galleryItems.forEach((item) => {
      const categories = item.dataset.category.split(" ");
      const shouldShow = filter === "all" || categories.includes(filter);
      item.classList.toggle("is-hidden", !shouldShow);
    });

    replayGalleryEntrance();
  });
});

galleryItems.forEach((item) => {
  item.addEventListener("click", () => {
    lightboxImage.src = item.dataset.src;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  });
});

const closeLightbox = () => {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.src = "";
  document.body.style.overflow = "";
};

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
});

const liftSection = (section) => {
  if (!section) return;
  section.classList.remove("section-lift");
  section.classList.remove("section-arrive");
  void section.offsetWidth;
  section.classList.add("section-lift");
  section.classList.add("section-arrive");
  setTimeout(() => section.classList.remove("section-lift"), 780);
  setTimeout(() => section.classList.remove("section-arrive"), 940);
};

const getNavLabel = (link) => {
  const text = link.textContent.trim();
  if (text) return text;
  return link.getAttribute("aria-label") || "A9 Security & Allied Service";
};

const runPageTransition = (label) => {
  if (!pageTransition) {
    return Promise.resolve();
  }

  transitionLabel.textContent = label;
  document.body.classList.add("transitioning");
  pageTransition.classList.remove("lift-out");
  pageTransition.classList.add("show");

  return new Promise((resolve) => {
    setTimeout(resolve, 360);
  });
};

const finishPageTransition = () => {
  if (!pageTransition) return;
  pageTransition.classList.add("lift-out");
  setTimeout(() => {
    pageTransition.classList.remove("show", "lift-out");
    document.body.classList.remove("transitioning");
  }, 620);
};

document.querySelectorAll(".nav-link, .navbar-brand, .hero-actions a, .service-cta a, .footer-links a").forEach((link) => {
  link.addEventListener("click", async (event) => {
    const href = link.getAttribute("href");
    if (href && href.startsWith("#")) {
      const target = document.querySelector(href);
      if (target) {
        event.preventDefault();
        await runPageTransition(getNavLabel(link));
        const top = target.getBoundingClientRect().top + window.scrollY - 82;
        window.scrollTo({ top, behavior: "smooth" });
        window.history.pushState(null, "", href);
        setTimeout(() => {
          liftSection(target);
          if (target.id === "gallery") {
            replayGalleryEntrance();
          }
          finishPageTransition();
        }, 340);
      }
    }

    const menu = document.getElementById("navbarMenu");
    const instance = window.bootstrap ? bootstrap.Collapse.getInstance(menu) : null;
    if (instance) instance.hide();
  });
});

const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-link[href^='#']");

const selectNavLink = (selectedHref) => {
  navLinks.forEach((link) => {
    const isSelected = link.getAttribute("href") === selectedHref;
    link.classList.toggle("is-selected", isSelected);
    link.classList.toggle("active", isSelected);
    if (isSelected) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    selectNavLink(link.getAttribute("href"));
  });
});

const activeNavObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      selectNavLink(`#${entry.target.id}`);
    });
  },
  { rootMargin: "-42% 0px -50% 0px" }
);

sections.forEach((section) => activeNavObserver.observe(section));

window.addEventListener(
  "scroll",
  () => {
    const heroBg = document.querySelector(".hero-bg");
    const parallaxCard = document.querySelector(".parallax-card");
    const shift = window.scrollY * 0.08;
    if (heroBg) heroBg.style.transform = `scale(1.04) translateY(${shift}px)`;
    if (parallaxCard && window.innerWidth > 991) {
      parallaxCard.style.transform = `translateY(${window.scrollY * -0.025}px)`;
    }
  },
  { passive: true }
);

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(contactForm);
  const whatsappNumber = "919841671099";
  const name = data.get("name").trim();
  const phone = data.get("phone").trim();
  const email = data.get("email").trim();
  const service = data.get("service").trim();
  const message = data.get("message").trim();
  const enquiryMessage = [
    "A9 Security & Allied Services - Enquiry Form",
    "",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Email: ${email}`,
    `Service Required: ${service}`,
    "",
    "Message:",
    message,
  ].join("\n");
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(enquiryMessage)}`;

  formSuccess.classList.add("show");
  const whatsappWindow = window.open(whatsappUrl, "_blank", "noopener");
  if (!whatsappWindow) {
    window.location.href = whatsappUrl;
  }
  contactForm.reset();
});
