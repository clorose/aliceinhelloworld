"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { Toaster } from "sonner";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      themes={["light", "sepia", "dark"]}
      // "sepia" as a class would trigger Tailwind's sepia() filter utility
      value={{ light: "light", sepia: "theme-sepia", dark: "dark" }}
      defaultTheme="sepia"
      enableSystem
      disableTransitionOnChange
    >
      {children}
      <Toaster position="bottom-center" richColors />
    </NextThemesProvider>
  );
}
