"use client";
import { Trash } from "lucide-react";
import { useBots } from "./providers/bots-provider";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import Link from "next/link";

export default function AvailableBotCards() {
  const { bots, deleteBot } = useBots();

  if (!bots) {
    return null;
  }

  return (
    <>
      {bots.map((bot) => (
        <Card key={bot.bot_id} className="p-4">
          <Link href={`/dashboard/bots/${bot.bot_id}`}>
            <h2 className="text-lg font-semibold">{bot.bot_id}</h2>
          </Link>
          <div className="flex items-center gap-2">
            <Button onClick={() => deleteBot(bot.bot_id)}>
              <Trash className="size-4" />
            </Button>
            <Link href={`/dashboard/bots/${bot.bot_id}`}>
              <Button>Configure</Button>
            </Link>
          </div>
        </Card>
      ))}
    </>
  );
}
