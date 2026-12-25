export const API_BASE = (import.meta.env.VITE_BACKEND_URL || "https://medicare-backend-xfn2.onrender.com").replace(/\/$/, "");

let readToken = async () => null;

// App.jsx gives us Clerk's getToken, so every admin request can prove who is asking
export function setTokenReader(getToken) {
  readToken = getToken;
}

export async function adminFetch(url, options = {}) {
  const token = await readToken();
  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(url, { ...options, headers });
}
