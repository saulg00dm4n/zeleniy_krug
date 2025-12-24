import { apiFetch } from "./http";

export function listGroups() {
  return apiFetch("/groups");
}

export function getGroup(groupId) {
  return apiFetch(`/groups/${groupId}`);
}

export function createGroup(payload) {
  return apiFetch("/groups", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listPosts(groupId) {
  return apiFetch(`/groups/${groupId}/posts`);
}

export function createPost(groupId, payload) {
  return apiFetch(`/groups/${groupId}/posts`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
