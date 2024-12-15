"use client";

import { readMe } from "@directus/sdk";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { env } from "~/env";
import directus from "~/lib/directus";
import type { DirectusUsers } from "~/types/directus";

const AuthContext = createContext<{
  user: DirectusUsers | null;
  loading: boolean;
  login: () => void;
  logout: () => void | Promise<void>;
}>({
  user: null,
  loading: true,
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  login: () => {},
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<DirectusUsers | null>(null); // Holds user details
  const [loading, setLoading] = useState(true); // Loading state

  // Fetch user data from Directus
  const fetchUser = async () => {
    try {
      const response = await directus.request(readMe({ fields: ["*"] }));
      setUser(response as DirectusUsers);
    } catch (error) {
      console.log("Failed to fetch user, likely not authenticated:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser().catch((error) => console.error("Failed to fetch user:", error));
  }, []);

  // Redirect to the Directus OAuth login
  const login = () => {
    window.location.href = `/auth/login/discord?redirect=${env.NEXT_PUBLIC_URL}/dashboard`;
  };

  // Invalidate the session with Directus API and clear user
  const logout = async () => {
    try {
      await fetch("/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ mode: "session" }),
      });
      setUser(null);
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook to use Auth Context
export const useAuth = () => useContext(AuthContext);
