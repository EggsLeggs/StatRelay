import { Loader } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="flex h-screen flex-row items-center justify-center gap-3">
      <Loader className="animate-spin" />
      <div>This page is loading</div>
    </div>
  );
}
