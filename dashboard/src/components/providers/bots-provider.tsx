"use client";

import { createItem, deleteItem, readItems, readMe } from "@directus/sdk";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import directus from "~/lib/directus";
import type { Bots } from "~/types/directus";

const BotsContext = createContext<{
  bots: Bots[] | null;
  loading: boolean;
  refreshBots: () => void | Promise<void>;
  addBot: (botId: string) => void | Promise<void>;
  deleteBot: (botId: string) => void | Promise<void>;
}>({
  bots: null,
  loading: true,
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  refreshBots: () => {},
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  addBot: () => {},
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  deleteBot: () => {},
});

export const BotsProvider = ({ children }: { children: ReactNode }) => {
  const [bots, setBots] = useState<Bots[] | null>(null); // Holds user details
  const [loading, setLoading] = useState(true); // Loading state

  // Fetch user data from Directus
  const fetchBots = async () => {
    try {
      const response = await directus.request(
        readItems("bots", { fields: ["*"] }),
      );
      setBots(response);
    } catch (error) {
      console.log("Failed to fetch user, likely not authenticated:", error);
      setBots(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBots().catch((error) => console.error("Failed to fetch user:", error));
  }, []);

  // Refresh bots
  const refreshBots = async () => {
    try {
      setLoading(true);
      await fetchBots();
    } catch (error) {
      console.error("Failed to refresh bots:", error);
    } finally {
      setLoading(false);
    }
  };

  // Delete bot
  const deleteBot = async (botId: string) => {
    try {
      await directus.request(deleteItem("bots", botId));
      await refreshBots();
    } catch (error) {
      console.error("Failed to delete bot:", error);
    }
  };

  // Add bot
  const addBot = async (botId: string) => {
    try {
      await directus.request(createItem("bots", { bot_id: botId }));
      await refreshBots();
    } catch (error) {
      console.error("Failed to add bot:", error);
    }
  };

  return (
    <BotsContext.Provider
      value={{ bots, loading, refreshBots, addBot, deleteBot }}
    >
      {children}
    </BotsContext.Provider>
  );
};

// Hook to use Auth Context
export const useBots = () => useContext(BotsContext);
