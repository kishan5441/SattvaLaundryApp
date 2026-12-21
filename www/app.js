(() => {
  "use strict";

  const BUSINESS_WHATSAPP = "919628697359";
  const STORAGE_KEY = "kashiLaundryRequestsV1";
  const services = {
    "wash-fold": { name: "Wash & Fold", price: 79, unit: "kg", icon: "🧺" },
    "wash-iron": { name: "Wash & Iron", price: 119, unit: "kg", icon: "👕" },
    "dry-clean": { name: "Dry Cleaning", price: 149, unit: "item", icon: "✨" },
    "iron-only": { name: "Iron Only", price: 15, unit: "item", icon: "♨️" }
  };

  const $ = (id) => document.getElementById(id);
  let selectedService = "wash-fold";
  let toastTimer;

  function readRequests() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (_) { return []; }
  }

  function saveRequests(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function safeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));
  }

  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function money(value) {
    return "₹" + Number(value).toLocaleString("en-IN");
  }

  function currentService() { return services[selectedService]; }

  function updateEstimate() {
    const service = currentService();
    const quantity = Math.max(1, Number($("quantity").value) || 1);
    $("quantity-label").textContent = "Quantity (" + service.unit + (service.unit === "item" ? "s" : "") + ")";
    $("selected-service-name").textContent = service.name;
    $("selected-service-price").textContent = money(service.price) + " / " + service.unit;
    $("estimated-total").textContent = money(service.price * quantity);
  }

  function selectService(key) {
    if (!services[key]) return;
    selectedService = key;
    document.querySelectorAll(".service-card").forEach(card => {
      const active = card.dataset.service === key;
      card.classList.toggle("selected", active);
      card.setAttribute("aria-pressed", String(active));
    });
    $("quantity").value = "1";
    updateEstimate();
    $("booking").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function formatDate(value) {
    const parts = value.split("-");
    if (parts.length !== 3) return value;
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  function buildWhatsAppMessage(order) {
    return [
      "KASHI LAUNDRY — NEW BOOKING REQUEST",
      "",
      "Request ID: " + order.id,
      "Customer: " + order.name,
      "Mobile: " + order.phone,
      "Service: " + order.service,
      "Quantity: " + order.quantity + " " + order.unit,
      "Estimated amount: " + money(order.amount),
      "Pickup date: " + formatDate(order.date),
      "Pickup slot: " + order.slot,
      "Address: " + order.address,
      "Instructions: " + (order.notes || "None"),
      "",
      "Please confirm availability and final price with the customer.",
      "This is a booking request, not a confirmed order."
    ].join("\n");
  }

  function openWhatsApp(order) {
    const url = "https://wa.me/" + BUSINESS_WHATSAPP + "?text=" + encodeURIComponent(buildWhatsAppMessage(order));
    window.location.href = url;
  }

  function placeRequest(event) {
    event.preventDefault();
    const error = $("form-error");
    error.textContent = "";

    const name = $("customer-name").value.trim();
    const phone = $("customer-phone").value.replace(/\D/g, "");
    const address = $("customer-address").value.trim();
    const quantity = Number($("quantity").value);
    const date = $("pickup-date").value;
    const notes = $("customer-notes").value.trim();
    const service = currentService();

    if (name.length < 2) return error.textContent = "Please enter your name.";
    if (!/^[6-9]\d{9}$/.test(phone)) return error.textContent = "Enter a valid 10-digit Indian mobile number.";
    if (!address || address.length < 8) return error.textContent = "Please enter your complete pickup address.";
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 100) return error.textContent = "Quantity must be between 1 and 100.";
    if (!date) return error.textContent = "Please select a pickup date.";
    if (date < $("pickup-date").min) return error.textContent = "Pickup date cannot be in the past.";

    const order = {
      id: "KL-" + Date.now().toString(36).toUpperCase(),
      name, phone, address, notes,
      service: service.name, serviceKey: selectedService,
      quantity, unit: service.unit, amount: service.price * quantity,
      date, slot: $("pickup-slot").value,
      status: "Request sent to WhatsApp",
      createdAt: new Date().toISOString()
    };

    try {
      const orders = readRequests();
      orders.unshift(order);
      saveRequests(orders.slice(0, 100));
    } catch (_) {
      return error.textContent = "Could not save this request on your device. Please check available storage and try again.";
    }

    renderOrders();
    showToast("Request saved. WhatsApp is opening…");
    openWhatsApp(order);
  }

  function renderOrders() {
    const orders = readRequests();
    const container = $("orders-list");
    if (!orders.length) {
      container.innerHTML = '<div class="empty-state"><span>🧺</span>No booking requests yet.<br>Choose a service and schedule your first pickup.</div>';
      return;
    }
    container.innerHTML = orders.map(order => `
      <article class="order-card">
        <div class="order-top"><strong>${safeText(order.service)}</strong><span class="status">${safeText(order.status || "Request saved")}</span></div>
        <div class="order-id">${safeText(order.id)}</div>
        <div class="order-meta">${safeText(formatDate(order.date || ""))} · ${safeText(order.slot || "")}</div>
        <div class="order-meta">${safeText(order.quantity)} ${safeText(order.unit)} · ${safeText(order.address)}</div>
        <div class="order-amount">${money(order.amount)}</div>
        <div class="order-actions"><button class="small-button" data-reorder="${safeText(order.serviceKey || "")}">Book again</button><button class="small-button" data-contact="${safeText(order.id)}">Contact business</button></div>
      </article>`).join("");
  }

  function showScreen(name) {
    document.querySelectorAll(".screen").forEach(screen => screen.classList.toggle("active", screen.id === "screen-" + name));
    document.querySelectorAll(".nav-item").forEach(button => {
      const active = button.dataset.screen === name;
      button.classList.toggle("active", active);
      button.setAttribute("aria-current", active ? "page" : "false");
    });
    if (name === "orders") renderOrders();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setMinimumDate() {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    $("pickup-date").min = localDate;
    $("pickup-date").value = localDate;
  }

  document.querySelectorAll(".service-card").forEach(card => {
    card.addEventListener("click", () => selectService(card.dataset.service));
  });
  document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => showScreen(button.dataset.screen));
  });
  $("quantity").addEventListener("input", updateEstimate);
  $("booking-form").addEventListener("submit", placeRequest);
  $("explore-services").addEventListener("click", () => $("services-heading").scrollIntoView({ behavior: "smooth" }));
  $("orders-list").addEventListener("click", event => {
    const reorder = event.target.closest("[data-reorder]");
    const contact = event.target.closest("[data-contact]");
    if (reorder) {
      selectService(reorder.dataset.reorder);
      showScreen("home");
      $("booking").scrollIntoView({ behavior: "smooth" });
    } else if (contact) {
      const order = readRequests().find(item => item.id === contact.dataset.contact);
      if (order) openWhatsApp(order);
    }
  });
  $("customer-phone").addEventListener("input", event => {
    event.target.value = event.target.value.replace(/\D/g, "").slice(0, 10);
  });

  setMinimumDate();
  updateEstimate();
  renderOrders();
})();