import { defineEndpoint } from "@directus/extensions-sdk";
import { getHelloWorld } from "./controllers/indexController";
import { postBotStats } from "./controllers/postStatsController";
import { Request, Response } from "express";
import { logResponses } from "./utils/logger";

export default defineEndpoint((router, { services }) => {
  router.use((req: Request, res: Response, next) => {
    logResponses(req, res, next, services.ItemsService);
  });

  router.get("/", getHelloWorld);
  router.post("/stats/:bot_id", (req, res) =>
    postBotStats(req, res, services.ItemsService)
  );
});
