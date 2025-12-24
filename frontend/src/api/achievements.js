import { apiFetch } from "./http";

export function listAchievements() {
  return apiFetch("/achievements");
}
