import { apiFetch } from "./http";

export function listPlants() {
  return apiFetch("/plants");
}

export function createPlant(payload) {
  return apiFetch("/plants", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listJournal(plantId) {
  return apiFetch(`/plants/${plantId}/journal`);
}

export function addJournal(plantId, payload) {
  return apiFetch(`/plants/${plantId}/journal`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function plantStats(plantId) {
  return apiFetch(`/plants/${plantId}/stats`);
}
