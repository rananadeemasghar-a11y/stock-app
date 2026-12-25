
const els = {
  authScreen: document.getElementById("auth-screen"),
  appScreen: document.getElementById("app-screen"),
  errorBox: document.getElementById("error-box"),
  userInfo: document.getElementById("user-info"),
  qrPanel: document.getElementById("qr-panel"),
  qrStatus: document.getElementById("qr-status"),
  qrCodeBox: document.getElementById("qr-code-box")
};

export function showError(err) {
  const code = err?.code || "unknown";
  const msg = err?.message || "Sign-in failed.";
  els.errorBox.textContent = `Code: ${code} | Firebase: ${msg}`;
  els.errorBox.classList.remove("hidden");
}

export function clearError() {
  els.errorBox.textContent = "";
  els.errorBox.classList.add("hidden");
}

export function renderAuthState(user) {
  if (user) {
    els.authScreen.classList.add("hidden");
    els.appScreen.classList.remove("hidden");
    els.userInfo.textContent = `${user.displayName || "User"} (${user.email || ""})`;
  } else {
    els.appScreen.classList.add("hidden");
    els.authScreen.classList.remove("hidden");
  }
}

export function showQrSession(payloadText) {
  els.qrPanel.classList.remove("hidden");
  els.qrStatus.textContent = "Doosre device se yeh token/QR link scan karein:";
  els.qrCodeBox.textContent = payloadText;
}
