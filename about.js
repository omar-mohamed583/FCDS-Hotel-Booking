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


const yearEl = document.getElementById("current-year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Count the numbers up once, when the stats band scrolls into view
const counters = document.querySelectorAll("[data-count]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function format(el, value) {
  const decimals = Number(el.dataset.decimals || 0);
  el.textContent = value.toFixed(decimals) + (el.dataset.suffix || "");
}

function animate(el) {
  const target = Number(el.dataset.count);
  if (reduceMotion) return format(el, target);
  const start = performance.now();
  const duration = 1400;
  (function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    format(el, target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}

if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.4 });
  counters.forEach((c) => io.observe(c));
} else {
  counters.forEach((c) => format(c, Number(c.dataset.count)));
}
