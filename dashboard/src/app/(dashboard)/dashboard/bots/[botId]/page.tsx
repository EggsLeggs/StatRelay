"use client";
import { AddConnectionButton } from "~/components/add-connection-button";
import { useBots } from "~/components/providers/bots-provider";

export default function Page() {
  const { activeBot } = useBots();
  return (
    <div>
      <h1>Bot: {activeBot?.bot_id}</h1>
      {/* neatly display activebot json */}
      <pre>{JSON.stringify(activeBot, null, 2)}</pre>
      <AddConnectionButton />
    </div>
  );
}
