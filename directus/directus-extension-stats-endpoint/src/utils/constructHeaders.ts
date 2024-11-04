import { SupportedConnectionsHeaders } from "../types/generated-directus";

export const constructHeaders = (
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
