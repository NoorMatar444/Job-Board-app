import type { Metadata } from "next";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import { AppMantineProvider } from "@/providers/mantine-provider";

export const metadata: Metadata = {
  title: "Confirm your email · Gulf Job Board",
};

export default function ConfirmEmailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppMantineProvider>{children}</AppMantineProvider>;
}
