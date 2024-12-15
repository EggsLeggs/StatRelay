"use client";
import * as React from "react";

import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Plus } from "lucide-react";
import { useBots } from "./providers/bots-provider";
import { toast } from "~/hooks/use-toast";
import { DrawerDialogCombo } from "./drawer-dialog-combo";

export function AddBotButton() {
  const [open, setOpen] = React.useState(false);

  return (
    <DrawerDialogCombo
      trigger={
        <Button>
          <Plus className="mr-1 size-4" />
          Add Bot
        </Button>
      }
      headerTitle="Let's add a bot"
      headerDescription="You can configure connections after adding a bot"
      isOpen={open}
      setOpen={setOpen}
      content={<AddBotForm setOpen={setOpen} />}
      drawerCancelText="Cancel"
    />
  );
}

function AddBotForm({
  className,
  setOpen,
}: React.ComponentProps<"form"> & { setOpen: (open: boolean) => void }) {
  const [loading, setLoading] = React.useState(false);
  const { addBot } = useBots();

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const botId = formData.get("botId");
    if (!botId) toast({ title: "Bot ID is required", variant: "destructive" });
    await addBot(botId as string);
    setLoading(false);
    setOpen(false);
  };

  return (
    <form
      className={cn("grid items-start gap-4", className)}
      onSubmit={onSubmit}
    >
      <div className="grid gap-2">
        <Label htmlFor="bot-id">Bot ID</Label>
        <Input
          type="number"
          id="bot-id"
          required
          autoComplete="off"
          name="botId"
        />
      </div>
      <Button type="submit" disabled={loading}>
        Continue to Configuration
      </Button>
    </form>
  );
}
