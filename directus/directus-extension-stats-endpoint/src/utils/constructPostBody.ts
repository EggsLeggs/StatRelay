import { SupportedConnectionsBodyOptions } from "../types/generated-directus";

export const constructPostBody = (
  body_data: {
    server_count?: number;
    shard_count?: number;
    user_count?: number;
  },
  body_config: SupportedConnectionsBodyOptions[]
) => {
  const constructedBody: Record<string, any> = {};

  body_config.forEach((body) => {
    const value = body_data[body.body_key as keyof typeof body_data];
    if (body.is_required && value === undefined) {
      throw new Error(`Missing required body key: ${body.body_key}`);
    } else if (value !== undefined) {
      if (body.data_type === "string") {
        constructedBody[body.body_key] = String(value);
      } else if (body.data_type === "integer") {
        constructedBody[body.body_key] = parseInt(value as any, 10);
      } else {
        throw new Error(`Unsupported data type: ${body.data_type}`);
      }
    }
  });
  return constructedBody;
};
