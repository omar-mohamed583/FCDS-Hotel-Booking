/* Login + Register validation (Member 5). Demo only: no server.
   One account is kept in localStorage under "hotelBookingAccount" as a single
   object { name, email, number, password }. Register stores it (and rejects
   the same email+password again); login compares against it.
   Wrapped in a function so names don't clash with script.js. */
(() => {
  document.getElementById("current-year").textContent =
    new Date().getFullYear();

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
        : "You need to accept the terms.",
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
    }),
  );
  inputs.forEach((input) =>
    input.addEventListener("change", () => check(input)),
  );

  // The single stored account (all fields in one object), or null if none/corrupt
  const ACCOUNT_KEY = "hotelBookingAccount";
  const SESSION_KEY = "hotelBookingSession";
  function getAccount() {
    try {
      return JSON.parse(localStorage.getItem(ACCOUNT_KEY));
    } catch {
      return null;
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
      localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
      const saved = getAccount();
      return Boolean(
        saved &&
        sameEmail(saved.email, account.email) &&
        saved.password === account.password,
      );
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

    const stored = getAccount();

    if (isRegister) {
      const account = {
        name: value("name").trim(),
        email: value("email").trim(),
        number: value("phone").trim(),
        password: value("password"),
      };
      if (
        stored &&
        sameEmail(stored.email, account.email) &&
        stored.password === account.password
      ) {
        showFormError(
          "An account with these credentials already exists. Please log in.",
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
        // Non-fatal: a stale session only matters if it maCCtches this account
      }

      message.textContent = "Account created. Redirecting to login...";
      window.location.replace("login.html");
      return;
    }

    // Login: compare the entered credentials with the stored account
    if (!stored) {
      showFormError("No account found. Please create an account first.");
      return;
    }
    if (
      !sameEmail(stored.email, value("email")) ||
      stored.password !== value("password")
    ) {
      showFormError("Incorrect email or password.");
      return;
    }
    // Mark this browser as logged in, verify the write, then redirect to home.
    // (Without a verified session write the guard would bounce back to login.)
    if (!saveSession(stored.email)) {
      showFormError(STORAGE_ERROR);
      return;
    }
    message.textContent = "Login successful. Redirecting...";
    window.location.replace("index.html");
  });
})();
