import { loginWithGoogle, logoutUser, watchAuth, auth } from "./auth.js";
import {
  createDeviceLinkPayload,
  getQrImageUrl,
  startQrCameraScan,
  stopQrCameraScan
} from "./qr-link.js";
import { showError, clearError, renderAuthState } from "./ui.js";

const googleBtn = document.getElementById("google-login-btn");
const qrBtn = document.getElementById("qr-link-btn");
const logoutBtn = document.getElementById("logout-btn");

const qrPanel = document.getElementById("qr-panel");
const qrStatus = document.getElementById("qr-status");
const qrImage = document.getElementById("qr-image");
const qrPayloadText = document.getElementById("qr-payload-text");
const qrScanBtn = document.getElementById("qr-scan-btn");
const qrStopBtn = document.getElementById("qr-stop-btn");
const qrVideo = document.getElementById("qr-video");
const qrScanResult = document.getElementById("qr-scan-result");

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
  qrPanel.classList.remove("hidden");
  qrStatus.textContent = "Doosre device se yeh QR scan karein:";
  qrImage.src = getQrImageUrl(payload);
  qrPayloadText.textContent = payload;
  qrScanResult.textContent = "";
});

qrScanBtn.addEventListener("click", async () => {
  clearError();
  qrScanResult.textContent = "";
  qrScanBtn.classList.add("hidden");
  qrStopBtn.classList.remove("hidden");

  try {
    await startQrCameraScan(
      qrVideo,
      (scannedText) => {
        qrStopBtn.classList.add("hidden");
        qrScanBtn.classList.remove("hidden");
        qrScanResult.textContent = `Scanned: ${scannedText}`;
      },
      (statusMsg) => {
        qrStatus.textContent = statusMsg;
      }
    );
  } catch (err) {
    qrStopBtn.classList.add("hidden");
    qrScanBtn.classList.remove("hidden");
    showError(err);
  }
});

qrStopBtn.addEventListener("click", () => {
  stopQrCameraScan(qrVideo);
  qrStopBtn.classList.add("hidden");
  qrScanBtn.classList.remove("hidden");
  qrStatus.textContent = "Camera band kar diya gaya.";
});

logoutBtn.addEventListener("click", async () => {
  clearError();
  stopQrCameraScan(qrVideo);
  try {
    await logoutUser();
  } catch (err) {
    showError(err);
  }
});

watchAuth((user) => {
  renderAuthState(user);
});
