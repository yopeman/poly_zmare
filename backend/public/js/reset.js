document.addEventListener("DOMContentLoaded", () => {
  
  const form = document.getElementById("resetForm");
  const msg = document.getElementById("msg");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const token = document.getElementById("token").value;
    
    if (password !== confirmPassword) {
      msg.textContent = "Passwords do not match.";
      msg.className = "error";
      return;
    }

    try {
      const res = await fetch("/api/auth/reset-password/" + token, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();

      if (!res.ok) {
        msg.textContent = data.error || "Error resetting password";
        msg.className = "error";
        return;
      }

      msg.textContent = "Password reset successful! You are now logged in.";
      msg.className = "success";
    } catch (err) {
      console.error(err);
      msg.textContent = "Server error.";
      msg.className = "error";
    }
  });
});
