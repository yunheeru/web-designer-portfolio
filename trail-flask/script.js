const root = document.documentElement;
const finishNames = { sage: "Moss", black: "Charcoal", silver: "Glacier" };
const finishButtons = document.querySelectorAll("[data-finish]");
const finishArt = document.querySelectorAll(".bottle-photo");
const finishLabel = document.querySelector(".selected-finish-label");
const sizeButtons = document.querySelectorAll(".size-option");
const priceLabel = document.querySelector(".order-price");
const addPriceLabel = document.querySelector(".add-price");
const orderBottle = document.querySelector(".order-bottle");
const toast = document.querySelector(".toast");
const cartToggle = document.querySelector(".cart-toggle");
const cartPopover = document.querySelector(".cart-popover");
const cartCount = document.querySelector(".cart-count");
const cartEmpty = document.querySelector(".cart-empty");
const cartItem = document.querySelector(".cart-item");
const money = (amount) => `$${amount}`;

let selectedFinish = "sage";
let selectedSize = "900";
let selectedPrice = 46;
const sizeScales = { 600: 0.94, 900: 1, 1200: 1.06 };
let cartQuantity = 0;
let toastTimer;

const setFinish = (finish) => {
  if (!finishNames[finish]) return;
  selectedFinish = finish;

  finishButtons.forEach((button) => {
    const isSelected = button.dataset.finish === finish;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
  finishArt.forEach((art) => {
    art.classList.remove("finish-sage", "finish-black", "finish-silver");
    art.classList.add(`finish-${finish}`);
  });

  if (finishLabel) finishLabel.textContent = finishNames[finish];
  document.querySelector(".hero-product .bottle-photo").alt = `${finishNames[finish]} insulated bottle`;
  if (orderBottle) orderBottle.setAttribute("aria-label", `${finishNames[finish]} finish Ridge Bottle`);
};

finishButtons.forEach((button) => {
  button.addEventListener("click", () => setFinish(button.dataset.finish));
});

sizeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedSize = button.dataset.size;
    selectedPrice = Number(button.dataset.price);
    sizeButtons.forEach((option) => {
      const isSelected = option === button;
      option.classList.toggle("is-selected", isSelected);
      option.setAttribute("aria-pressed", String(isSelected));
    });
    priceLabel.textContent = money(selectedPrice);
    addPriceLabel.textContent = money(selectedPrice);
    orderBottle.style.setProperty("--capacity-scale", String(sizeScales[selectedSize]));
    document.querySelector(".preview-capacity").innerHTML = `${button.textContent.toUpperCase()} <i>·</i> RIDGELINE SERIES`;
  });
});

const craftSection = document.querySelector(".craft-section");
const craftCards = craftSection ? craftSection.querySelectorAll(".craft-card") : [];
if (craftSection && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  craftSection.classList.add("is-reveal-ready");
  const craftObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  craftCards.forEach((card) => craftObserver.observe(card));
}

const showcase = document.querySelector(".showcase");
const showcaseFrames = [...document.querySelectorAll(".showcase-frame")];
const sceneDots = [...document.querySelectorAll(".scene-dot")];
const showcaseCaption = document.querySelector(".showcase-caption");
const captionTitle = document.querySelector(".caption-title");
const captionSub = document.querySelector(".caption-sub");
let activeScene = 0;
let captionTimer;

const updateSceneCaption = (frame) => {
  captionTitle.textContent = frame.dataset.title;
  captionSub.textContent = frame.dataset.subtitle;
};

const setScene = (index) => {
  const nextScene = Math.max(0, Math.min(showcaseFrames.length - 1, index));
  if (nextScene === activeScene) return;
  activeScene = nextScene;

  const updateScene = () => {
    sceneDots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === nextScene;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-selected", String(isActive));
    });
    updateSceneCaption(showcaseFrames[nextScene]);
  };

  window.clearTimeout(captionTimer);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    showcaseCaption.classList.remove("is-blurring");
    updateScene();
    return;
  }

  showcaseCaption.classList.add("is-blurring");
  captionTimer = window.setTimeout(() => {
    updateScene();
    showcaseCaption.classList.remove("is-blurring");
    captionTimer = undefined;
  }, 100);
};

const updateShowcase = () => {
  if (!showcase) return;

  const rect = showcase.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > window.innerHeight) return;
  const scrollDistance = Math.max(1, showcase.offsetHeight - window.innerHeight);
  const progress = Math.max(0, Math.min(1, -rect.top / scrollDistance)) * (showcaseFrames.length - 1);
  const currentFrame = Math.floor(progress);
  const nextFrame = Math.min(currentFrame + 1, showcaseFrames.length - 1);
  const reveal = progress - currentFrame;
  const sceneIndex = Math.min(
    showcaseFrames.length - 1,
    currentFrame + (reveal >= 0.9 - (showcaseFrames.length - 1) / scrollDistance ? 1 : 0)
  );

  showcaseFrames.forEach((frame, index) => {
    const isCurrent = index === currentFrame;
    const isIncoming = index === nextFrame && nextFrame !== currentFrame;
    frame.classList.toggle("is-current", isCurrent);
    frame.classList.toggle("is-incoming", isIncoming);
    frame.style.clipPath = isIncoming
      ? `inset(0 0 0 ${(1 - reveal) * 100}%)`
      : isCurrent
        ? "inset(0)"
        : "inset(0 0 0 100%)";
    frame.setAttribute("aria-hidden", String(index !== sceneIndex));
  });

  setScene(sceneIndex);
};

window.addEventListener("scroll", updateShowcase, { passive: true });
window.addEventListener("resize", updateShowcase);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") updateShowcase();
});
updateShowcase();

sceneDots.forEach((dot, index) => {
  const goToScene = (sceneIndex) => {
    const scrollDistance = showcase.offsetHeight - window.innerHeight;
    const target = showcase.getBoundingClientRect().top + window.scrollY
      + scrollDistance * sceneIndex / (showcaseFrames.length - 1);
    window.scrollTo({ top: target, behavior: "smooth" });
  };

  dot.addEventListener("click", () => goToScene(index));
  dot.addEventListener("keydown", (event) => {
    const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!direction) return;

    event.preventDefault();
    const nextIndex = (index + direction + sceneDots.length) % sceneDots.length;
    sceneDots[nextIndex].focus();
    goToScene(nextIndex);
  });
});

const slider = document.querySelector(".thermal-slider");
const thermalVisual = document.querySelector(".thermal-visual");
const coldLayer = document.querySelector(".thermal-image--cold");
const divider = document.querySelector(".thermal-divider");
const thermalTabs = document.querySelectorAll(".thermal-tab");
const updateComparison = (value) => {
  const nextValue = Math.min(Number(slider.max), Math.max(Number(slider.min), value));
  thermalVisual.classList.toggle("is-edge", nextValue === Number(slider.min) || nextValue === Number(slider.max));
  coldLayer.style.clipPath = `inset(0 ${100 - nextValue}% 0 0)`;
  thermalVisual.style.setProperty("--thermal-split", `${nextValue}%`);
  slider.value = String(nextValue);
};

slider.addEventListener("pointerdown", () => thermalVisual.classList.add("is-dragging"));
window.addEventListener("pointerup", () => thermalVisual.classList.remove("is-dragging"));
window.addEventListener("pointercancel", () => thermalVisual.classList.remove("is-dragging"));
slider.addEventListener("input", () => updateComparison(Number(slider.value)));
thermalTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    thermalTabs.forEach((item) => {
      const isSelected = item === tab;
      item.classList.toggle("is-active", isSelected);
      item.setAttribute("aria-selected", String(isSelected));
    });
    updateComparison(tab.dataset.value === "cold" ? 100 : 0);
  });
});

const themeToggle = document.querySelector(".theme-toggle");
const applyTheme = (theme) => {
  root.dataset.theme = theme;
  const isDark = theme === "dark";
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
  themeToggle.querySelector(".theme-glyph").textContent = isDark ? "☼" : "☾";
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#18201b" : "#f3f6f4";
};

themeToggle.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  try {
    localStorage.setItem("ridge-theme", nextTheme);
  } catch (error) {
    console.warn("Theme preference could not be saved.", error);
  }
});

try {
  const savedTheme = localStorage.getItem("ridge-theme");
  if (savedTheme === "light" || savedTheme === "dark") applyTheme(savedTheme);
} catch (error) {
  console.warn("Theme preference could not be loaded.", error);
}

const closeCart = () => {
  cartPopover.hidden = true;
  cartToggle.setAttribute("aria-expanded", "false");
};

cartToggle.addEventListener("click", () => {
  const shouldOpen = cartPopover.hidden;
  cartPopover.hidden = !shouldOpen;
  cartToggle.setAttribute("aria-expanded", String(shouldOpen));
});
document.querySelector(".cart-close").addEventListener("click", closeCart);
document.querySelector(".cart-checkout").addEventListener("click", closeCart);
document.addEventListener("click", (event) => {
  if (!cartPopover.hidden && !cartPopover.contains(event.target) && !cartToggle.contains(event.target)) closeCart();
});

document.querySelector(".add-to-bag").addEventListener("click", () => {
  cartQuantity += 1;
  cartCount.textContent = String(cartQuantity);
  cartEmpty.hidden = true;
  cartItem.hidden = false;
  document.querySelector(".cart-item-name").textContent = `Ridge Bottle · ${finishNames[selectedFinish]} · ${selectedSize} ml`;
  document.querySelector(".cart-item-price").textContent = money(selectedPrice * cartQuantity);
  toast.textContent = `${finishNames[selectedFinish]} Ridge Bottle added to your bag`;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
});
