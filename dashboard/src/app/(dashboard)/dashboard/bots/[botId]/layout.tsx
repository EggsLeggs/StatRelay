"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useBots } from "~/components/providers/bots-provider";

interface DashboardLayoutProps {
  children?: React.ReactNode;
}

export default function DashboarBotLayout({ children }: DashboardLayoutProps) {
  const params = useParams<{ botId: string }>();
  const { setActiveBot } = useBots();

  useEffect(() => {
    setActiveBot(params.botId);
  }, [params.botId, setActiveBot]);

  return children;
}
