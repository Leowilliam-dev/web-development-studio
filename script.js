const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "✕" : "☰";
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.textContent = "☰";
    });
  });
}

const enquiryForm = document.getElementById("enquiryForm");
const formStatus = document.getElementById("formStatus");

if (enquiryForm && formStatus) {
  enquiryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!enquiryForm.reportValidity()) return;

    const submitButton = enquiryForm.querySelector('button[type="submit"]');
    const formData = new FormData(enquiryForm);
    const payload = Object.fromEntries(formData.entries());

    payload.preferredDate = payload.preferredDate || null;
    submitButton.disabled = true;
    submitButton.textContent = "Sending…";
    formStatus.classList.remove("error");
    formStatus.textContent = "Sending your enquiry…";

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || "We could not send your enquiry. Please try again.");
      }

      enquiryForm.reset();
      formStatus.textContent = result.message || "Thank you. Your enquiry has been received.";
    } catch (error) {
      formStatus.classList.add("error");
      formStatus.textContent = error.message || "A connection problem occurred. Please try again.";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Send enquiry";
    }
  });
}
