document.addEventListener("DOMContentLoaded", () => {
  const form_btn = document.getElementById("submit-btn");
  const msg = document.getElementById("msg");

  const passwordInput = document.getElementById("password");
  const confirmPasswordInput = document.getElementById("confirmPassword");
  const tokenInput = document.getElementById("token");

  form_btn.addEventListener("click", async (e) => {
    e.preventDefault();

    const password = passwordInput.value.trim();
    const confirmPassword = confirmPasswordInput.value.trim();
    const token = tokenInput.value.trim();

    if (password !== confirmPassword) {
      showMessage("Passwords do not match.", "error");
      return;
    }

    try {
      const res = await fetch(`/api/auth/reset-password/${token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (!res.ok) {
        showMessage(data.error || "Error resetting password.", "error");
        return;
      }

      showMessage("Password reset successful! You are now logged in.", "success");
    } catch (err) {
      console.error("Request failed:", err);
      showMessage("Server error. Please try again later.", "error");
    }
  });

  function showMessage(text, type) {
    msg.textContent = text;
    msg.className = type;
  }
});
