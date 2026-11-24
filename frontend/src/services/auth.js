
import { api, TOKEN_KEY } from "./api";

export async function logoutUser() {
  try {
    if (localStorage.getItem(TOKEN_KEY)) {
      await api.post("/api/auth/logout");
    }
  } catch (error) {
    console.error("Logout request failed:", error);
  } finally {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem("roomie_user");
    window.location.replace("/login");
  }
}
