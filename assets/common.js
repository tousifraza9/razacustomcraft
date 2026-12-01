/* Razacustomcraft Shared Storefront Engine (assets/common.js) */
(function () {
  const DATA_URL = "data/products.json";

  // 1. Update all Cart Counter Badges across Desktop Header & Mobile Bottom Nav
  function updateAllCartBadges() {
    let cart = [];
    try {
      cart = JSON.parse(localStorage.getItem("rcc_cart") || "[]");
    } catch (e) {
      cart = [];
    }
    const totalQty = cart.reduce((sum, item) => sum + (Number(item.qty) || 1), 0);

    document.querySelectorAll("[data-cart-badge], #cart-count, #mobile-cart-count, .cart-badge").forEach((el) => {
      el.textContent = totalQty;
      if (totalQty > 0) {
        el.classList.remove("hidden");
      }
    });
  }

  // 2. Apply Store Settings (Announcement Bar & WhatsApp Links)
  function applyStoreSettings(settings) {
    if (!settings) return;

    // Update top announcement bar if marked or first dark top bar
    const annEl = document.getElementById("announcement-bar-text");
    if (annEl && settings.announcementText) {
      annEl.textContent = settings.announcementText;
    }

    // Update all WhatsApp help links dynamically
    if (settings.whatsappNumber) {
      const cleanPhone = String(settings.whatsappNumber).replace(/[^0-9]/g, "");
      document.querySelectorAll('a[href*="wa.me"]').forEach((link) => {
        const currentHref = link.getAttribute("href");
        const queryPart = currentHref.includes("?") ? currentHref.substring(currentHref.indexOf("?")) : "?text=Assalamu%20Alaikum%20Razacustomcraft%2C%20I%20want%20to%20inquire%20about%20a%20custom%20order.";
        link.setAttribute("href", `https://wa.me/${cleanPhone}${queryPart}`);
      });
    }
  }

  // 3. Sync Latest Catalog, Coupons & Settings from data/products.json
  async function syncStoreData() {
    try {
      const response = await fetch(`${DATA_URL}?v=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json();

      if (Array.isArray(data.products)) {
        localStorage.setItem("rcc_products", JSON.stringify(data.products));
      }
      if (Array.isArray(data.coupons)) {
        localStorage.setItem("rcc_coupons", JSON.stringify(data.coupons));
      }
      if (data.settings) {
        const existingLocal = JSON.parse(localStorage.getItem("rcc_settings") || "{}");
        // Keep private admin tokens if stored locally, merge public storefront settings from JSON
        const mergedSettings = {
          ...data.settings,
          telegramBotToken: existingLocal.telegramBotToken || data.settings.telegramBotToken || "",
          telegramChatId: existingLocal.telegramChatId || data.settings.telegramChatId || "",
          googleSheetWebhookUrl: existingLocal.googleSheetWebhookUrl || data.settings.googleSheetWebhookUrl || ""
        };
        localStorage.setItem("rcc_settings", JSON.stringify(mergedSettings));
        applyStoreSettings(mergedSettings);
      }

      // Notify page-specific scripts that fresh products.json data is ready
      window.dispatchEvent(new CustomEvent("rccDataReady", { detail: data }));
    } catch (err) {
      // Fallback to cached settings if offline
      const cachedSettings = JSON.parse(localStorage.getItem("rcc_settings") || "{}");
      applyStoreSettings(cachedSettings);
    }
  }

  // Initialize on DOM Ready
  document.addEventListener("DOMContentLoaded", () => {
    updateAllCartBadges();
    const cachedSettings = JSON.parse(localStorage.getItem("rcc_settings") || "{}");
    applyStoreSettings(cachedSettings);
    syncStoreData();
  });

  // Expose helper globally for pages
  window.RCC = {
    updateCartBadges: updateAllCartBadges,
    syncStoreData: syncStoreData
  };
})();
