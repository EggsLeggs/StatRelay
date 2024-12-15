import { AddConnectionButton } from "~/components/add-connection-button";

export default async function Page({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  const botId = (await params).botId;
  return (
    <div>
      <h1>Bot: {botId}</h1>
      <AddConnectionButton />
    </div>
  );
}
