export type SiteConfig = {
  name: string;
  description: string;
  url: string;
  ogImage: string;
  links: Record<string, string>;
};

export type NavItem = {
  title: string;
  href: string;
  disabled?: boolean;
};

export type MainNavItem = NavItem;

export type LandingConfig = {
  mainNav: MainNavItem[];
};

export type DashboardConfig = {
  mainNav: MainNavItem[];
};
