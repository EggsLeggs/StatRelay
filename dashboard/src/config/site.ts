import type { SiteConfig } from "~/types";
import { env } from "~/env";

export const siteConfig: SiteConfig = {
  name: "StatRelay",
  description: "Effortlessly share your Discord bot's stats across platforms.",
  url: env.NEXT_PUBLIC_URL,
  ogImage: `${env.NEXT_PUBLIC_URL}/logoBg.png`,
  links: {},
};
