"use client";

import React from "react";

const PROFILE_HIGHLIGHTS = [
    { value: "05", label: "Projects Built" },
    { value: "01", label: "AI Learning Internship" },
    { value: "02", label: "Industry Job Simulations" },
    { value: "06", label: "Verified Credentials" },
    { value: "8.18", label: "B.E. IEM CGPA ('26)" },
    { value: "96.0%", label: "PUC / Class XII" },
    { value: "93.44%", label: "SSLC / 10th Grade" },
    { value: "SCM · Ops", label: "Procurement · Lean · PM" },
    { value: "04", label: "Core Skill Domains" },
];

export function TelemetryMarquee({ paused }: { paused: boolean }) {
    const items = [...PROFILE_HIGHLIGHTS, ...PROFILE_HIGHLIGHTS];

    return (
        <div
            aria-label="Profile highlights marquee"
            className="relative overflow-hidden border-y border-[var(--border)] bg-[var(--card)] py-5"
        >
            <div
                className="telemetry-marquee-track flex items-center gap-10 sm:gap-14"
                data-paused={paused ? "true" : "false"}
            >
                {items.map((item, idx) => (
                    <div key={`${item.label}-${idx}`} className="flex items-baseline gap-3 shrink-0">
                        <span className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground tabular-nums">
                            {item.value}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                            {item.label}
                        </span>
                        <span
                            aria-hidden="true"
                            className="ml-7 sm:ml-10 w-1.5 h-1.5 rounded-full bg-[var(--primary)] opacity-80"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
