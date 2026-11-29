const API = import.meta.env.VITE_API_URL || "/api";
async function request(path, options) {
  const response = await fetch(`${API}${path}`, { headers: { "Content-Type": "application/json" }, ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}
export const getFeed = () => request("/feed");
export const swipe = (profileId, action) => request("/swipe", { method: "POST", body: JSON.stringify({ profileId, action }) });
export const getMatches = () => request("/matches");
