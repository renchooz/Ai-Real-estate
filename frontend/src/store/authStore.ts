import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types";
import { api } from "@/api/client";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  setSession: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  refreshAccess: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      setSession: (user, accessToken, refreshToken) =>
        set({ user, accessToken, refreshToken }),
      logout: () => set({ user: null, accessToken: null, refreshToken: null }),
      refreshAccess: async () => {
        const rt = get().refreshToken;
        if (!rt) return;
        const data = await api<{ accessToken: string }>("/auth/refresh", {
          method: "POST",
          body: JSON.stringify({ refreshToken: rt }),
        });
        set({ accessToken: data.accessToken });
      },
    }),
    { name: "re-auth" }
  )
);

export async function loginRequest(email: string, password: string) {
  return api<{ user: User; accessToken: string; refreshToken: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function registerRequest(email: string, password: string) {
  return api<{ user: User; accessToken: string; refreshToken: string }>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}
