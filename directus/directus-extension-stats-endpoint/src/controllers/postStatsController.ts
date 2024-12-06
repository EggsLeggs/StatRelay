import { Request, Response } from "express";
import { postBodySchema } from "../schamas/postBodyScehma";
import { Query } from "@directus/types";
import {
  Bots,
  SupportedConnections,
  SupportedConnectionsHeaders,
} from "../types/generated-directus";
import { constructUrl } from "../utils/constructUrl";
import { constructHeaders } from "../utils/constructHeaders";
import { constructPostBody } from "../utils/constructPostBody";

export const postBotStats = async (
  req: Request,
  res: Response,
  itemServices: any
) => {
  // --- Get data from body and params ---
  const { error, data: reqBody } = postBodySchema.safeParse(req.body);
  if (error || !reqBody) {
    return res.status(400).send(error.message);
  }
  const { bot_id } = req.params as { bot_id: string };
  // --- Get data via Directus ---
  interface BotService {
    readOne(id: string, query?: Query): Promise<Bots>;
  }
  const botService: BotService = new itemServices("bots", {
    schema: req.schema,
    accountability: req.accountability,
  });
  const query: Query = {
    fields: [
      "bot_id",
      "connections.api_token",
      "connections.type.*",
      "connections.type.stat_post_headers.supported_connections_headers_id.*",
      "connections.type.stat_post_body_options.*",
    ],
    filter: {
      connections: {
        enabled: {
          _eq: true,
        },
      },
    },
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
    // ! FIXME having no enabled connections crashes the server
  } catch (error) {
    console.error(error);
    return res.status(500).send("Internal Server Error");
  }
  // --- Send stats to all connections ---
  const responses = await Promise.all(
    bot.connections.map(async (connection) => {
      const requestStart = Date.now();
      const url = constructUrl(
        connection.type.base_url,
        connection.type.stat_post_path,
        bot_id
      );
      const headers = constructHeaders(
        connection.type.authentication_header_key,
        connection.type.authentication_header_value,
        connection.api_token,
        connection.type.stat_post_headers
      );
      let body: Record<string, any>;
      try {
        body = constructPostBody(
          {
            server_count: reqBody.server_count,
          },
          connection.type.stat_post_body_options
        );
      } catch (error: any) {
        if (error.message.startsWith("Missing required body key")) {
          return {
            duration: Date.now() - requestStart,
            timestamp: Date.now(),
            status: 400,
            body: error.message,
            connectionId: connection.type.id,
          };
        } else {
          return {
            duration: Date.now() - requestStart,
            timestamp: Date.now(),
            status: 500,
            body: `Internal Server Error, connection to ${connection.type.display_name} is misconfigured on our end`,
            connectionId: connection.type.id,
          };
        }
      }

      const resp = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });

      return {
        duration: Date.now() - requestStart,
        timestamp: Date.now(),
        status: resp.status,
        body: await resp.text(),
        connectionId: connection.type.id,
      };
    })
  );

  const statusCodes = responses.map((response) => response.status);
  const allStatusesAreEqual = statusCodes.every(
    (val, _i, arr) => val === arr[0]
  );
  const responseStatus = allStatusesAreEqual ? statusCodes[0] ?? 500 : 207;

  const body = {
    responses: responses.reduce((acc: Record<number, any>, response) => {
      acc[response.connectionId] = {
        duration: response.duration,
        timestamp: response.timestamp,
        status: response.status,
        body: response.body,
      };
      return acc;
    }, {}),
  };
  return res.status(responseStatus).send(body);
};
