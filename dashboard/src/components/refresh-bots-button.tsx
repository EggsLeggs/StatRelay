"use client";

import { Button } from "./ui/button";
import { useBots } from "./providers/bots-provider";
import { RefreshCcw } from "lucide-react";

export function RefreshBotsButton() {
  const { refreshBots, loading } = useBots();
  return (
    <Button
      onClick={refreshBots}
      disabled={loading}
      className="disabled:opacity-100"
    >
      <RefreshCcw
        data-loading={loading}
        className="size-4 data-[loading=true]:animate-spin"
      />
    </Button>
  );
}
