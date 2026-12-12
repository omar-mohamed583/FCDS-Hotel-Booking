/* MEMBER 6 — HOTEL DATA, SEARCH, FILTERS AND SORTING */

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

// Demo data based on the three hotels already shown on index.html.
// Star counts are sample values and can be adjusted if the team has confirmed data.
const hotels = [
  {
    id: 1,
    name: "Crowne Plaza Alexandria Mirage",
    city: "Alexandria",
    country: "Egypt",
    price: 120,
    stars: 5,
    rating: 4.9,
    reviews: 312,
    amenities: "Sea view · Pool · Breakfast",
    image: "images/hotel-1.jpg",
    badge: "Top Rated"
  },
  {
    id: 2,
    name: "JW Marriott Hotel Cairo",
    city: "Cairo",
    country: "Egypt",
    price: 95,
    stars: 5,
    rating: 4.7,
    reviews: 528,
    amenities: "City view · Spa · Wi-Fi",
    image: "images/hotel-2.jpg",
    badge: "Best Value"
  },
  {
    id: 3,
    name: "Steigenberger ALDAU Beach Hotel",
    city: "Hurghada",
    country: "Egypt",
    price: 140,
    stars: 5,
    rating: 4.8,
    reviews: 204,
    amenities: "Private beach · Pool · Gym",
    image: "images/hotel-3.jpg",
    badge: "Featured"
  }
];

// Get the HTML elements that the JavaScript will control.
const hotelsGrid = document.getElementById("hotels-grid");
const searchForm = document.getElementById("hotel-search-form");
const searchInput = document.getElementById("hotel-search-input");
const cityFilter = document.getElementById("city-filter");
const minPriceInput = document.getElementById("min-price");
const maxPriceInput = document.getElementById("max-price");
const starFilter = document.getElementById("star-filter");
const sortSelect = document.getElementById("sort-by");
const clearButton = document.getElementById("clear-filters");
const resetEmptyButton = document.getElementById("reset-from-empty");
const resultsCount = document.getElementById("results-count");
const noResults = document.getElementById("no-results");

// Display the hotels received after search and filtering.
function displayHotels(hotelList) {
  hotelsGrid.innerHTML = hotelList.map((hotel) => `
    <article class="hotel-card">
      <div class="hotel-card-media">
        <img src="${hotel.image}" alt="${hotel.name}" width="384" height="240" loading="lazy">
        <span class="hotel-badge">${hotel.badge}</span>
      </div>
      <div class="hotel-card-body">
        <span class="hotel-location">⌖ ${hotel.city}, ${hotel.country}</span>
        <h3>${hotel.name}</h3>
        <div class="hotel-rating">
          <span class="stars" aria-label="${hotel.stars} stars">${"★".repeat(hotel.stars)}</span>
          <strong>${hotel.rating}</strong>
          <span>(${hotel.reviews} reviews)</span>
        </div>
        <p class="hotel-amenities">${hotel.amenities}</p>
        <div class="hotel-card-footer">
          <div class="hotel-price"><strong>$${hotel.price}</strong> <span>/ night</span></div>
          <a class="hotel-link" href="hotel-details.html?id=${hotel.id}">View Details →</a>
        </div>
      </div>
    </article>
  `).join("");

  resultsCount.textContent = `Showing ${hotelList.length} of ${hotels.length} hotels`;
  noResults.hidden = hotelList.length !== 0;
  hotelsGrid.hidden = hotelList.length === 0;
}

// Apply all selected filters together, then apply the selected sorting method.
function applyFilters() {
  const searchText = searchInput.value.trim().toLowerCase();
  const selectedCity = cityFilter.value;
  const minPrice = minPriceInput.value === "" ? 0 : Number(minPriceInput.value);
  const maxPrice = maxPriceInput.value === "" ? Infinity : Number(maxPriceInput.value);
  const selectedStars = starFilter.value;

  let filteredHotels = hotels.filter((hotel) => {
    const matchesSearch = hotel.name.toLowerCase().includes(searchText) ||
      hotel.city.toLowerCase().includes(searchText);
    const matchesCity = selectedCity === "all" || hotel.city === selectedCity;
    const matchesMinPrice = hotel.price >= minPrice;
    const matchesMaxPrice = hotel.price <= maxPrice;
    const matchesStars = selectedStars === "all" || hotel.stars === Number(selectedStars);

    return matchesSearch && matchesCity && matchesMinPrice && matchesMaxPrice && matchesStars;
  });

  if (sortSelect.value === "price-low") {
    filteredHotels.sort((a, b) => a.price - b.price);
  } else if (sortSelect.value === "price-high") {
    filteredHotels.sort((a, b) => b.price - a.price);
  } else if (sortSelect.value === "rating-high") {
    filteredHotels.sort((a, b) => b.rating - a.rating);
  }

  displayHotels(filteredHotels);
}

// Search form: prevent page reload and update the results.
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  applyFilters();
});

// Update results immediately when a filter or sort option changes.
cityFilter.addEventListener("change", applyFilters);
minPriceInput.addEventListener("input", applyFilters);
maxPriceInput.addEventListener("input", applyFilters);
starFilter.addEventListener("change", applyFilters);
sortSelect.addEventListener("change", applyFilters);
searchInput.addEventListener("input", applyFilters);

// Reset all controls to their default values.
function clearFilters() {
  searchInput.value = "";
  cityFilter.value = "all";
  minPriceInput.value = "";
  maxPriceInput.value = "";
  starFilter.value = "all";
  sortSelect.value = "recommended";
  applyFilters();
}

clearButton.addEventListener("click", clearFilters);
resetEmptyButton.addEventListener("click", clearFilters);

// Theme switcher, using the same theme attributes and button IDs as the shared site.
const themeButton = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const themeLabel = document.getElementById("theme-label");

themeButton.addEventListener("click", () => {
  const isDark = document.body.getAttribute("data-theme") === "dark";
  const nextTheme = isDark ? "light" : "dark";
  document.body.setAttribute("data-theme", nextTheme);
  themeIcon.textContent = isDark ? "☾" : "☀";
  themeLabel.textContent = isDark ? "Dark" : "Light";
  themeButton.setAttribute("aria-label", isDark ? "Switch to dark mode" : "Switch to light mode");
});

// Mobile navigation, matching the shared site's navigation classes.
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

// If the landing page sends a destination in the URL, use it as the initial search.
const pageParams = new URLSearchParams(window.location.search);
const destinationFromHome = pageParams.get("destination");
if (destinationFromHome) {
  searchInput.value = destinationFromHome;
}

// Footer year and first display.
document.getElementById("current-year").textContent = new Date().getFullYear();
applyFilters();
