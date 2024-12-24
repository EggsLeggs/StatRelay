"use client";

import { createItem, deleteItem, readItems } from "@directus/sdk";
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
  activeBot: Bots | null; // Active bot
  setActiveBot: (botId: string | null) => void; // Set active bot by ID
  refreshBots: () => void | Promise<void>;
  addBot: (botId: string) => void | Promise<void>;
  deleteBot: (botId: string) => void | Promise<void>;
}>({
  bots: null,
  loading: true,
  activeBot: null, // Default value
  setActiveBot: () => {}, // eslint-disable-line @typescript-eslint/no-empty-function
  refreshBots: () => {}, // eslint-disable-line @typescript-eslint/no-empty-function
  addBot: () => {}, // eslint-disable-line @typescript-eslint/no-empty-function
  deleteBot: () => {}, // eslint-disable-line @typescript-eslint/no-empty-function
});

export const BotsProvider = ({ children }: { children: ReactNode }) => {
  const [bots, setBots] = useState<Bots[] | null>(null); // Holds bot details
  const [loading, setLoading] = useState(true); // Loading state
  const [activeBot, setActiveBotState] = useState<Bots | null>(null); // Active bot state

  // Fetch bots from Directus
  const fetchBots = async () => {
    try {
      const response = await directus.request(
        readItems("bots", { fields: ["*"] }),
      );
      setBots(response);
    } catch (error) {
      console.log("Failed to fetch bots:", error);
      setBots(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBots().catch((error) => console.error("Failed to fetch bots:", error));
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
      if (activeBot?.bot_id === botId) {
        setActiveBot(null); // Clear active bot if it was deleted
      }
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

  // Set active bot by ID
  const setActiveBot = (botId: string | null) => {
    if (botId === null) {
      setActiveBotState(null);
    } else {
      const selectedBot = bots?.find((bot) => bot.bot_id === botId) ?? null;
      setActiveBotState(selectedBot);
    }
  };

  return (
    <BotsContext.Provider
      value={{
        bots,
        loading,
        activeBot,
        setActiveBot,
        refreshBots,
        addBot,
        deleteBot,
      }}
    >
      {children}
    </BotsContext.Provider>
  );
};

// Hook to use Bots Context
export const useBots = () => useContext(BotsContext);
