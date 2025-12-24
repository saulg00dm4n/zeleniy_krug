const API_BASE_URL = "http://127.0.0.1:8000";

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("token");

  const headers = new Headers(options.headers || {});

  // Ставим Content-Type только если отправляем body (иначе GET'ам он не нужен)
  if (options.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const resp = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const text = await resp.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text || null;
  }

  if (!resp.ok) {
    const message =
      (data && typeof data === "object" && data.detail) ? data.detail : `HTTP ${resp.status}`;
    throw new Error(message);
  }

  return data;
}
