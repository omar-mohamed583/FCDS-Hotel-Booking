import { escapeHtml } from "./hotel-data.js"
(() => {
  const { renderHotelCard, storage, loadHotels } = window.HotelBooking;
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
  const params = new URLSearchParams(window.location.search);
  const travelParams = {
    checkIn: params.get("checkIn") || "",
    checkOut: params.get("checkOut") || "",
    guests: params.get("guests") || "",
  };

  const destination = params.get("destination") || params.get("q") || "";
  searchInput.value = destination;

  let hotels;
  loadHotels().then((records) => {
    hotels = records;
    initialize();
  }).catch(() => {
    resultsCount.textContent = "Hotel listings are temporarily unavailable.";
    hotelsGrid.hidden = true;
    noResults.hidden = false;
  });

  function initialize() {

    // Build city filters from the same catalog used to render the hotel cards.
    const cities = [...new Set(hotels.map((hotel) => hotel.city))].sort((a, b) => a.localeCompare(b));
    cityFilter.innerHTML = '<option value="all">All cities</option>' + cities
      .map((city) => `<option value="${escapeHtml(city)}">${escapeHtml(city)}</option>`)
      .join("");

    function applyFilters() {
      const searchText = searchInput.value.trim().toLocaleLowerCase();
      const selectedCity = cityFilter.value;
      const minPrice = minPriceInput.value === "" ? 0 : Number(minPriceInput.value);
      const maxPrice = maxPriceInput.value === "" ? Infinity : Number(maxPriceInput.value);
      const selectedStars = starFilter.value;

      let filtered = hotels.filter((hotel) => {
        const searchable = [hotel.name, hotel.city, hotel.country, ...(hotel.amenities || [])]
          .join(" ").toLocaleLowerCase();
        return searchable.includes(searchText) &&
          (selectedCity === "all" || hotel.city === selectedCity) &&
          hotel.price >= minPrice && hotel.price <= maxPrice &&
          (selectedStars === "all" || hotel.stars === Number(selectedStars));
      });

      if (sortSelect.value === "price-low") filtered.sort((a, b) => a.price - b.price);
      if (sortSelect.value === "price-high") filtered.sort((a, b) => b.price - a.price);
      if (sortSelect.value === "rating-high") filtered.sort((a, b) => b.rating - a.rating);

      hotelsGrid.innerHTML = filtered.map((hotel) => renderHotelCard(hotel, { searchParams: travelParams })).join("");
      const count = filtered.length;
      const dateLabel = travelParams.checkIn && travelParams.checkOut
        ? ` · ${formatDate(travelParams.checkIn)} to ${formatDate(travelParams.checkOut)}`
        : "";
      const guestLabel = travelParams.guests ? ` · ${travelParams.guests} guest${travelParams.guests === "1" ? "" : "s"}` : "";
      resultsCount.textContent = `Showing ${count} of ${hotels.length} ${hotels.length === 1 ? "hotel" : "hotels"}${dateLabel}${guestLabel}`;
      noResults.hidden = count !== 0;
      hotelsGrid.hidden = count === 0;
    }

    function formatDate(value) {
      const date = new Date(`${value}T00:00:00`);
      return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
    }

    function syncSearchToUrl() {
      const next = new URLSearchParams(window.location.search);
      const value = searchInput.value.trim();
      if (value) next.set("destination", value);
      else next.delete("destination");
      const query = next.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    }

    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      syncSearchToUrl();
      applyFilters();
    });
    searchInput.addEventListener("input", applyFilters);
    cityFilter.addEventListener("change", applyFilters);
    minPriceInput.addEventListener("input", applyFilters);
    maxPriceInput.addEventListener("input", applyFilters);
    starFilter.addEventListener("change", applyFilters);
    sortSelect.addEventListener("change", applyFilters);

    function clearFilters() {
      searchInput.value = "";
      cityFilter.value = "all";
      minPriceInput.value = "";
      maxPriceInput.value = "";
      starFilter.value = "all";
      sortSelect.value = "recommended";
      syncSearchToUrl();
      applyFilters();
    }

    clearButton.addEventListener("click", clearFilters);
    resetEmptyButton.addEventListener("click", clearFilters);

    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-favorite-id]");
      if (!button) return;
      const id = String(button.dataset.favoriteId);
      const saved = storage.read(window.HotelBooking.favoriteStorageKey, []);
      const favorites = Array.isArray(saved) ? saved.map(String) : [];
      const isSaved = favorites.includes(id);
      const next = isSaved ? favorites.filter((favorite) => favorite !== id) : [...favorites, id];
      if (!storage.write(window.HotelBooking.favoriteStorageKey, next)) return;
      button.setAttribute("aria-pressed", String(!isSaved));
      const name = button.closest(".hotel-card").querySelector("h3").textContent;
      button.setAttribute("aria-label", `${isSaved ? "Save" : "Remove"} ${name} ${isSaved ? "to" : "from"} favorites`);
      button.textContent = isSaved ? "♡" : "♥";
    });

    applyFilters();
  }
})();
