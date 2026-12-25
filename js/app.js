import { loginWithGoogle, logoutUser, watchAuth, auth } from "./auth.js";
import {
  QR_TTL_SECONDS,
  createDeviceLinkPayload,
  isQrExpired,
  getQrImageUrl,
  startQrCameraScan,
  stopQrCameraScan
} from "./qr-link.js";
import { showError, clearError, renderAuthState } from "./ui.js";

// Main login screen elements
const googleBtn = document.getElementById("google-login-btn");
const qrScanBtn = document.getElementById("qr-scan-btn");
const qrScanPanel = document.getElementById("qr-scan-panel");
const qrScanStatus = document.getElementById("qr-scan-status");
const qrVideo = document.getElementById("qr-video");
const qrStopBtn = document.getElementById("qr-stop-btn");
const qrScanResult = document.getElementById("qr-scan-result");

// Logged-in profile QR generator elements
const logoutBtn = document.getElementById("logout-btn");
const qrGenBtn = document.getElementById("qr-gen-btn");
const qrGenPanel = document.getElementById("qr-gen-panel");
const qrTimerText = document.getElementById("qr-timer-text");
const qrImage = document.getElementById("qr-image");
const qrPayloadText = document.getElementById("qr-payload-text");

let qrCountdownId = null;

function clearQrGenerator() {
  if (qrCountdownId) {
    clearInterval(qrCountdownId);
    qrCountdownId = null;
  }
  qrGenPanel.classList.add("hidden");
  qrImage.removeAttribute("src");
  qrPayloadText.textContent = "";
}

// 1. Google Login
googleBtn.addEventListener("click", async () => {
  clearError();
  stopQrCameraScan(qrVideo);
  try {
    await loginWithGoogle();
  } catch (err) {
    showError(err);
  }
});

// 2. Main screen: Sirf QR Camera Scanner
qrScanBtn.addEventListener("click", async () => {
  clearError();
  qrScanResult.textContent = "";
  qrScanPanel.classList.remove("hidden");

  try {
    await startQrCameraScan(
      qrVideo,
      (scannedText) => {
        if (isQrExpired(scannedText)) {
          qrScanStatus.textContent = "Yeh QR code expire ho chuka hai (30s limit). Naya QR mangwayein.";
          return;
        }
        qrScanStatus.textContent = "Valid QR scan ho gaya!";
        qrScanResult.textContent = scannedText;
      },
      (statusMsg) => {
        qrScanStatus.textContent = statusMsg;
      }
    );
  } catch (err) {
    showError(err);
  }
});

qrStopBtn.addEventListener("click", () => {
  stopQrCameraScan(qrVideo);
  qrScanPanel.classList.add("hidden");
});

// 3. Profile: 30-second QR Generator
qrGenBtn.addEventListener("click", () => {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    showError({ code: "auth/required", message: "Pehle Google se login karein." });
    return;
  }

  clearQrGenerator();

  const payload = createDeviceLinkPayload(uid);
  let remaining = QR_TTL_SECONDS;

  qrGenPanel.classList.remove("hidden");
  qrImage.src = getQrImageUrl(payload);
  qrPayloadText.textContent = payload;
  qrTimerText.textContent = `Expires in: ${remaining}s`;

  qrCountdownId = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearQrGenerator();
      qrTimerText.textContent = "QR expire ho gaya — naya QR generate karein.";
      qrGenPanel.classList.remove("hidden");
      return;
    }
    qrTimerText.textContent = `Expires in: ${remaining}s`;
  }, 1000);
});

// 4. Logout
logoutBtn.addEventListener("click", async () => {
  clearError();
  clearQrGenerator();
  stopQrCameraScan(qrVideo);
  try {
    await logoutUser();
  } catch (err) {
    showError(err);
  }
});

watchAuth((user) => {
  if (!user) {
    clearQrGenerator();
  } else {
    stopQrCameraScan(qrVideo);
    qrScanPanel.classList.add("hidden");
  }
  renderAuthState(user);
});
