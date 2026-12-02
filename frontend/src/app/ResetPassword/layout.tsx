import type { Metadata } from "next";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import { AppMantineProvider } from "@/providers/mantine-provider";

export const metadata: Metadata = {
  title: "Reset your password · Gulf Job Board",
};

export default function ResetPasswordLayout({ children }: LayoutProps<"/ResetPassword">) {
  return <AppMantineProvider>{children}</AppMantineProvider>;
}
