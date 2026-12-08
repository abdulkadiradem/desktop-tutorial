const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector("#primary-menu");
const yearElement = document.querySelector("#current-year");
const roleElement = document.querySelector("#typed-role");
const contactForm = document.querySelector("#contact-form");
const formNote = document.querySelector("#form-note");
const themePicker = document.querySelector("#theme-picker");
const themePickerTrigger = themePicker.querySelector(".theme-picker-trigger");
const themeChoices = [...themePicker.querySelectorAll("[data-theme-choice]")];
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const errorNotice = document.querySelector("#site-error");
const errorDetails = document.querySelector("#site-error-details");

const displayRuntimeError = (error) => {
  const detail = error instanceof Error ? error.message : String(error || "Unknown error");
  errorDetails.textContent = `Details: ${detail}`;
  errorNotice.hidden = false;
};

window.addEventListener("error", (event) => {
  displayRuntimeError(event.error || event.message);
});
window.addEventListener("unhandledrejection", (event) => {
  displayRuntimeError(event.reason);
});

const themeOptions = {
  "navy-cyan": "Navy Blue + Cyan + White",
  "purple-violet": "Dark Purple + Violet + White",
  "green-cream": "Dark Green + Cream + White",
  "charcoal-orange": "Charcoal + Orange + White",
};
const savedTheme = localStorage.getItem("abdulkadir-portfolio-theme");

yearElement.textContent = new Date().getFullYear();

const setTheme = (theme) => {
  document.body.dataset.theme = "dark";
  document.body.dataset.palette = theme;
  themePickerTrigger.setAttribute("aria-label", `Color theme: ${themeOptions[theme]}. Choose another theme.`);
  themeChoices.forEach((choice) => {
    choice.setAttribute("aria-pressed", String(choice.dataset.themeChoice === theme));
  });
  themeColorMeta.setAttribute("content", getComputedStyle(document.body).getPropertyValue("--cream").trim());
};

const initialTheme = Object.hasOwn(themeOptions, savedTheme)
  ? savedTheme
  : savedTheme === "dark"
    ? "green-cream"
    : "navy-cyan";
setTheme(initialTheme);
themePicker.addEventListener("click", (event) => {
  const choice = event.target.closest("[data-theme-choice]");
  if (!choice) {
    return;
  }

  const theme = choice.dataset.themeChoice;
  setTheme(theme);
  localStorage.setItem("abdulkadir-portfolio-theme", theme);
  themePicker.open = false;
  themePickerTrigger.focus();
});
themePicker.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && themePicker.open) {
    themePicker.open = false;
    themePickerTrigger.focus();
  }
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
  navLinks.classList.toggle("is-open", !isExpanded);
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    navLinks.classList.remove("is-open");
  }
});

const roles = ["Abdulkadir Adem, Full-stack Developer"];
let roleIndex = 0;
let characterIndex = roles[0].length;
let deleting = true;

const typeRole = () => {
  const role = roles[roleIndex];
  if (deleting) {
    characterIndex -= 1;
  } else {
    characterIndex += 1;
  }
  roleElement.textContent = role.slice(0, characterIndex);

  let delay = deleting ? 55 : 90;
  if (characterIndex === 0 && deleting) {
    deleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    delay = 300;
  } else if (characterIndex === roles[roleIndex].length && !deleting) {
    deleting = true;
    delay = 1500;
  }
  window.setTimeout(typeRole, delay);
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if (!reducedMotion.matches) {
  const orbitTextPath = document.querySelector(".orbiting-name textPath");
  const orbitText = orbitTextPath.textContent;
  let orbitCharacterIndex = 0;

  orbitTextPath.textContent = "";
  const typeOrbitText = () => {
    orbitCharacterIndex += 1;
    orbitTextPath.textContent = orbitText.slice(0, orbitCharacterIndex);
    if (orbitCharacterIndex < orbitText.length) {
      window.setTimeout(typeOrbitText, 55);
    }
  };
  window.setTimeout(typeOrbitText, 350);
  window.setTimeout(typeRole, 1800);
}

const revealElements = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) {
    formNote.textContent = "Please correct the highlighted fields and try again.";
    formNote.classList.add("is-error");
    return;
  }

  formNote.textContent = "";
  formNote.classList.remove("is-error");
  const recipient = contactForm.dataset.contactEmail;
  if (!recipient || recipient === "your.email@example.com") {
    formNote.textContent = "Please replace the example email address in the page before using this form.";
    formNote.classList.add("is-error");
    return;
  }

  const formData = new FormData(contactForm);
  const subject = encodeURIComponent(`Portfolio message from ${formData.get("name").trim()}`);
  const body = encodeURIComponent(
    `${formData.get("message").trim()}\n\nFrom: ${formData.get("name").trim()}\nEmail: ${formData.get("email").trim()}`,
  );
  window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
  formNote.textContent = "Your email app should open with the message ready to send.";
});

contactForm.addEventListener("invalid", () => {
  formNote.textContent = "Please correct the highlighted fields and try again.";
  formNote.classList.add("is-error");
  contactForm.classList.add("has-validation-error");
}, true);

contactForm.addEventListener("input", () => {
  const fields = [...contactForm.querySelectorAll("input, textarea")];
  if (fields.every((field) => field.validity.valid)) {
    formNote.textContent = "";
    formNote.classList.remove("is-error");
    contactForm.classList.remove("has-validation-error");
  }
});
