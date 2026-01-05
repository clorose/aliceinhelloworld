"use client";

import React, { useSyncExternalStore } from "react";
import { format } from "date-fns";
import { Rabbit, Wifi, Battery, Search, Command, Sun, Moon, PanelBottom, Terminal } from "lucide-react";
import { Home } from "lucide-react";
import { useDesktopStore } from "@/lib/stores/desktop-store";
import { useTheme } from "next-themes";

interface MenuBarProps {
  onTerminalClick?: () => void;
  onSearchClick?: () => void;
  isTerminalOpen?: boolean;
}

// Clock store: snapshot is the current minute number, stable within a minute
const subscribeMinute = (onChange: () => void) => {
  const id = setInterval(onChange, 1000);
  return () => clearInterval(id);
};
const getMinute = () => Math.floor(Date.now() / 60000);
const getServerMinute = () => null;
const subscribeNoop = () => () => {};

export function MenuBar({ onTerminalClick, onSearchClick, isTerminalOpen }: MenuBarProps) {
  // Hydration-safe: server snapshot is null/false, client values apply after hydration
  const minute = useSyncExternalStore(subscribeMinute, getMinute, getServerMinute);
  const time = minute === null ? null : new Date(minute * 60000);
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const { toggleShowDesktop, toggleMissionControl, showDesktop, toggleDock, dockOpen } =
    useDesktopStore();
  const { theme, setTheme, resolvedTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const isDark = mounted ? resolvedTheme === "dark" : false;

  return (
    <div className="fixed top-0 left-0 right-0 h-8 bg-white/20 hover:bg-white/40 backdrop-blur-md flex items-center px-4 justify-between z-50 text-white text-sm transition-colors duration-300">
      <div className="flex items-center gap-4">
        <button
          className="hover:bg-white/20 p-1 rounded-sm transition-colors"
          aria-label="AliceOS menu"
        >
          <Rabbit className="w-4 h-4" fill="currentColor" />
        </button>
        <span className="font-semibold">AliceOS</span>

        <div className="h-4 w-[1px] bg-white/30 mx-2" />

        <button
          onClick={toggleMissionControl}
          className="flex items-center gap-1 hover:bg-white/20 px-2 py-0.5 rounded-sm transition-colors"
          title="Mission Control (Ctrl + `)"
        >
          <Command className="w-3 h-3" />
          <span>Mission Control</span>
        </button>

        <button
          onClick={toggleDock}
          className={`flex items-center gap-1 hover:bg-white/20 px-2 py-0.5 rounded-sm transition-colors ${dockOpen ? "bg-white/30" : ""}`}
          title="Dock"
        >
          <PanelBottom className="w-3 h-3" />
          <span>Dock</span>
        </button>

        <button
          onClick={onSearchClick}
          className="flex items-center gap-1 hover:bg-white/20 px-2 py-0.5 rounded-sm transition-colors"
          title="Quick Search (Cmd+K)"
        >
          <Search className="w-3 h-3" />
          <span>Quick Search</span>
        </button>

        <button
          onClick={onTerminalClick}
          className={`flex items-center gap-1 hover:bg-white/20 px-2 py-0.5 rounded-sm transition-colors ${isTerminalOpen ? "bg-white/30" : ""}`}
          title="Terminal"
        >
          <Terminal className="w-3 h-3" />
          <span>Terminal</span>
        </button>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 px-2">
          <Wifi className="w-4 h-4" />
          <Battery className="w-4 h-4" />
        </div>

        <span className="font-medium">{time ? format(time, "MMM d EEE HH:mm") : "--:--"}</span>

        <div className="h-4 w-[1px] bg-white/30 mx-2" />

        <button
          onClick={toggleTheme}
          className="hover:bg-white/20 p-1 rounded-sm transition-colors"
          title={mounted ? `Theme: ${theme} (${isDark ? 'Dark' : 'Light'})` : "Theme"}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          onClick={toggleShowDesktop}
          className={`hover:bg-white/20 p-1 rounded-sm transition-colors ${showDesktop ? "bg-white/30" : ""}`}
          title="Show Desktop"
          aria-label={showDesktop ? "Hide desktop" : "Show desktop"}
          aria-pressed={showDesktop}
        >
          <Home className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
