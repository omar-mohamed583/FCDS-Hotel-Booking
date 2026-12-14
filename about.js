(async () => {
  let hotels = [];
  try {
    hotels = await window.HotelBooking.loadHotels();
  } catch {
    console.error("Error Occurred in about.js file");
  }
  const stats = {
    hotels: hotels.length,
    cities: new Set(hotels.map((hotel) => hotel.city)).size,
    price: hotels.length ? Math.min(...hotels.map((hotel) => hotel.price)) : 0,
    rating: hotels.length ? hotels.reduce((total, hotel) => total + hotel.rating, 0) / hotels.length : 0,
  };

  document.querySelectorAll("[data-stat]").forEach((element) => {
    const value = stats[element.dataset.stat];
    element.dataset.count = String(value);
  });

  const counters = document.querySelectorAll("[data-count]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function format(element, value) {
    const decimals = Number(element.dataset.decimals || 0);
    element.textContent = (element.dataset.prefix || "") + value.toFixed(decimals) + (element.dataset.suffix || "");
  }

  function animate(element) {
    const target = Number(element.dataset.count);
    if (reduceMotion) return format(element, target);
    const start = performance.now();
    const duration = 1400;
    (function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      format(element, target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) requestAnimationFrame(tick);
    })(start);
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach((counter) => observer.observe(counter));
  } else {
    counters.forEach((counter) => format(counter, Number(counter.dataset.count)));
  }
})();
