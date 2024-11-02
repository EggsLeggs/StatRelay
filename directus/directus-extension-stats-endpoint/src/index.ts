import { defineEndpoint } from "@directus/extensions-sdk";
import type {
  Bots,
  SupportedConnections,
  SupportedConnectionsHeaders,
} from "./types/generated-directus";
import { Query } from "@directus/types";
import { z } from "zod";

export default defineEndpoint((router, { services }) => {
  const { ItemsService } = services;

  // === Get Hello World ===
  router.get("/", (_req, res) => res.send("Hello, World!"));

  // === Post Bot Stats ===
  router.post("/stats/:bot_id", async (req, res) => {
    // ! currently requires an authorized directus user to access this endpoint
    // Authenticate request:
    // https://docs.directus.io/extensions/services/working-with-users.html

    // --- Parse Body ---
    // TODO: Make what's required configurable in directus as different apis may require usercount
    const bodySchema = z.object({
      server_count: z.number(),
      shard_count: z.number().optional(),
      user_count: z.number().optional(),
    });
    const { error, data: reqBody } = bodySchema.safeParse(req.body);
    if (error || !reqBody) {
      return res.status(400).send(error.message);
    }

    // --- Get bot via bot_id ---
    interface BotService {
      readOne(id: string, query?: Query): Promise<Bots>;
    }
    const botService: BotService = new ItemsService("bots", {
      schema: req.schema,
      accountability: req.accountability,
    });

    const { bot_id } = req.params;
    const query: Query = {
      fields: [
        "bot_id",
        "connections.api_token",
        "connections.type.*",
        "connections.type.stat_post_headers.supported_connections_headers_id.*",
      ],
    };

    type postStatsBotQueryResponse = {
      bot_id: string;
      connections: Array<{
        api_token: string;
        type: SupportedConnections & {
          stat_post_headers: {
            supported_connections_headers_id: SupportedConnectionsHeaders;
          }[];
        };
      }>;
    };

    let bot: postStatsBotQueryResponse;
    try {
      bot = (await botService.readOne(
        bot_id,
        query
      )) as postStatsBotQueryResponse;
      // TODO: Authenticate request so that only the bot owner can access this endpoint
    } catch (error) {
      console.error(error);
      return res.status(500).send("Internal Server Error");
    }

    // ! This is a test
    // console.log(JSON.stringify(bot, null, 2));

    // --- Send stats to all connections ---
    const responses = await Promise.all(
      bot.connections.map(async (connection) => {
        // TODO make types correctly so ! is not needed
        const url = constructStatPostUrl(
          connection.type.base_url,
          connection.type.stat_post_path,
          bot_id
        );
        const headers = constructStatPostHeaders(
          connection.type.authentication_header_key,
          connection.type.authentication_header_value,
          connection.api_token,
          connection.type.stat_post_headers
        );
        const body = constructStatPostBody(
          reqBody.server_count,
          connection.type.stat_post_body_server_count_key
        );

        // ! This is a test
        console.log("URL:", url);
        console.log("Headers:", headers);
        console.log("Body:", JSON.stringify(body));

        const requestStart = Date.now();
        const resp = await fetch(url, {
          method: "POST",
          headers,
          body: JSON.stringify(body),
        });
        const requestEnd = Date.now();

        return {
          duration: requestEnd - requestStart,
          timestamp: requestEnd,
          status: resp.status,
          body: await resp.text(),
        };
      })
    );

    // ! This is a test
    console.log("All responses:", responses);

    // ! This is a test, make sure to add status codes
    return res.send(`Hello, Bot ${bot_id}!`);
  });
});

const constructStatPostBody = (
  server_count: number,
  stat_post_body_server_count_key: string
) => {
  // TODO Make this construct the body based on body types expected in the connection config
  // TODO Make sure types are configuarble in directus as different apis may expect different types
  return {
    [stat_post_body_server_count_key]: server_count,
  };
};

const constructStatPostHeaders = (
  authentication_header_key: string,
  authentication_header_value: string,
  api_token: string,
  stat_post_headers: {
    supported_connections_headers_id: SupportedConnectionsHeaders;
  }[]
) => {
  const headers: Record<string, string> = {};
  stat_post_headers.forEach((header) => {
    headers[header.supported_connections_headers_id.key] =
      header.supported_connections_headers_id.value;
  });
  return {
    ...headers,
    [authentication_header_key]: authentication_header_value.replace(
      ":token",
      api_token
    ),
  };
};

const constructStatPostUrl = (
  base_url: string,
  stat_post_path: string,
  bot_id: string
) => {
  return `${base_url}${stat_post_path.replace(":bot_id", bot_id)}`;
};
