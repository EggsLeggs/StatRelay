import { AddBotButton } from "~/components/add-bot-button";
import AvailableBotCards from "~/components/available-bot-cards";
import { RefreshBotsButton } from "~/components/refresh-bots-button";

export async function generateMetadata() {
  return {
    title: "Dashboard",
    description: "Dashboard description",
  };
}

export default function DashboardPage() {
  return (
    <div className="grid auto-rows-auto gap-4 md:grid-cols-3 xl:grid-cols-4">
      <h1 className="text-lg font-semibold tracking-tight md:col-span-2">
        Configurable Bots
      </h1>
      <div className="hidden space-x-2 justify-self-end md:block xl:col-span-2">
        <RefreshBotsButton />
        <AddBotButton />
      </div>
      <AvailableBotCards />
    </div>
  );
}
