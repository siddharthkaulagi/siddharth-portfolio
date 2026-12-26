"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return <div className="w-[34px] h-[34px] rounded-full border border-[var(--border)] bg-[var(--surface)]" />;
    }

    const isDark = resolvedTheme !== "light";

    return (
        <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="p-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-foreground hover:border-[var(--primary)] transition-colors cursor-pointer"
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            title={isDark ? "Switch to Pearl White Glass" : "Switch to Obsidian Black Glass"}
        >
            {isDark ? (
                <Sun size={14} className="text-[var(--primary)]" />
            ) : (
                <Moon size={14} className="text-[var(--primary)]" />
            )}
        </button>
    );
}
