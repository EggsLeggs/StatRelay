"use client";

import { useEffect } from "react";
import { getCookie, deleteCookie, setCookie } from "cookies-next/client";
import { toast } from "~/hooks/use-toast";
import { Toaster } from "./ui/toaster";
import { usePathname } from "next/navigation";

/**
 * Type for a single toast message.
 */
interface ToastMessage {
  title?: string; // Optional title for the toast
  description: string; // Required description for the toast
  variant?: "default" | "destructive"; // Optional variant for the toast
}

/**
 * ToastManager component to handle toasts stored in cookies.
 */
const ToastManager = () => {
  const pathname = usePathname();

  useEffect(() => {
    const toastCookie = getCookie("toasts");
    if (toastCookie) {
      if (toastCookie) {
        try {
          const toastMessages = JSON.parse(toastCookie) as ToastMessage[]; // Parse the cookie value as JSON
          if (Array.isArray(toastMessages)) {
            toastMessages.forEach((message) => {
              toast(message);
            });
          }
          deleteCookie("toasts");
        } catch (error) {
          console.error("Failed to parse toast cookie:", error);
          deleteCookie("toasts"); // Clean up the cookie if invalid
        }
      }
    }
  }, [pathname]);

  return <Toaster />;
};

//  * Helper function to add toasts to the cookies for future display.
export const addToast = (messages: ToastMessage): void => {
  try {
    const toastCookie = getCookie("toasts");
    const existingMessages: ToastMessage[] = toastCookie
      ? (JSON.parse(toastCookie) as ToastMessage[])
      : [];
    const updatedMessages = [...existingMessages, messages];
    setCookie("toasts", JSON.stringify(updatedMessages), { path: "/" });
  } catch (error) {
    console.error("Failed to add toasts to cookie:", error);
  }
};

export default ToastManager;
