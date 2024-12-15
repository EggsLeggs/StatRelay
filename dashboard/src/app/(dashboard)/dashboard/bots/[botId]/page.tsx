export default async function Page({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  const botId = (await params).botId;
  return <h1>Bot: {botId}</h1>;
}
