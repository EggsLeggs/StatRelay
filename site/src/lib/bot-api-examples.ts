import { MASKED_AUTH_TOKEN_DISPLAY } from '@/lib/bot-auth-token'

type ExampleContext = {
  endpoint: string
  tokenPlaceholder: string
}

export type BotApiExampleFramework = 'curl' | 'discord.js' | 'discord.py' | 'jda'

export const BOT_API_FRAMEWORKS: { id: BotApiExampleFramework; label: string }[] = [
  { id: 'curl', label: 'cURL' },
  { id: 'discord.js', label: 'discord.js' },
  { id: 'discord.py', label: 'discord.py' },
  { id: 'jda', label: 'JDA' },
]

export function getBotApiExample(framework: BotApiExampleFramework, ctx: ExampleContext): string {
  const { endpoint, tokenPlaceholder } = ctx

  switch (framework) {
    case 'curl':
      return `curl -X POST '${endpoint}' \\
  -H 'Authorization: Bearer ${tokenPlaceholder}' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "serverCount": 1234,
    "shardCount": 1,
    "userCount": 56789
  }'`

    case 'discord.js':
      return `import { Client, GatewayIntentBits } from 'discord.js'

const client = new Client({ intents: [GatewayIntentBits.Guilds] })
const STATRELAY_ENDPOINT = '${endpoint}'
const STATRELAY_TOKEN = '${tokenPlaceholder}'

async function postStats() {
  const serverCount = client.guilds.cache.size
  const shardCount = client.options.shardCount ?? 1
  const userCount = client.guilds.cache.reduce((total, guild) => total + guild.memberCount, 0)

  await fetch(STATRELAY_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: \`Bearer \${STATRELAY_TOKEN}\`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ serverCount, shardCount, userCount }),
  })
}

client.once('ready', () => {
  void postStats()
  setInterval(postStats, 15 * 60 * 1000)
})

client.login(process.env.DISCORD_TOKEN)`

    case 'discord.py':
      return `import os
import aiohttp
import discord
from discord.ext import tasks

STATRELAY_ENDPOINT = '${endpoint}'
STATRELAY_TOKEN = '${tokenPlaceholder}'

intents = discord.Intents.default()
intents.guilds = True
client = discord.Client(intents=intents)

@tasks.loop(minutes=15)
async def post_stats():
    server_count = len(client.guilds)
    shard_count = client.shard_count or 1
    user_count = sum(guild.member_count or 0 for guild in client.guilds)

    async with aiohttp.ClientSession() as session:
        await session.post(
            STATRELAY_ENDPOINT,
            headers={
                'Authorization': f'Bearer {STATRELAY_TOKEN}',
                'Content-Type': 'application/json',
            },
            json={
                'serverCount': server_count,
                'shardCount': shard_count,
                'userCount': user_count,
            },
        )

@client.event
async def on_ready():
    post_stats.start()

client.run(os.environ['DISCORD_TOKEN'])`

    case 'jda':
      return `import net.dv8tion.jda.api.JDA;
import net.dv8tion.jda.api.JDABuilder;
import net.dv8tion.jda.api.requests.GatewayIntent;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

public class StatRelayExample {
    private static final String ENDPOINT = "${endpoint}";
    private static final String TOKEN = "${tokenPlaceholder}";

    public static void main(String[] args) throws Exception {
        JDA jda = JDABuilder.createDefault(System.getenv("DISCORD_TOKEN"))
            .enableIntents(GatewayIntent.GUILD_MEMBERS)
            .build()
            .awaitReady();

        postStats(jda);
    }

    private static void postStats(JDA jda) throws Exception {
        int serverCount = jda.getGuilds().size();
        int shardCount = jda.getShardManager() != null
            ? jda.getShardManager().getShardCount()
            : 1;
        long userCount = jda.getGuilds().stream()
            .mapToLong(guild -> guild.getMemberCount())
            .sum();

        String body = String.format(
            "{\\"serverCount\\":%d,\\"shardCount\\":%d,\\"userCount\\":%d}",
            serverCount, shardCount, userCount
        );

        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(ENDPOINT))
            .timeout(Duration.ofSeconds(10))
            .header("Authorization", "Bearer " + TOKEN)
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(body))
            .build();

        HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
    }
}`
  }
}

export function getExampleTokenPlaceholder(hasAuthToken: boolean, revealedToken: string | null): string {
  if (revealedToken) {
    return revealedToken
  }

  return hasAuthToken ? MASKED_AUTH_TOKEN_DISPLAY : '<generate-an-auth-token-first>'
}
