import type { Metadata } from "next";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import { AppMantineProvider } from "@/providers/mantine-provider";

export const metadata: Metadata = {
  title: "Forget Password · Gulf Job Board",
};

export default function ForgetPasswordLayout({ children }: LayoutProps<"/ForgetPassword">) {
  return <AppMantineProvider>{children}</AppMantineProvider>;
}
