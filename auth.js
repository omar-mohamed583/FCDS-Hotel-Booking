/* Client-side demo accounts and form validation. */
(() => {
  const nextTarget = new URLSearchParams(window.location.search).get("next");
  function getSafeNext() {
    if (!nextTarget) return "index.html";
    try {
      const target = new URL(nextTarget, window.location.href);
      const destination = target.pathname.split("/").pop();
      if (target.origin === window.location.origin && !["login.html", "register.html"].includes(destination)) {
        return target.href;
      }
    } catch {
      // Fall back to the home page for malformed return URLs.
    }
    return "index.html";
  }

  if (window.HotelBooking?.account) {
    window.location.replace(getSafeNext());
    return;
  }

  document.querySelectorAll(".auth-alt a").forEach((link) => {
    if (nextTarget) {
      const target = new URL(link.href);
      target.searchParams.set("next", nextTarget);
      link.href = target.href;
    }
  });

  document.querySelectorAll(".show-pass").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.target);
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.textContent = show ? "Hide" : "Show";
      btn.setAttribute("aria-pressed", String(show));
    });
  });

  const value = (id) => document.getElementById(id).value;

  // Each rule returns an error message, or "" when the field is fine
  const rules = {
    name: () =>
      value("name").trim().length >= 3
        ? ""
        : "Enter your full name (at least 3 letters).",
    email: () =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email").trim())
        ? ""
        : "Enter a valid email, like name@example.com.",
    phone: () =>
      /^01[0125]\d{8}$/.test(value("phone").trim())
        ? ""
        : "Enter an 11-digit Egyptian mobile number.",
    password: (isRegister) => {
      const p = value("password");
      if (!p) return "Enter your password.";
      if (isRegister && !(p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p)))
        return "Use 8+ characters with letters and numbers.";
      return "";
    },
    confirm: () =>
      value("confirm") && value("confirm") === value("password")
        ? ""
        : "Passwords don't match.",
    terms: () =>
      document.getElementById("terms").checked
        ? ""
        : "Please confirm the browser storage notice.",
  };

  const form = document.querySelector(".auth-panel form");
  const isRegister = form.id === "register-form";
  const message = form.querySelector(".form-message");

  function check(input) {
    const error = rules[input.id](isRegister);
    document.getElementById(`${input.id}-error`).textContent = error;
    input.setAttribute("aria-invalid", String(Boolean(error)));
    const wrap = input.closest(".input-wrap");
    if (wrap) wrap.classList.toggle("invalid", Boolean(error));
    return !error;
  }

  const inputs = [...form.querySelectorAll("input")];
  inputs.forEach((input) =>
    input.addEventListener("input", () => {
      message.textContent = "";
      if (input.getAttribute("aria-invalid") === "true") check(input);
      if (isRegister && input.id === "password" && value("confirm")) check(form.querySelector("#confirm"));
    }),
  );
  inputs.forEach((input) =>
    input.addEventListener("change", () => check(input)),
  );

  // Account profiles are stored as an array; the earlier single-account format is migrated on read.
  const ACCOUNT_KEY = "hotelBookingAccount";
  const ACCOUNTS_KEY = "hotelBookingAccounts";
  const SESSION_KEY = "hotelBookingSession";
  function getAccounts() {
    try {
      const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY));
      if (Array.isArray(accounts)) return accounts.filter((account) => account?.email && account?.password);
      const legacyAccount = JSON.parse(localStorage.getItem(ACCOUNT_KEY));
      return legacyAccount?.email && legacyAccount?.password ? [legacyAccount] : [];
    } catch {
      return [];
    }
  }
  const sameEmail = (a, b) =>
    String(a || "")
      .trim()
      .toLowerCase() ===
    String(b || "")
      .trim()
      .toLowerCase();

  function saveAccount(account) {
    try {
      const accounts = getAccounts();
      if (accounts.some((saved) => sameEmail(saved.email, account.email))) return false;
      const updated = [...accounts, account];
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updated));
      const saved = getAccounts();
      return saved.some((item) => sameEmail(item.email, account.email) && item.password === account.password);
    } catch {
      return false;
    }
  }

  function setActiveAccount(account) {
    try {
      localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
      const saved = JSON.parse(localStorage.getItem(ACCOUNT_KEY));
      return sameEmail(saved?.email, account.email) && saved?.password === account.password;
    } catch {
      return false;
    }
  }

  function saveSession(email) {
    try {
      localStorage.setItem(SESSION_KEY, email);
      return localStorage.getItem(SESSION_KEY) === email;
    } catch {
      return false;
    }
  }
  const STORAGE_ERROR =
    "Could not save to localStorage in this browser. Serve the site over http:// " +
    "(e.g. VS Code Live Server) instead of opening the HTML files directly, then try again.";

  function showFormError(text) {
    message.classList.add("is-error");
    message.textContent = text;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const bad = inputs.filter((input) => !check(input));
    message.classList.toggle("is-error", bad.length > 0);
    if (bad.length) {
      message.textContent = "Please correct the highlighted fields.";
      bad[0].focus();
      return;
    }

    const accounts = getAccounts();

    if (isRegister) {
      const account = {
        name: value("name").trim(),
        email: value("email").trim(),
        number: value("phone").trim(),
        password: value("password"),
      };
      if (accounts.some((stored) => sameEmail(stored.email, account.email))) {
        showFormError(
          "An account with this email already exists. Please log in.",
        );
        return;
      }
      if (!saveAccount(account)) {
        showFormError(STORAGE_ERROR);
        return;
      }
      // Registering does not log the user in: the guard needs a session (set at login)
      try {
        localStorage.removeItem(SESSION_KEY);
      } catch {
        // Non-fatal: the new account still needs a login.
      }

      message.textContent = "Account created. Redirecting to login...";
      window.location.replace(nextTarget ? `login.html?next=${encodeURIComponent(nextTarget)}` : "login.html");
      return;
    }

    // Login: compare the entered credentials with the stored account profiles.
    if (!accounts.length) {
      showFormError("No account found. Please create an account first.");
      return;
    }
    const stored = accounts.find((candidate) => sameEmail(candidate.email, value("email")));
    if (
      !stored || stored.password !== value("password")
    ) {
      showFormError("Incorrect email or password.");
      return;
    }
    // Mark this browser as logged in, verify the write, then redirect to home.
    // (Without a verified session write the guard would bounce back to login.)
    if (!setActiveAccount(stored) || !saveSession(stored.email)) {
      showFormError(STORAGE_ERROR);
      return;
    }
    message.textContent = "Login successful. Redirecting...";
    window.location.replace(getSafeNext());
  });
})();
