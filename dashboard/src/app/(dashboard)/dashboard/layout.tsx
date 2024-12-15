"use client";

import { redirect } from "next/navigation";
import { MainNav } from "~/components/main-nav";
import { useAuth } from "~/components/providers/auth-provider";
import { UserAccountNav } from "~/components/user-account-nav";
import { dashboardConfig } from "~/config/dashboard";
import DashboardLoading from "./loading";
import { addToast } from "~/components/toast-from-cookie";
import { BotsProvider } from "~/components/providers/bots-provider";

interface DashboardLayoutProps {
  children?: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, loading } = useAuth();

  if (!user && !loading) {
    addToast({
      title: "Unauthenticated",
      description: "You must be logged in to access the dashboard.",
      variant: "destructive",
    });
    redirect("/");
  }

  if (loading) {
    return <DashboardLoading />;
  }

  return (
    <BotsProvider>
      <div>
        <header className="container sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-background py-4">
          <MainNav items={dashboardConfig.mainNav} />
          {/* User account nav */}
          <UserAccountNav />
        </header>
        <main className="container flex w-full flex-1 flex-col overflow-hidden">
          {children}
        </main>
      </div>
    </BotsProvider>
  );
}
