
import { loginWithGoogle, logoutUser, watchAuth, auth } from "./auth.js";
import { createDeviceLinkPayload } from "./qr-link.js";
import { showError, clearError, renderAuthState, showQrSession } from "./ui.js";

const googleBtn = document.getElementById("google-login-btn");
const qrBtn = document.getElementById("qr-link-btn");
const logoutBtn = document.getElementById("logout-btn");

googleBtn.addEventListener("click", async () => {
  clearError();
  try {
    await loginWithGoogle();
  } catch (err) {
    showError(err);
  }
});

qrBtn.addEventListener("click", () => {
  clearError();
  const payload = createDeviceLinkPayload(auth.currentUser?.uid || "guest");
  showQrSession(payload);
});

logoutBtn.addEventListener("click", async () => {
  clearError();
  try {
    await logoutUser();
  } catch (err) {
    showError(err);
  }
});

watchAuth((user) => {
  renderAuthState(user);
});
