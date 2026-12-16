import type { Metadata } from "next";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import { AppMantineProvider } from "@/providers/mantine-provider";

export const metadata: Metadata = {
  title: "Signing in · Gulf Job Board",
};

export default function AuthCallbackLayout({
  children,
}: LayoutProps<"/auth/callback">) {
  return <AppMantineProvider>{children}</AppMantineProvider>;
}
