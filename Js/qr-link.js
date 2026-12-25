let activeStream = null;
let scanTimerId = null;

export const QR_TTL_SECONDS = 30;

export function createDeviceLinkPayload(uid) {
  const token = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
  const createdAt = Date.now();
  return JSON.stringify({
    app: "stockflow-pro",
    project: "stockflow-b57a7",
    uid,
    token,
    createdAt,
    expiresAt: createdAt + QR_TTL_SECONDS * 1000
  });
}

export function isQrExpired(payloadText) {
  try {
    const data = JSON.parse(payloadText);
    if (!data.expiresAt) return true;
    return Date.now() > data.expiresAt;
  } catch {
    return true;
  }
}

export function getQrImageUrl(payloadText) {
  const encoded = encodeURIComponent(payloadText);
  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encoded}`;
}

export async function startQrCameraScan(videoEl, onDetected, onStatus) {
  stopQrCameraScan(videoEl);

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error("Is browser mein camera API available nahi hai.");
  }

  onStatus?.("Camera khul raha hai...");
  activeStream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: "environment" } },
    audio: false
  });

  videoEl.srcObject = activeStream;
  videoEl.classList.remove("hidden");
  await videoEl.play();

  const hasBarcodeDetector = "BarcodeDetector" in window;
  const detector = hasBarcodeDetector
    ? new window.BarcodeDetector({ formats: ["qr_code"] })
    : null;

  if (!detector) {
    onStatus?.("Camera khula hai, lekin is browser mein auto QR decoder support nahi hai.");
    return;
  }

  onStatus?.("QR code ko camera ke saamne rakhein...");

  const tick = async () => {
    if (!activeStream || videoEl.readyState < 2) {
      scanTimerId = requestAnimationFrame(tick);
      return;
    }

    try {
      const codes = await detector.detect(videoEl);
      if (codes && codes.length > 0 && codes[0].rawValue) {
        const value = codes[0].rawValue;
        stopQrCameraScan(videoEl);
        onDetected?.(value);
        return;
      }
    } catch {
      // Frame miss ho to agla frame try karein
    }

    scanTimerId = requestAnimationFrame(tick);
  };

  scanTimerId = requestAnimationFrame(tick);
}

export function stopQrCameraScan(videoEl) {
  if (scanTimerId) {
    cancelAnimationFrame(scanTimerId);
    scanTimerId = null;
  }
  if (activeStream) {
    activeStream.getTracks().forEach((track) => track.stop());
    activeStream = null;
  }
  if (videoEl) {
    videoEl.pause();
    videoEl.srcObject = null;
    videoEl.classList.add("hidden");
  }
}
