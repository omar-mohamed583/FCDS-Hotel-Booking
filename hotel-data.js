/*
 * Hotel catalog adapter.
 * Replace this array with API results that use the same fields and the home,
 * listing, favorites, and details pages will render them without other changes.
 */
window.HotelBooking = window.HotelBooking || {};
window.HotelBooking.hotels = [
  {
    id: 1,
    name: "Crowne Plaza Alexandria Mirage",
    city: "Alexandria",
    country: "Egypt",
    price: 120,
    cancellationHours: 48,
    stars: 5,
    rating: 4.9,
    reviewsCount: 312,
    amenities: ["Sea view", "Pool", "Breakfast", "Wi-Fi"],
    image: "images/hotel-1.jpg",
    badge: "Top Rated",
    gallery: [
      { src: "images/hotel-1.jpg", alt: "Crowne Plaza Alexandria Mirage" },
      { src: "images/dest-alexandria.jpg", alt: "Alexandria seafront" },
      { src: "images/hotel-3.jpg", alt: "Hotel pool and beach" },
    ],
    description:
      "Set on the Mediterranean coast, this comfortable stay is close to Alexandria's seafront and city centre. Bright rooms, sea views, and breakfast make it a relaxed base for exploring the city.",
    facts: [
      "Check-in from 2:00 PM",
      "Check-out until 12:00 PM",
      "Free cancellation up to 48 hours before arrival",
    ],
    facilities: [
      "Sea view", "Outdoor pool", "Free breakfast", "Free Wi-Fi",
      "Gym", "Free parking", "Air conditioning", "24-hour reception",
    ],
    rooms: [
      { name: "Standard Room", price: 120, description: "1 double bed · 28 m²", capacity: 2, includes: "Breakfast, Wi-Fi, city view" },
      { name: "Deluxe Sea View", price: 155, description: "1 king bed · 34 m²", capacity: 3, includes: "Breakfast, Wi-Fi, sea view, balcony" },
      { name: "Family Suite", price: 230, description: "2 bedrooms · 55 m²", capacity: 5, includes: "Breakfast, Wi-Fi, sea view, pool access" },
    ],
    guestReviews: [
      { name: "Sara Mahmoud", rating: 5, text: "Waking up to the sea was perfect. The staff were friendly and breakfast was great." },
      { name: "Omar Khaled", rating: 5, text: "Clean rooms and a very quiet floor. The pool was the best part of our trip." },
      { name: "Laura Bennett", rating: 4, text: "Great location and a comfortable bed. Check-in was a little slow but everything else was good." },
    ],
  },
  {
    id: 2,
    name: "JW Marriott Hotel Cairo",
    city: "Cairo",
    country: "Egypt",
    price: 95,
    cancellationHours: 24,
    stars: 5,
    rating: 4.7,
    reviewsCount: 528,
    amenities: ["City view", "Spa", "Wi-Fi", "Pool"],
    image: "images/hotel-2.jpg",
    badge: "Best Value",
    gallery: [
      { src: "images/hotel-2.jpg", alt: "JW Marriott Hotel Cairo" },
      { src: "images/dest-cairo.jpg", alt: "Cairo city view" },
      { src: "images/hotel-1.jpg", alt: "Hotel guest room" },
    ],
    description:
      "A full-service city stay with comfortable rooms and easy access to Cairo's business and cultural districts. Unwind at the spa after a day in the city.",
    facts: ["Check-in from 3:00 PM", "Check-out until 12:00 PM", "Free cancellation up to 24 hours before arrival"],
    facilities: ["City view", "Spa", "Free Wi-Fi", "Swimming pool", "Fitness centre", "Restaurant", "Air conditioning", "24-hour reception"],
    rooms: [
      { name: "Deluxe Room", price: 95, description: "1 king bed · 32 m²", capacity: 2, includes: "Wi-Fi, city view, tea and coffee" },
      { name: "Executive Room", price: 145, description: "1 king bed · 38 m²", capacity: 3, includes: "Wi-Fi, lounge access, breakfast" },
      { name: "Family Suite", price: 220, description: "2 bedrooms · 62 m²", capacity: 5, includes: "Wi-Fi, lounge access, breakfast" },
    ],
    guestReviews: [
      { name: "Mariam Adel", rating: 5, text: "A calm, comfortable hotel with helpful staff and a great breakfast." },
      { name: "Youssef Nabil", rating: 5, text: "The room was spacious and the spa was a welcome break after sightseeing." },
      { name: "Nour Hassan", rating: 4, text: "Good location and service. I would happily stay here again." },
    ],
  },
  {
    id: 3,
    name: "Steigenberger ALDAU Beach Hotel",
    city: "Hurghada",
    country: "Egypt",
    price: 140,
    cancellationHours: 48,
    stars: 5,
    rating: 4.8,
    reviewsCount: 204,
    amenities: ["Private beach", "Pool", "Gym", "Breakfast"],
    image: "images/hotel-3.jpg",
    badge: "Featured",
    gallery: [
      { src: "images/hotel-3.jpg", alt: "Steigenberger ALDAU Beach Hotel" },
      { src: "images/dest-sharm.jpg", alt: "Red Sea coast" },
      { src: "images/hotel-1.jpg", alt: "Hotel guest room" },
    ],
    description:
      "A beachfront resort for a restful Red Sea escapeHtml, with pools, a private beach, and room options for couples and families.",
    facts: ["Check-in from 2:00 PM", "Check-out until 12:00 PM", "Free cancellation up to 48 hours before arrival"],
    facilities: ["Private beach", "Outdoor pool", "Gym", "Breakfast", "Free Wi-Fi", "Water sports", "Restaurant", "24-hour reception"],
    rooms: [
      { name: "Superior Room", price: 140, description: "1 king bed · 36 m²", capacity: 2, includes: "Breakfast, Wi-Fi, garden view" },
      { name: "Sea View Room", price: 185, description: "1 king bed · 40 m²", capacity: 3, includes: "Breakfast, Wi-Fi, sea view, balcony" },
      { name: "Family Suite", price: 260, description: "2 bedrooms · 68 m²", capacity: 5, includes: "Breakfast, Wi-Fi, sea view, pool access" },
    ],
    guestReviews: [
      { name: "Hana Samir", rating: 5, text: "Beautiful beach, lots to do, and a room that was perfect for our family." },
      { name: "Karim Fathy", rating: 5, text: "The staff were welcoming and the pool area was spotless." },
      { name: "Dina Mostafa", rating: 4, text: "A relaxing stay with great food and easy beach access." },
    ],
  },
];

// All page scripts await this method. When an API is available, keep the
// renderers and replace this method's return value with the fetched records.
window.HotelBooking.loadHotels = async () => window.HotelBooking.hotels;

export const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
})[character]);

window.HotelBooking.renderHotelCard = (hotel, options = {}) => {
  const savedFavorites = window.HotelBooking.storage?.read(window.HotelBooking.favoriteStorageKey, []) || [];
  const favorites = Array.isArray(savedFavorites) ? savedFavorites.map(String) : [];
  const isFavorite = favorites.includes(String(hotel.id));
  const searchParams = new URLSearchParams(options.searchParams || {});
  [...searchParams.entries()].forEach(([key, value]) => { if (!value) searchParams.delete(key); });
  const query = searchParams.toString();
  const detailsUrl = `hotel-details.html?id=${encodeURIComponent(hotel.id)}${query ? `&${query}` : ""}`;
  const favoriteButton = options.showFavorite === false ? "" : `
    <button class="wish-btn" type="button" data-favorite-id="${escapeHtml(hotel.id)}"
      aria-pressed="${isFavorite}" aria-label="${isFavorite ? "Remove" : "Save"} ${escapeHtml(hotel.name)} ${isFavorite ? "from" : "to"} favorites">
      ${isFavorite ? "♥" : "♡"}
    </button>`;

  return `
    <article class="hotel-card">
      <div class="hotel-card-media">
        <img src="${escapeHtml(hotel.image)}" alt="${escapeHtml(hotel.name)}" width="384" height="240" loading="lazy">
        <span class="hotel-badge">${escapeHtml(hotel.badge || "Featured")}</span>
        ${favoriteButton}
      </div>
      <div class="hotel-card-body">
        <span class="hotel-location">⌖ ${escapeHtml(hotel.city)}, ${escapeHtml(hotel.country)}</span>
        <h3>${escapeHtml(hotel.name)}</h3>
        <div class="hotel-rating">
          <span class="stars" aria-label="${escapeHtml(hotel.stars)} star hotel">★</span>
          <strong>${escapeHtml(hotel.rating)}</strong>
          <span>(${escapeHtml(hotel.reviewsCount)} reviews)</span>
        </div>
        <p class="hotel-amenities">${(hotel.amenities || []).map(escapeHtml).join(" · ")}</p>
        <div class="hotel-card-footer">
          <div class="hotel-price"><strong>$${escapeHtml(hotel.price)}</strong> <span>/ night</span></div>
          <a class="hotel-link" href="${detailsUrl}">View Details →</a>
        </div>
      </div>
    </article>`;
};
