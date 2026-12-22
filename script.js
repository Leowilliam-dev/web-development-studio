const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {
  const closeMenu = () => {
    navigation.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    menuToggle.textContent = "☰";
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    menuToggle.textContent = isOpen ? "✕" : "☰";
  });

  navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 650) closeMenu();
  });
}

// Service links preselect the matching option in the sample enquiry form.
document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    const serviceSelect = document.querySelector('select[name="service"]');
    if (serviceSelect) serviceSelect.value = link.dataset.service;
  });
});

// This is deliberately a local training simulation. No form data is transmitted or stored.
const quoteForm = document.getElementById("quoteForm");
const formStatus = document.getElementById("formStatus");

if (quoteForm && formStatus) {
  quoteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.className = "form-status";

    if (!quoteForm.checkValidity()) {
      quoteForm.reportValidity();
      formStatus.textContent = "Please complete the required fields using fictional test details.";
      formStatus.classList.add("error");
      return;
    }

    formStatus.textContent = "Training test successful. Your entries passed browser validation, but nothing was sent or saved.";
    formStatus.classList.add("success");
    quoteForm.reset();
  });
}

// Add a readable fallback if a remote demonstration image cannot load.
document.querySelectorAll("img").forEach((img) => {
  img.addEventListener("error", () => {
    img.alt = "Demonstration image unavailable";
    img.classList.add("image-failed");
  }, { once: true });
});
