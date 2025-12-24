import { apiFetch } from "./http";

export function register({ username, email, password }) {
  return apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, email, password }),
  });
}

// backend ожидает OAuth2PasswordRequestForm => x-www-form-urlencoded
export async function login({ email, password }) {
  const form = new URLSearchParams();
  form.set("username", email); // поле называется username по стандарту OAuth2 формы
  form.set("password", password);

  const resp = await fetch("http://127.0.0.1:8000/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });

  const data = await resp.json().catch(() => null);
  if (!resp.ok) {
    throw new Error(data?.detail || `HTTP ${resp.status}`);
  }
  return data;
}

export function me() {
  return apiFetch("/me");
}
