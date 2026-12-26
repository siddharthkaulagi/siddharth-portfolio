"use client";

import React from "react";

const METRICS = [
    { value: "8", label: "Vendor Nodes Modeled" },
    { value: "320+", label: "Orders Analyzed" },
    { value: "96.7%", label: "Order Fill Rate" },
    { value: "94.1%", label: "On-Time Delivery" },
    { value: "23.47x", label: "Inventory Turnover" },
    { value: "+35%", label: "Solar Energy Capture" },
    { value: "8.18", label: "B.E. IEM CGPA ('26)" },
    { value: "06", label: "Verified Credentials" },
];

export function TelemetryMarquee({ paused }: { paused: boolean }) {
    const items = [...METRICS, ...METRICS];

    return (
        <div
            aria-label="Key engineering metrics"
            className="relative overflow-hidden border-y border-[var(--border)] bg-[var(--card)] backdrop-blur-xl py-5"
        >
            <div
                className="telemetry-marquee-track flex items-center gap-10 sm:gap-14"
                data-paused={paused ? "true" : "false"}
            >
                {items.map((item, idx) => (
                    <div key={`${item.label}-${idx}`} className="flex items-baseline gap-3 shrink-0">
                        <span className="font-headline text-2xl sm:text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                            {item.value}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                            {item.label}
                        </span>
                        <span
                            aria-hidden="true"
                            className="ml-7 sm:ml-10 w-1.5 h-1.5 rounded-full bg-[var(--primary)] shadow-[0_0_8px_var(--primary)]"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
