/* Shared session, navigation, and theme behavior for every page. */
(() => {
  const ACCOUNT_KEY = "hotelBookingAccount";
  const SESSION_KEY = "hotelBookingSession";
  const THEME_KEY = "hotelBookingTheme";

  function readAccount() {
    try {
      const account = JSON.parse(localStorage.getItem(ACCOUNT_KEY));
      const session = localStorage.getItem(SESSION_KEY);
      return account && account.email && account.password && session === account.email
        ? account
        : null;
    } catch {
      return null;
    }
  }

  const fileName = window.location.pathname.split("/").pop() || "index.html";
  const isAuthPage = fileName === "login.html" || fileName === "register.html";
  const account = readAccount();

  if (!isAuthPage && !account) {
    const next = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    window.location.replace(`login.html?next=${encodeURIComponent(next)}`);
  }

  window.HotelBooking = window.HotelBooking || {};
  window.HotelBooking.account = account;
  const legacyFavoritesKey = "hotelBookingFavorites";
  window.HotelBooking.favoriteStorageKey = account
    ? `hotelBookingFavorites:${account.email.trim().toLowerCase()}`
    : legacyFavoritesKey;
  window.HotelBooking.storage = {
    read(key, fallback) {
      try {
        const value = JSON.parse(localStorage.getItem(key));
        return value === null ? fallback : value;
      } catch {
        return fallback;
      }
    },
    write(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
  };

  if (account) {
    try {
      const scopedKey = window.HotelBooking.favoriteStorageKey;
      if (localStorage.getItem(scopedKey) === null && localStorage.getItem(legacyFavoritesKey) !== null) {
        localStorage.setItem(scopedKey, localStorage.getItem(legacyFavoritesKey));
        localStorage.removeItem(legacyFavoritesKey);
      }
    } catch {
      // Favorites remain available for the current browser session when storage is restricted.
    }
  }

  const body = document.body;
  const themeButton = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const themeLabel = document.getElementById("theme-label");
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");

  function setTheme(theme) {
    const isDark = theme === "dark";
    body.setAttribute("data-theme", isDark ? "dark" : "light");
    if (themeIcon) themeIcon.textContent = isDark ? "☀" : "☾";
    if (themeLabel) themeLabel.textContent = isDark ? "Light" : "Dark";
    themeButton?.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  }

  let savedTheme = "light";
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || "light";
  } catch {
    // Keep the default theme when storage is unavailable.
  }
  setTheme(savedTheme);

  themeButton?.addEventListener("click", () => {
    const nextTheme = body.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch {
      // Theme still changes for the current page when storage is unavailable.
    }
  });

  function closeMenu() {
    navLinks?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    if (menuToggle) menuToggle.textContent = "☰";
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks?.classList.toggle("open") || false;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "×" : "☰";
  });

  navLinks?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  if (account) {
    navLinks?.querySelectorAll(".nav-mobile-only").forEach((item) => item.remove());
    if (navLinks && !navLinks.querySelector('[data-account-link="favorites"]')) {
      const favoritesItem = document.createElement("li");
      favoritesItem.innerHTML = '<a href="favorites.html" data-account-link="favorites">Favorites</a>';
      navLinks.append(favoritesItem);
      const bookingsItem = document.createElement("li");
      bookingsItem.innerHTML = '<a href="bookings.html" data-account-link="bookings">My bookings</a>';
      navLinks.append(bookingsItem);
      const logoutItem = document.createElement("li");
      logoutItem.className = "nav-mobile-only";
      logoutItem.innerHTML = '<a href="login.html" data-logout>Sign out</a>';
      navLinks.append(logoutItem);
    }

    const loginLink = document.querySelector(".nav-actions .login-btn");
    const registerLink = document.querySelector(".nav-actions .register-btn");
    if (loginLink) {
      loginLink.href = "bookings.html";
      loginLink.textContent = "My bookings";
      loginLink.setAttribute("aria-label", "View my bookings");
    }
    if (registerLink) {
      registerLink.href = "login.html";
      registerLink.textContent = "Sign out";
      registerLink.dataset.logout = "";
    }

    document.querySelectorAll('footer a[href="login.html"]').forEach((link) => {
      link.href = "bookings.html";
      link.textContent = "My bookings";
    });
    document.querySelectorAll('footer a[href="register.html"]').forEach((link) => {
      link.href = "favorites.html";
      link.textContent = "Favorites";
    });
  }

  document.querySelectorAll("[data-logout]").forEach((link) => {
    link.addEventListener("click", () => {
      try {
        localStorage.removeItem(SESSION_KEY);
      } catch {
        // The destination is still the login page.
      }
    });
  });

  const year = document.getElementById("current-year");
  if (year) year.textContent = new Date().getFullYear();
})();
