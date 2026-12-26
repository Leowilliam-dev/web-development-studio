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

const quoteForm = document.getElementById("quoteForm");
const formStatus = document.getElementById("formStatus");
const submitButton = quoteForm?.querySelector('button[type="submit"]');

if (quoteForm && formStatus) {
  quoteForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    formStatus.className = "form-status";

    if (!quoteForm.checkValidity()) {
      quoteForm.reportValidity();
      formStatus.textContent = "Please complete the required fields using fictional test details.";
      formStatus.classList.add("error");
      return;
    }

    const formData = new FormData(quoteForm);
    const payload = Object.fromEntries(formData.entries());
    payload.website = "";

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending sample enquiry…";
    }

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(result.error || "The enquiry could not be saved.");
      }

      formStatus.textContent = "Training enquiry saved successfully in the practice database.";
      formStatus.classList.add("success");
      quoteForm.reset();
    } catch (error) {
      formStatus.textContent = error.message || "Unable to send the sample enquiry. Please try again.";
      formStatus.classList.add("error");
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = 'Submit sample enquiry <span>↗</span>';
      }
    }
  });
}

// Add a readable fallback if a remote demonstration image cannot load.
document.querySelectorAll("img").forEach((img) => {
  img.addEventListener("error", () => {
    img.alt = "Demonstration image unavailable";
    img.classList.add("image-failed");
  }, { once: true });
});
