(async () => {
  const { renderHotelCard, storage, loadHotels } = window.HotelBooking;
  const grid = document.getElementById("favorites-grid");
  const empty = document.getElementById("favorites-empty");
  let hotels = [];
  try {
    hotels = await loadHotels();
  } catch {
    empty.hidden = false;
    empty.querySelector("h2").textContent = "Favorites are temporarily unavailable";
    empty.querySelector("p").textContent = "Please try again later.";
    return;
  }

  function render() {
    const saved = storage.read(window.HotelBooking.favoriteStorageKey, []);
    const ids = Array.isArray(saved) ? saved.map(String) : [];
    const favorites = hotels.filter((hotel) => ids.includes(String(hotel.id)));
    grid.innerHTML = favorites.map((hotel) => renderHotelCard(hotel)).join("");
    empty.hidden = favorites.length !== 0;
    grid.hidden = favorites.length === 0;
  }

  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-favorite-id]");
    if (!button) return;
    const id = String(button.dataset.favoriteId);
    const saved = storage.read(window.HotelBooking.favoriteStorageKey, []);
    const favorites = Array.isArray(saved) ? saved : [];
    if (storage.write(window.HotelBooking.favoriteStorageKey, favorites.filter((favorite) => String(favorite) !== id))) render();
  });

  render();
})();
