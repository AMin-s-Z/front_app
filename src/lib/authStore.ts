// src/lib/authStore.ts
const ACCESS_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';
// src/lib/authStore.ts
export function getToken() {
  return localStorage.getItem("access_token") || "";
}
export function setToken(access: string) {
  localStorage.setItem("access_token", access);
}
export function getRefresh() {
  return localStorage.getItem("refresh_token") || "";
}
export function setRefresh(refresh: string) {
  localStorage.setItem("refresh_token", refresh);
}
export function clearTokens() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
}
