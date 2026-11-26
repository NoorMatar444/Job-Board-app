"use client";

import { createTheme, MantineProvider, type MantineColorsTuple } from "@mantine/core";
import { Notifications } from "@mantine/notifications";

const brand: MantineColorsTuple = [
  "#eef0ff",
  "#dcdeff",
  "#b6b9fb",
  "#8d92f7",
  "#6b70f3",
  "#555af1",
  "#494ef1",
  "#3a3fd7",
  "#3237c1",
  "#252caa",
];

const theme = createTheme({
  primaryColor: "brand",
  primaryShade: 6,
  colors: { brand },
  fontFamily: "var(--font-geist-sans), system-ui, -apple-system, sans-serif",
  fontFamilyMonospace: "var(--font-geist-mono), ui-monospace, monospace",
  headings: {
    fontFamily: "var(--font-geist-sans), system-ui, -apple-system, sans-serif",
    fontWeight: "700",
  },
  defaultRadius: "md",
  defaultGradient: { from: "brand.6", to: "violet.5", deg: 135 },
  components: {
    TextInput: { defaultProps: { size: "md" } },
    PasswordInput: { defaultProps: { size: "md" } },
  },
});

export function AppMantineProvider({ children }: { children: React.ReactNode }) {
  return (
    <MantineProvider theme={theme} forceColorScheme="light">
      <Notifications position="top-right" />
      {children}
    </MantineProvider>
  );
}
