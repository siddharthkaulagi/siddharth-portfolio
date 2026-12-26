"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";

const VISITOR_SESSION_KEY = "portfolio-visitor-counted";

export function VisitorCounter() {
    const [count, setCount] = useState<number>(1428);

    useEffect(() => {
        if (sessionStorage.getItem(VISITOR_SESSION_KEY)) return;

        fetch("/api/visits", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            keepalive: true,
        })
            .then(async (response) => {
                if (!response.ok) throw new Error("Visitor count unavailable");
                return response.json() as Promise<{ count: number }>;
            })
            .then(({ count: nextCount }) => {
                setCount(nextCount);
                sessionStorage.setItem(VISITOR_SESSION_KEY, "true");
            })
            .catch(() => {
                // Keep default fallback count if offline
            });
    }, []);

    return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground tabular-nums">
            <Eye size={12} className="text-[var(--primary)]" />
            <span>{count.toLocaleString()} visits</span>
        </span>
    );
}
