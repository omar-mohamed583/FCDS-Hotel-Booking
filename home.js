import { escapeHtml } from "./hotel-data.js";

(async () => {
  const { renderHotelCard, storage, loadHotels } = window.HotelBooking;
  const featuredGrid = document.querySelector("#hotels .hotel-grid");
  const destinationGrid = document.querySelector(".dest-grid");
  const searchForm = document.getElementById("search-form");
  const destinationInput = document.getElementById("destination");
  const checkInInput = document.getElementById("check-in");
  const checkOutInput = document.getElementById("check-out");
  const guestsInput = document.getElementById("guests");
  const formMessage = document.getElementById("form-message");

  let hotels;
  try {
    hotels = await loadHotels();
  } catch {
    featuredGrid.innerHTML = "<p>Hotels are temporarily unavailable. Please try again.</p>";
    destinationGrid.innerHTML = "";
    return;
  }

  const today = new Date();
  const toDateInput = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const todayValue = toDateInput(today);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  checkInInput.min = todayValue;
  checkOutInput.min = todayValue;
  checkInInput.value = todayValue;
  checkOutInput.value = toDateInput(tomorrow);

  checkInInput.addEventListener("change", () => {
    checkOutInput.min = checkInInput.value || todayValue;
    if (checkOutInput.value && checkOutInput.value <= checkInInput.value) {
      checkOutInput.value = "";
    }
    showError("check-in", "");
  });
  destinationInput.addEventListener("input", () => showError("destination", ""));
  checkOutInput.addEventListener("change", () => showError("check-out", ""));
  guestsInput.addEventListener("input", () => showError("guests", ""));

  function showError(id, message) {
    const error = document.getElementById(`${id}-error`);
    if (error) error.textContent = message;
    const input = document.getElementById(id);
    input?.setAttribute("aria-invalid", String(Boolean(message)));
  }

  function clearErrors() {
    ["destination", "check-in", "check-out", "guests"].forEach((id) => showError(id, ""));
    formMessage.textContent = "";
  }

  featuredGrid.innerHTML = hotels.slice(0, 3).map((hotel) => renderHotelCard(hotel)).join("");

  const destinationImages = {
    Alexandria: "images/dest-alexandria.jpg",
    Cairo: "images/dest-cairo.jpg",
    Hurghada: "images/hotel-3.jpg",
  };
  const destinations = [...new Set(hotels.map((hotel) => hotel.city))];
  destinationGrid.innerHTML = destinations.map((city) => {
    const count = hotels.filter((hotel) => hotel.city === city).length;
    const image = destinationImages[city] || hotels.find((hotel) => hotel.city === city)?.image;
    return `
      <a class="dest-card" href="hotels.html?destination=${encodeURIComponent(city)}">
        <img src="${escapeHtml(image)}" width="282" height="360" alt="${escapeHtml(city)}" loading="lazy">
        <div class="dest-overlay"><h3>${escapeHtml(city)}</h3><span>${count} ${count === 1 ? "hotel" : "hotels"}</span></div>
      </a>`;
  }).join("");

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-favorite-id]");
    if (!button) return;

    const id = String(button.dataset.favoriteId);
    const saved = storage.read(window.HotelBooking.favoriteStorageKey, []);
    const favorites = Array.isArray(saved) ? saved.map(String) : [];
    const isSaved = favorites.includes(id);
    const next = isSaved ? favorites.filter((favorite) => favorite !== id) : [...favorites, id];
    if (!storage.write(window.HotelBooking.favoriteStorageKey, next)) {
      formMessage.textContent = "Favorites could not be saved in this browser.";
      return;
    }
    button.setAttribute("aria-pressed", String(!isSaved));
    button.setAttribute("aria-label", `${isSaved ? "Save" : "Remove"} ${button.closest(".hotel-card").querySelector("h3").textContent} ${isSaved ? "to" : "from"} favorites`);
    button.textContent = isSaved ? "♡" : "♥";
  });

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();

    const destination = destinationInput.value.trim();
    const checkIn = checkInInput.value;
    const checkOut = checkOutInput.value;
    const guests = Number(guestsInput.value);
    let valid = true;

    if (!destination) {
      showError("destination", "Enter a destination.");
      valid = false;
    }
    if (!checkIn || checkIn < todayValue) {
      showError("check-in", checkIn ? "Check-in cannot be in the past." : "Choose a check-in date.");
      valid = false;
    }
    if (!checkOut || (checkIn && checkOut <= checkIn)) {
      showError("check-out", checkOut ? "Check-out must be after check-in." : "Choose a check-out date.");
      valid = false;
    }
    if (!Number.isInteger(guests) || guests < 1 || guests > 5) {
      showError("guests", "Enter between 1 and 5 guests.");
      valid = false;
    }

    if (!valid) {
      formMessage.textContent = "Please correct the highlighted fields.";
      formMessage.style.color = "#d9534f";
      return;
    }

    const params = new URLSearchParams({ destination, checkIn, checkOut, guests: String(guests) });
    window.location.href = `hotels.html?${params}`;
  });
})();
