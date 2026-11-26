import type { Metadata } from "next";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import { AppMantineProvider } from "@/providers/mantine-provider";

export const metadata: Metadata = {
  title: "Create your account · Gulf Job Board",
};

export default function SignupLayout({ children }: LayoutProps<"/Signup">) {
  return <AppMantineProvider>{children}</AppMantineProvider>;
}
