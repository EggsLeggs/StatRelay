"use client";
import * as React from "react";

import { cn } from "~/lib/utils";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Plus } from "lucide-react";
import { useBots } from "./providers/bots-provider";
import { toast } from "~/hooks/use-toast";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { DrawerDialogCombo } from "./drawer-dialog-combo";
import directus from "~/lib/directus";
import { readItems } from "@directus/sdk";
import type { SupportedConnections } from "~/types/directus";

export function AddConnectionButton() {
  const [open, setOpen] = React.useState(false);

  return (
    <DrawerDialogCombo
      trigger={
        <Button>
          <Plus className="mr-1 size-4" />
          Add Connection
        </Button>
      }
      headerTitle="Add a new connection"
      isOpen={open}
      setOpen={setOpen}
      content={<ProfileForm setOpen={setOpen} />}
      drawerCancelText="Cancel"
    />
  );
}

export function ComboboxDemo() {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState("");
  const [supportedConnections, setSupportedConnections] = React.useState<
    SupportedConnections[]
  >([]);

  React.useEffect(() => {
    async function fetchSupportedConnections() {
      try {
        const response = await directus.request(
          readItems("supported_connections", { fields: ["*"] }),
        );
        setSupportedConnections(response);
      } catch (error) {
        console.error("Error fetching frameworks:", error);
        toast({
          title: "Failed to fetch supported connections",
          description: "Try refreshing the page.",
          variant: "destructive",
        });
      }
    }

    void fetchSupportedConnections();
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="justify-between"
        >
          {value
            ? supportedConnections.find(
                (supportedConnection) =>
                  supportedConnection.display_name === value,
              )?.display_name
            : "Select connection..."}
          <ChevronsUpDown className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0">
        <Command>
          <CommandInput placeholder="Search connection..." className="h-9" />
          <CommandList>
            <CommandEmpty>No supported connections found.</CommandEmpty>
            <CommandGroup>
              {supportedConnections.map((supportedConnection) => (
                <CommandItem
                  key={supportedConnection.display_name}
                  value={supportedConnection.display_name}
                  onSelect={(currentValue) => {
                    setValue(currentValue === value ? "" : currentValue);
                    setOpen(false);
                  }}
                >
                  {supportedConnection.display_name}
                  <Check
                    className={cn(
                      "ml-auto",
                      value === supportedConnection.display_name
                        ? "opacity-100"
                        : "opacity-0",
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function ProfileForm({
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
        <Label htmlFor="connection-name">Select connection</Label>
        <ComboboxDemo />
        <Label htmlFor="connection-token">Enter Token</Label>
        <Input
          type="number"
          id="connection-token"
          required
          autoComplete="off"
          name="connectionToken"
        />
      </div>
      <Button type="submit" disabled={loading}>
        Continue to Configuration
      </Button>
    </form>
  );
}
