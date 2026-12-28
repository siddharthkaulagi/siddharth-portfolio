"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Building2,
    Calendar,
    ArrowUpRight,
    FileText,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
    experiences,
    experienceSummary,
    RESUME_URL,
    type ExperienceCategory,
} from "@/lib/portfolio-data";

type FilterKey = "all" | ExperienceCategory;

const filters: { key: FilterKey; label: string }[] = [
    { key: "all", label: "All (3)" },
    { key: "simulation", label: "Job Simulations (2)" },
    { key: "learning", label: "AI Internship (1)" },
];

export function Experience() {
    const [filter, setFilter] = useState<FilterKey>("all");

    const filtered = useMemo(() => {
        if (filter === "all") return experiences;
        return experiences.filter((e) => e.category === filter);
    }, [filter]);

    const handleResumeClick = () => {
        fetch("/api/resume-download", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                track: "Official Resume (Google Drive)",
                source: "Work Experience Section",
            }),
            keepalive: true,
        })
            .then(async (res) => {
                if (!res.ok) {
                    const data = await res.json().catch(() => null);
                    console.error(
                        "Resume notification failed:",
                        res.status,
                        data?.error || "Unknown error"
                    );
                }
            })
            .catch(console.error);
    };

    return (
        <section
            id="experience"
            className="relative py-24 sm:py-32 px-4 sm:px-8 lg:px-14 scroll-mt-20 chapter-reveal"
        >
            <div className="max-w-[1440px] mx-auto">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
                    <div className="space-y-4">
                        <span className="eyebrow-rule">03 · Experience &amp; Simulations</span>
                        <h2 className="font-headline text-4xl sm:text-6xl font-bold tracking-[-0.035em] leading-[0.98] text-foreground">
                            Hands-On Track Record.
                        </h2>
                        <p className="font-body text-base text-muted-foreground max-w-xl leading-relaxed">
                            Virtual industry simulations and an AI engineering internship covering aerospace BOMs, enterprise operations, and modern Python/LLM pipelines.
                        </p>
                    </div>

                    <a
                        href={RESUME_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleResumeClick}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--foreground)] text-[var(--background)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:opacity-86 transition-opacity self-start lg:self-auto"
                    >
                        <FileText size={15} />
                        Download Resume
                    </a>
                </div>

                {/* Compact KPI Rail */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 tabular-nums">
                    {[
                        { value: `0${experienceSummary.learningPrograms}`, label: "AI Internship Track" },
                        { value: `0${experienceSummary.virtualSimulations}`, label: "Industry Simulations" },
                        { value: `0${experienceSummary.certifications}`, label: "Verified Credentials" },
                        { value: "2026", label: "Graduation Year" },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="studio-panel rounded-2xl px-6 py-5 flex flex-col gap-1"
                        >
                            <span className="font-headline text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
                                {stat.value}
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                                {stat.label}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Animated Filter Tabs */}
                <div className="inline-flex flex-wrap gap-1 p-1.5 rounded-full studio-panel mb-10">
                    {filters.map((f) => {
                        const active = filter === f.key;
                        return (
                            <button
                                key={f.key}
                                type="button"
                                onClick={() => setFilter(f.key)}
                                className={`relative px-4 py-2 rounded-full font-mono text-[11px] uppercase tracking-[0.12em] font-semibold cursor-pointer transition-colors ${
                                    active ? "text-[var(--background)]" : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                {active && (
                                    <motion.span
                                        layoutId="expFilterPill"
                                        className="absolute inset-0 rounded-full bg-[var(--foreground)]"
                                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                                    />
                                )}
                                <span className="relative z-10">{f.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Vertical Architectural Timeline */}
                <div className="space-y-6">
                    <AnimatePresence mode="popLayout">
                        {filtered.map((exp, index) => (
                            <motion.article
                                key={exp.id}
                                layout
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -12 }}
                                transition={{ duration: 0.35, delay: index * 0.04 }}
                                className="studio-panel rounded-[28px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center"
                            >
                                {/* Credential Preview */}
                                <a
                                    href={exp.certificateLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group relative lg:col-span-4 aspect-[16/10] rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] block"
                                >
                                    <Image
                                        src={exp.image}
                                        alt={`${exp.role} credential`}
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 32vw"
                                        quality={95}
                                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                                    />
                                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-md text-white font-mono text-[10px] uppercase tracking-[0.12em]">
                                        Verify <ArrowUpRight size={12} />
                                    </span>
                                </a>

                                {/* Narrative */}
                                <div className="lg:col-span-8 space-y-4">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold mb-1.5">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Building2 size={12} />
                                                    {exp.organization}
                                                </span>
                                                <span className="text-muted-foreground">·</span>
                                                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                                    <Calendar size={12} />
                                                    {exp.period}
                                                </span>
                                            </div>
                                            <h3 className="font-headline text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                                                {exp.role}
                                            </h3>
                                        </div>
                                        <span className="px-3 py-1 rounded-full bg-[var(--secondary)] text-[var(--secondary-foreground)] font-mono text-[10px] uppercase tracking-[0.14em] font-semibold">
                                            {exp.type}
                                        </span>
                                    </div>

                                    <p className="font-body text-sm text-muted-foreground italic border-l-2 border-[var(--primary)] pl-4">
                                        {exp.focus}
                                    </p>

                                    <ul className="space-y-2 text-sm text-foreground/85">
                                        {exp.highlights.map((item, idx) => (
                                            <li key={idx} className="flex gap-2.5 leading-relaxed">
                                                <span className="text-[var(--primary)] font-bold shrink-0">›</span>
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="flex flex-wrap gap-2 pt-2">
                                        {exp.stack.map((tag) => (
                                            <span
                                                key={tag}
                                                className="font-mono text-[10px] uppercase tracking-[0.12em] px-2.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-muted-foreground"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </motion.article>
                        ))}
                    </AnimatePresence>
                </div>

                <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground text-center">
                    All credentials verified ·{" "}
                    <Link href="#certificates" className="text-[var(--primary)] hover:underline font-semibold">
                        Inspect all 6 certificates ↓
                    </Link>
                </p>
            </div>
        </section>
    );
}
