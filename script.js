/* =====================================================
   HOTEL BOOKING — MEMBER 1 JAVASCRIPT
===================================================== */

// Account guard: no stored account, or not logged in -> go to the login page.
// (Registering alone is not enough: auth.js sets "hotelBookingSession" on login.)
// Login/Register pages are exempt, otherwise they would redirect to themselves.
(() => {
  const page = window.location.pathname.split("/").pop();
  if (page === "login.html" || page === "register.html") return;
  let account = null;
  let session = null;
  try {
    account = JSON.parse(localStorage.getItem("hotelBookingAccount"));
    session = localStorage.getItem("hotelBookingSession");
  } catch {
    account = null;
    session = null;
  }
  if (!account || !account.email || !account.password || !session) {
    window.location.replace("login.html");
  }
})();

// Light / Dark theme toggle
const themeButton = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const themeLabel = document.getElementById("theme-label");

function setTheme(theme) {
  document.body.setAttribute("data-theme", theme);
  const isDark = theme === "dark";
  themeIcon.textContent = isDark ? "☀" : "☾";
  themeLabel.textContent = isDark ? "Light" : "Dark";
  themeButton.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
}

themeButton.addEventListener("click", () => {
  const currentTheme = document.body.getAttribute("data-theme");
  setTheme(currentTheme === "dark" ? "light" : "dark");
});

// Mobile navigation
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "×" : "☰";
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  });
});

// Search form validation (demo only; not connected to a hotel database)
const searchForm = document.getElementById("search-form");
const destinationInput = document.getElementById("destination");
const checkInInput = document.getElementById("check-in");
const checkOutInput = document.getElementById("check-out");
const guestsInput = document.getElementById("guests");
const formMessage = document.getElementById("form-message");

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const today = getLocalDateString();
// Pages without the search form (login, register, about, details) have no
// check-in/check-out inputs: skip instead of crashing the rest of this file.
if (checkInInput) checkInInput.min = today;
if (checkOutInput) checkOutInput.min = today;

checkInInput?.addEventListener("change", () => {
  checkOutInput.min = checkInInput.value || today;
  if (checkOutInput.value && checkOutInput.value <= checkInInput.value) {
    checkOutInput.value = "";
  }
});

function showError(fieldId, message) {
  const el = document.getElementById(`${fieldId}-error`);
  if (el) el.textContent = message;
}

function clearErrors() {
  ["destination", "check-in", "check-out", "guests"].forEach((id) => showError(id, ""));
  formMessage.textContent = "";
}

searchForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors();

  const destination = destinationInput.value.trim();
  const checkIn = checkInInput.value;
  const checkOut = checkOutInput.value;
  const guests = Number(guestsInput.value);
  let isValid = true;

  if (!destination) {
    showError("destination", "Please enter a destination.");
    isValid = false;
  }
  if (!checkIn) {
    showError("check-in", "Please choose your check-in date.");
    isValid = false;
  } else if (checkIn < today) {
    showError("check-in", "Check-in cannot be in the past.");
    isValid = false;
  }
  if (!checkOut) {
    showError("check-out", "Please choose your check-out date.");
    isValid = false;
  } else if (checkIn && checkOut <= checkIn) {
    showError("check-out", "Check-out must be after check-in.");
    isValid = false;
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) {
    showError("guests", "Enter between 1 and 20 guests.");
    isValid = false;
  }

  if (!isValid) {
    formMessage.textContent = "Please correct the highlighted fields.";
    formMessage.style.color = "#d9534f";
    return;
  }

  formMessage.style.color = "#25845a";
  formMessage.textContent =
    `Demo search ready: ${destination} · ${checkIn} to ${checkOut} · ${guests} guest(s). ` +
    "Connect this form to Member 6's hotel listing to display results.";
});


// ===== Member 2: Featured Hotels + Destinations =====
// Save-to-favorites heart (visual toggle)
document.querySelectorAll(".wish-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const saved = btn.getAttribute("aria-pressed") === "true";
    btn.setAttribute("aria-pressed", String(!saved));
    btn.textContent = saved ? "♡" : "♥";
  });
});

// Clicking a destination fills the hero search box and jumps up to it
document.querySelectorAll(".dest-card").forEach((card) => {
  card.addEventListener("click", () => {
    destinationInput.value = card.dataset.destination;
    showError("destination", "");
    setTimeout(() => destinationInput.focus({ preventScroll: true }), 400);
  });
});

// Footer year
document.getElementById("current-year").textContent = new Date().getFullYear();
