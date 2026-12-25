
export function createDeviceLinkPayload(uid = "pending") {
  const token = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
  return JSON.stringify({
    app: "stockflow-pro",
    project: "stockflow-b57a7",
    uid,
    token,
    createdAt: Date.now()
  });
}
