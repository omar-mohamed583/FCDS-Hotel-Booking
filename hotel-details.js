/* Hotel details page: booking panel price and validation (demo only) */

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
const bookingForm = document.getElementById("booking-form");
const roomSelect = document.getElementById("book-room");
const bookCheckIn = document.getElementById("book-check-in");
const bookCheckOut = document.getElementById("book-check-out");
const bookGuests = document.getElementById("book-guests");
const bookMessage = document.getElementById("book-message");
const summaryRate = document.getElementById("summary-rate");
const summaryNights = document.getElementById("summary-nights");
const summaryTotal = document.getElementById("summary-total");

function toLocalDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function countNights() {
  if (!bookCheckIn.value || !bookCheckOut.value) return 0;
  const start = new Date(bookCheckIn.value);
  const end = new Date(bookCheckOut.value);
  const nights = Math.round((end - start) / 86400000);
  return nights > 0 ? nights : 0;
}

function updateSummary() {
  const rate = Number(roomSelect.value);
  const nights = countNights();
  summaryRate.textContent = `$${rate}`;
  summaryNights.textContent = nights;
  summaryTotal.textContent = `$${rate * nights}`;
}

function setError(id, message) {
  document.getElementById(`${id}-error`).textContent = message;
}

const todayString = toLocalDate(new Date());
bookCheckIn.min = todayString;
bookCheckOut.min = todayString;

// Default stay: today, 2 nights
const defaultOut = new Date();
defaultOut.setDate(defaultOut.getDate() + 2);
bookCheckIn.value = todayString;
bookCheckOut.value = toLocalDate(defaultOut);
bookCheckOut.min = todayString;

bookCheckIn.addEventListener("change", () => {
  bookCheckOut.min = bookCheckIn.value || todayString;
  if (bookCheckOut.value && bookCheckOut.value <= bookCheckIn.value) {
    bookCheckOut.value = "";
  }
  updateSummary();
});
bookCheckOut.addEventListener("change", updateSummary);
roomSelect.addEventListener("change", updateSummary);

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  ["book-check-in", "book-check-out", "book-guests"].forEach((id) => setError(id, ""));
  bookMessage.textContent = "";
  let valid = true;

  if (!bookCheckIn.value) {
    setError("book-check-in", "Please choose your check-in date.");
    valid = false;
  } else if (bookCheckIn.value < todayString) {
    setError("book-check-in", "Check-in cannot be in the past.");
    valid = false;
  }
  if (!bookCheckOut.value) {
    setError("book-check-out", "Please choose your check-out date.");
    valid = false;
  } else if (bookCheckIn.value && bookCheckOut.value <= bookCheckIn.value) {
    setError("book-check-out", "Check-out must be after check-in.");
    valid = false;
  }
  const guests = Number(bookGuests.value);
  if (!Number.isInteger(guests) || guests < 1 || guests > 5) {
    setError("book-guests", "Enter between 1 and 5 guests.");
    valid = false;
  }

  bookMessage.classList.toggle("is-error", !valid);
  if (!valid) {
    bookMessage.textContent = "Please correct the highlighted fields.";
    return;
  }
  bookMessage.textContent = `Demo booking: ${countNights()} night(s), total ${summaryTotal.textContent}.`;
});

// script.js stops before it reaches the footer year on this page, so set it here
document.getElementById("current-year").textContent = new Date().getFullYear();
updateSummary();
