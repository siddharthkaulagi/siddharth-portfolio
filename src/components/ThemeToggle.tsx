"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

const subscribeNoop = () => () => {};

export function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();
    const mounted = React.useSyncExternalStore(subscribeNoop, () => true, () => false);

    if (!mounted) {
        return (
            <div className="w-[74px] h-[34px] rounded-full border border-[var(--border)] bg-[var(--surface)]" />
        );
    }

    const isDark = resolvedTheme !== "light";

    return (
        <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            role="switch"
            aria-checked={isDark}
            aria-label={isDark ? "Switch to White mode" : "Switch to Black mode"}
            title={isDark ? "Switch to Studio White mode" : "Switch to Obsidian Black mode"}
            className="relative inline-flex items-center justify-between w-[74px] h-[34px] p-1 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] cursor-pointer transition-colors"
        >
            {/* Sliding active thumb */}
            <span
                aria-hidden="true"
                className={`absolute top-[3px] left-[3px] w-[26px] h-[26px] rounded-full bg-[var(--foreground)] transition-transform duration-300 ease-out ${
                    isDark ? "translate-x-[40px]" : "translate-x-0"
                }`}
            />
            <span
                className={`relative z-10 w-[26px] h-[26px] flex items-center justify-center transition-colors ${
                    !isDark ? "text-[var(--background)]" : "text-muted-foreground"
                }`}
            >
                <Sun size={13} />
            </span>
            <span
                className={`relative z-10 w-[26px] h-[26px] flex items-center justify-center transition-colors ${
                    isDark ? "text-[var(--background)]" : "text-muted-foreground"
                }`}
            >
                <Moon size={13} />
            </span>
        </button>
    );
}
