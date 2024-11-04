import { z } from "zod";

export const postBodySchema = z.object({
  server_count: z.number().optional(),
  shard_count: z.number().optional(),
  user_count: z.number().optional(),
});
