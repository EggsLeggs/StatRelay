import { createDirectus, rest, authentication } from "@directus/sdk";
import { type CustomDirectusTypes } from "~/types/directus";
import { env } from "~/env";

const directus = createDirectus<CustomDirectusTypes>(env.NEXT_PUBLIC_URL)
  .with(authentication("cookie", { credentials: "include", autoRefresh: true }))
  .with(rest());

export default directus;
