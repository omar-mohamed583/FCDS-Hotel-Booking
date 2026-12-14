import { escapeHtml } from "./hotel-data.js";

(async () => {
  const { loadHotels, storage } = window.HotelBooking;
  const params = new URLSearchParams(window.location.search);
  const detailsPage = document.querySelector(".details-page");
  let hotels;
  try {
    hotels = await loadHotels();
  } catch {
    detailsPage.innerHTML = '<div class="section-container"><h1>Hotel information is unavailable</h1><p>Please try again later.</p></div>';
    return;
  }
  const hotel = hotels.find((item) => String(item.id) === params.get("id"));

  if (!hotel) {
    detailsPage.innerHTML = `
      <div class="section-container no-hotel-message">
        <h1>Hotel not found</h1>
        <p>This hotel may have been removed from the catalog.</p>
        <a class="explore-btn" href="hotels.html">Browse hotels</a>
      </div>`;
    document.title = "Hotel not found | HotelBooking";
    return;
  }

  const rooms = hotel.rooms || [];
  const bookingForm = document.getElementById("booking-form");
  const roomSelect = document.getElementById("book-room");
  const checkInInput = document.getElementById("book-check-in");
  const checkOutInput = document.getElementById("book-check-out");
  const guestsInput = document.getElementById("book-guests");
  const bookingMessage = document.getElementById("book-message");
  const summaryRate = document.getElementById("summary-rate");
  const summaryNights = document.getElementById("summary-nights");
  const summaryTotal = document.getElementById("summary-total");
  const submitButton = bookingForm.querySelector('[type="submit"]');

  function stars(rating) {
    const whole = Math.floor(rating);
    return "★".repeat(whole) + "☆".repeat(Math.max(0, 5 - whole));
  }

  document.title = `${hotel.name} | HotelBooking`;
  document.querySelector(".breadcrumb [aria-current='page']").textContent = hotel.name;
  document.querySelector(".details-header h1").textContent = hotel.name;
  document.querySelector(".details-header .hotel-location").textContent = `⌖ ${hotel.city}, ${hotel.country}`;
  const headerRating = document.querySelector(".details-header .hotel-rating");
  headerRating.innerHTML = `<span class="stars" aria-label="${escapeHtml(hotel.stars)} star hotel">${stars(hotel.stars)}</span><strong>${escapeHtml(hotel.rating)}</strong><span>(${escapeHtml(hotel.reviewsCount)} reviews)</span>`;
  document.querySelector(".header-price strong").textContent = `$${hotel.price}`;

  document.querySelector(".gallery").innerHTML = hotel.gallery.map((photo, index) => `
    <figure class="gallery-item ${index === 0 ? "gallery-main" : ""}">
      <img src="${escapeHtml(photo.src)}" width="384" height="240" alt="${escapeHtml(photo.alt)}" ${index ? 'loading="lazy"' : ""}>
    </figure>`).join("");

  const description = document.querySelector("#about-hotel > p");
  description.textContent = hotel.description;
  const facts = document.querySelector("#about-hotel .hotel-facts");
  facts.innerHTML = (hotel.facts || []).map((fact) => `<span>${escapeHtml(fact)}</span>`).join("");
  document.querySelector("#amenities .amenities-list").innerHTML = (hotel.facilities || hotel.amenities || [])
    .map((amenity) => `<li><span class="amenity-icon" aria-hidden="true">✓</span>${escapeHtml(amenity)}</li>`).join("");

  document.querySelector("#rooms .room-list").innerHTML = rooms.map((room) => `
    <article class="room-card">
      <div class="room-info">
        <h3>${escapeHtml(room.name)}</h3>
        <p>${escapeHtml(room.description)} · up to ${escapeHtml(room.capacity)} guests</p>
        <p class="room-includes">Includes: ${escapeHtml(room.includes)}</p>
      </div>
      <div class="room-price"><strong>$${escapeHtml(room.price)}</strong> <span>/ night</span></div>
    </article>`).join("");

  const reviewList = hotel.guestReviews || [];
  document.querySelector(".reviews-summary").innerHTML = `<span class="stars">★</span> <strong>${escapeHtml(hotel.rating)}</strong> out of 5 from ${escapeHtml(hotel.reviewsCount)} guests`;
  document.querySelector(".review-list").innerHTML = reviewList.map((review) => `
    <article class="review-card">
      <div class="review-head">
        <span class="avatar" aria-hidden="true">${escapeHtml(review.name.slice(0, 1).toUpperCase())}</span>
        <div><h3>${escapeHtml(review.name)}</h3><span class="stars" aria-label="${escapeHtml(review.rating)} out of 5">${stars(review.rating)}</span></div>
      </div>
      <p>${escapeHtml(review.text)}</p>
    </article>`).join("");

  roomSelect.innerHTML = rooms.map((room, index) =>
    `<option value="${index}">${escapeHtml(room.name)} · $${escapeHtml(room.price)}</option>`).join("");

  const dateValue = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const today = dateValue(new Date());
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = dateValue(tomorrowDate);
  checkInInput.min = today;
  checkOutInput.min = today;
  checkInInput.value = params.get("checkIn") || today;
  checkOutInput.value = params.get("checkOut") || tomorrow;
  checkOutInput.min = checkInInput.value || today;

  const requestedGuests = Number(params.get("guests")) || 2;
  const matchingRoom = rooms.findIndex((room) => room.capacity >= requestedGuests);
  if (matchingRoom >= 0) roomSelect.value = String(matchingRoom);
  const selectedRoom = () => rooms[Number(roomSelect.value)] || rooms[0];
  guestsInput.max = String(selectedRoom()?.capacity || 5);
  guestsInput.value = String(Math.min(requestedGuests, Number(guestsInput.max)));

  function nightCount() {
    if (!checkInInput.value || !checkOutInput.value) return 0;
    const checkIn = new Date(`${checkInInput.value}T00:00:00`);
    const checkOut = new Date(`${checkOutInput.value}T00:00:00`);
    return Math.max(0, Math.round((checkOut - checkIn) / 86400000));
  }

  function updateSummary() {
    const room = selectedRoom();
    const nights = nightCount();
    const rate = Number(room?.price || 0);
    summaryRate.textContent = `$${rate}`;
    summaryNights.textContent = String(nights);
    summaryTotal.textContent = `$${rate * nights}`;
  }

  function setError(id, message) {
    const target = document.getElementById(`${id}-error`);
    if (target) target.textContent = message;
    document.getElementById(id)?.setAttribute("aria-invalid", String(Boolean(message)));
  }

  checkInInput.addEventListener("change", () => {
    checkOutInput.min = checkInInput.value || today;
    if (checkOutInput.value && checkOutInput.value <= checkInInput.value) checkOutInput.value = "";
    setError("book-check-in", "");
    updateSummary();
  });
  checkOutInput.addEventListener("change", () => {
    setError("book-check-out", "");
    updateSummary();
  });
  guestsInput.addEventListener("input", () => setError("book-guests", ""));
  roomSelect.addEventListener("change", () => {
    guestsInput.max = String(selectedRoom()?.capacity || 5);
    if (Number(guestsInput.value) > Number(guestsInput.max)) guestsInput.value = guestsInput.max;
    setError("book-guests", "");
    updateSummary();
  });
  function allowAnotherBooking() {
    submitButton.disabled = false;
    if (bookingMessage.textContent.startsWith("Demo booking saved")) bookingMessage.textContent = "";
  }
  bookingForm.addEventListener("input", allowAnotherBooking);
  bookingForm.addEventListener("change", allowAnotherBooking);

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    ["book-check-in", "book-check-out", "book-guests"].forEach((id) => setError(id, ""));
    bookingMessage.classList.remove("is-error");
    bookingMessage.textContent = "";

    const room = selectedRoom();
    const guests = Number(guestsInput.value);
    let valid = true;
    if (!checkInInput.value || checkInInput.value < today) {
      setError("book-check-in", checkInInput.value ? "Check-in cannot be in the past." : "Choose a check-in date.");
      valid = false;
    }
    if (!checkOutInput.value || checkOutInput.value <= checkInInput.value) {
      setError("book-check-out", checkOutInput.value ? "Check-out must be after check-in." : "Choose a check-out date.");
      valid = false;
    }
    if (!Number.isInteger(guests) || guests < 1 || guests > room.capacity) {
      setError("book-guests", `This room accepts 1 to ${room.capacity} guests.`);
      valid = false;
    }
    if (!valid) {
      bookingMessage.classList.add("is-error");
      bookingMessage.textContent = "Please correct the highlighted fields.";
      return;
    }

    const bookings = storage.read("hotelBookingBookings", []);
    if (!Array.isArray(bookings)) {
      bookingMessage.classList.add("is-error");
      bookingMessage.textContent = "Your booking could not be saved. Please reload and try again.";
      return;
    }
    const booking = {
      reference: `HB${Date.now().toString(36).toUpperCase()}`,
      hotelId: String(hotel.id),
      hotelName: hotel.name,
      city: hotel.city,
      image: hotel.image,
      roomName: room.name,
      rate: room.price,
      checkIn: checkInInput.value,
      checkOut: checkOutInput.value,
      guests,
      nights: nightCount(),
      total: room.price * nightCount(),
      email: window.HotelBooking.account?.email || "",
      status: "Saved",
      cancellationDeadline: new Date(`${checkInInput.value}T00:00:00`).getTime() - (Number(hotel.cancellationHours) || 0) * 60 * 60 * 1000,
      createdAt: new Date().toISOString(),
    };

    if (!storage.write("hotelBookingBookings", [booking, ...bookings])) {
      bookingMessage.classList.add("is-error");
      bookingMessage.textContent = "Your booking could not be saved in this browser.";
      return;
    }
    submitButton.disabled = true;
    bookingMessage.innerHTML = `Demo booking saved in this browser. Reference: <strong>${escapeHtml(booking.reference)}</strong>. <a href="bookings.html">View your bookings</a>.`;
  });

  updateSummary();
})();
