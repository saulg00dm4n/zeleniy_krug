import { getToken } from "../auth/token";

const API_BASE_URL = "http://127.0.0.1:8000";

export async function uploadAvatar(file) {
  const token = getToken();
  const form = new FormData();
  form.append("file", file);

  const resp = await fetch(`${API_BASE_URL}/users/avatar`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });

  const data = await resp.json().catch(() => null);
  if (!resp.ok) {
    throw new Error(data?.detail || `HTTP ${resp.status}`);
  }
  return data;
}
