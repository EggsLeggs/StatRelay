import { createDirectus, rest } from "@directus/sdk";
import type { CustomDirectusTypes } from "../types/directus";

const apiUrl = Bun.env["API_URL"] as string;

type Fetch = typeof fetch;

function getDirectusInstance(fetch: Fetch) {
  // const options = fetch ? { globals: { fetch } } : {};
  const options = { globals: { fetch } };
  const directus = createDirectus<CustomDirectusTypes>(apiUrl, options).with(
    rest()
  );
  return directus;
}

export default getDirectusInstance;
