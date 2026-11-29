import type { Metadata } from "next";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import { AppMantineProvider } from "@/providers/mantine-provider";

export const metadata: Metadata = {
  title: "Sign in · Gulf Job Board",
};

export default function LoginLayout({ children }: LayoutProps<"/Login">) {
  return <AppMantineProvider>{children}</AppMantineProvider>;
}
