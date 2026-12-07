/**
 * Galeria de Resultados Reais organizada em ordem (crianças primeiro, partes do dente em seguida), sem numeração.
 * Para adicionar novas imagens, basta incluir um novo objeto { src, alt, caption } no grupo correspondente.
 */
const RESULTS_CHILDREN = [
  {
    src: "https://i.imgur.com/j33mAG5.png",
    alt: "Atendimento preventivo e orientação odontológica com crianças",
    caption: "Orientação e cuidado preventivo em grupo",
  },
  {
    src: "https://i.imgur.com/KBETGeS.png",
    alt: "Avaliação odontológica infantil com acolhimento e calma",
    caption: "Avaliação infantil tranquila e atenciosa",
  },
  {
    src: "https://i.imgur.com/ZO2MiTj.png",
    alt: "Vínculo de confiança e sorriso acolhido durante atendimento infantil",
    caption: "Confiança e proximidade no cuidado infantil",
  },
  {
    src: "https://i.imgur.com/YAcLt1J.png",
    alt: "Paciente infantil sorrindo no consultório após acompanhamento",
    caption: "Sorriso sereno após consulta no consultório",
  },
];

const RESULTS_DENTAL = [
  {
    src: "https://i.imgur.com/zTOAWQb.png",
    alt: "Antes e depois de reabilitação odontológica do sorriso",
    caption: "Reabilitação e devolução da harmonia do sorriso",
  },
  {
    src: "https://i.imgur.com/hEcjMce.png",
    alt: "Antes e depois clínico dos dentes destacando naturalidade e cuidado",
    caption: "Detalhe clínico de clareza e equilíbrio dental",
  },
];

const ZOOM_ICON_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M15 3h6v6" />
    <path d="M9 21H3v-6" />
    <path d="M21 3l-7 7" />
    <path d="M3 21l7-7" />
  </svg>
`;

function applyImageFallback(img) {
  if (!img || img.dataset.fallbackBound === "true") return;
  img.dataset.fallbackBound = "true";

  img.addEventListener("error", () => {
    const parent = img.parentElement;
    if (!parent || parent.classList.contains("is-image-fallback")) return;

    img.style.display = "none";
    parent.classList.add("is-image-fallback");

    const label = document.createElement("span");
    label.textContent = img.alt || "Imagem indisponível no momento";
    parent.appendChild(label);
  });
}

function renderGalleryGroup(containerId, items, modifierClass, groupOffset) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const fragment = document.createDocumentFragment();

  items.forEach((item, index) => {
    const figure = document.createElement("figure");
    figure.className = `result-item ${modifierClass}`;
    figure.setAttribute("role", "listitem");
    figure.setAttribute("data-reveal", "");

    const button = document.createElement("button");
    button.type = "button";
    button.className = "result-item__trigger";
    button.setAttribute("aria-label", `Ampliar: ${item.caption}`);
    button.dataset.resultIndex = String(groupOffset + index);

    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.alt;
    img.loading = "lazy";
    img.setAttribute("referrerpolicy", "no-referrer");
    applyImageFallback(img);

    const zoomBadge = document.createElement("span");
    zoomBadge.className = "result-item__zoom";
    zoomBadge.innerHTML = ZOOM_ICON_SVG;

    const figcaption = document.createElement("figcaption");
    figcaption.className = "result-item__caption";
    figcaption.textContent = item.caption;

    button.appendChild(img);
    button.appendChild(zoomBadge);
    figure.appendChild(button);
    figure.appendChild(figcaption);
    fragment.appendChild(figure);
  });

  container.appendChild(fragment);
}

function renderResultsGallery() {
  renderGalleryGroup(
    "results-gallery-children",
    RESULTS_CHILDREN,
    "result-item--child",
    0
  );
  renderGalleryGroup(
    "results-gallery-dental",
    RESULTS_DENTAL,
    "result-item--dental",
    RESULTS_CHILDREN.length
  );
}

function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxLabel = document.getElementById("lightbox-label");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");

  if (!lightbox || !lightboxImg || !closeBtn || !prevBtn || !nextBtn) return;

  const allResultItems = [...RESULTS_CHILDREN, ...RESULTS_DENTAL].map((item) => ({
    src: item.src,
    alt: item.alt,
    label: item.caption,
    caption: "Resultados podem variar de pessoa para pessoa.",
  }));

  let activeItems = [];
  let currentIndex = 0;
  let lastTriggerEl = null;
  let touchStartX = 0;

  function updateSlide() {
    const current = activeItems[currentIndex];
    if (!current) return;

    lightboxImg.src = current.src;
    lightboxImg.alt = current.alt || "";
    if (lightboxLabel) {
      lightboxLabel.textContent = current.label || "";
    }
    lightboxCaption.textContent = current.caption || "";

    const hasMultiple = activeItems.length > 1;
    prevBtn.hidden = !hasMultiple;
    nextBtn.hidden = !hasMultiple;
  }

  function openLightbox(items, index, triggerEl) {
    activeItems = items;
    currentIndex = index;
    lastTriggerEl = triggerEl || document.activeElement;

    updateSlide();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";

    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  function showPrev() {
    if (activeItems.length <= 1) return;
    currentIndex = (currentIndex - 1 + activeItems.length) % activeItems.length;
    updateSlide();
  }

  function showNext() {
    if (activeItems.length <= 1) return;
    currentIndex = (currentIndex + 1) % activeItems.length;
    updateSlide();
  }

  // Clique nos itens de ambos os grupos de Resultados Reais
  ["results-gallery-children", "results-gallery-dental"].forEach((id) => {
    const galleryEl = document.getElementById(id);
    if (!galleryEl) return;

    galleryEl.addEventListener("click", (event) => {
      const trigger = event.target.closest(".result-item__trigger");
      if (!trigger) return;

      const index = Number(trigger.dataset.resultIndex || 0);
      openLightbox(allResultItems, index, trigger);
    });
  });

  // Clique na foto de Bastidores
  const behindTriggers = Array.from(document.querySelectorAll("[data-lightbox-src]"));
  if (behindTriggers.length > 0) {
    const behindItems = behindTriggers.map((el) => ({
      src: el.dataset.lightboxSrc,
      alt: el.dataset.lightboxAlt || "",
      label: "Bastidores",
      caption: el.dataset.lightboxCaption || "",
    }));

    behindTriggers.forEach((trigger, index) => {
      trigger.addEventListener("click", () => {
        openLightbox(behindItems, index, trigger);
      });
    });
  }

  closeBtn.addEventListener("click", closeLightbox);
  prevBtn.addEventListener("click", showPrev);
  nextBtn.addEventListener("click", showNext);

  lightbox.querySelectorAll("[data-lightbox-close]").forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") showPrev();
    if (event.key === "ArrowRight") showNext();
  });

  // Suporte a gesto de deslize no celular
  lightbox.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );

  lightbox.addEventListener(
    "touchend",
    (event) => {
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 48) {
        if (deltaX > 0) showPrev();
        else showNext();
      }
    },
    { passive: true }
  );
}

function initScrollReveal() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = document.querySelectorAll("[data-reveal]");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  document.documentElement.classList.add("js-reveal");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.08,
      rootMargin: "0px 0px -24px 0px",
    }
  );

  targets.forEach((el) => observer.observe(el));
}

function initSectionMenu() {
  const toggleBtn = document.getElementById("menu-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggleBtn || !nav) return;

  function setMenuOpen(isOpen) {
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    toggleBtn.setAttribute(
      "aria-label",
      isOpen ? "Fechar menu das seções" : "Abrir menu das seções"
    );
    nav.hidden = !isOpen;
  }

  toggleBtn.addEventListener("click", () => {
    const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("click", (event) => {
    if (nav.hidden) return;
    if (!event.target.closest(".masthead")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !nav.hidden) {
      setMenuOpen(false);
      toggleBtn.focus();
    }
  });
}

function init() {
  document.querySelectorAll("img").forEach(applyImageFallback);
  initSectionMenu();
  renderResultsGallery();
  initLightbox();
  initScrollReveal();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
