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
        return <div className="w-[34px] h-[34px] rounded-lg border border-[var(--border)] bg-[var(--surface)]" />;
    }

    const isDark = resolvedTheme !== "light";

    return (
        <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-foreground hover:border-[var(--primary)] transition-colors cursor-pointer"
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            title={isDark ? "Switch to Warm Tungsten Light" : "Switch to Obsidian Titanium Dark"}
        >
            {isDark ? (
                <Sun size={15} className="text-[var(--brass)]" />
            ) : (
                <Moon size={15} className="text-[var(--primary)]" />
            )}
        </button>
    );
}
