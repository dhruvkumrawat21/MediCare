const STORAGE_KEY = "doctorToken_v1";

// fetch with the signed-in doctor's token
export function doctorFetch(url, options = {}) {
  const token = localStorage.getItem(STORAGE_KEY);
  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(url, { ...options, headers });
}
