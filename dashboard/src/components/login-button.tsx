"use client";

import { buttonVariants } from "./ui/button";
import { cn } from "~/lib/utils";
import { useAuth } from "./providers/auth-provider";

export function LoginButton() {
  const { user, login } = useAuth();
  return (
    <button
      onClick={() => {
        if (user) {
          window.location.href = "/dashboard";
        } else {
          login();
        }
      }}
      className={cn(
        buttonVariants({ variant: "secondary", size: "sm" }),
        "px-4",
      )}
    >
      {user ? "Dashboard" : "Login with Discord"}
    </button>
  );
}
