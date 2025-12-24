import { apiFetch } from "./http";

export function listAds() {
  return apiFetch("/marketplace/ads");
}

export function createAd(payload) {
  return apiFetch("/marketplace/ads", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listMyAds() {
  return apiFetch("/marketplace/ads/mine");
}
