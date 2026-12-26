"use client";

import React, { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import {
    ArrowUpRight,
    FileText,
    Sliders,
    Terminal,
    Quote,
    Github,
    Linkedin,
} from "lucide-react";
import Image from "next/image";
import { ONE_PIECE_QUOTES } from "@/components/Terminal";
import { VisitorCounter } from "@/components/VisitorCounter";
import { StudioDialog } from "@/components/ui/StudioDialog";
import { RESUME_URL, specializedResumes } from "@/lib/portfolio-data";

const subscribeNoop = () => () => {};

const HeroNetworkScene = dynamic(
    () => import("@/components/three/HeroNetworkScene").then((m) => m.HeroNetworkScene),
    {
        ssr: false,
        loading: () => (
            <div className="relative w-full h-full overflow-hidden">
                <Image
                    src="/redesign/hero-supply-twin.jpg"
                    alt="3D Supply Chain Digital Twin sculpture"
                    fill
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover opacity-90"
                    priority
                />
            </div>
        ),
    }
);

export function Hero({
    onTerminalOpen,
    motionPaused,
}: {
    onTerminalOpen: () => void;
    motionPaused: boolean;
}) {
    const { resolvedTheme } = useTheme();
    const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
    const [isWisdomOpen, setIsWisdomOpen] = useState(false);
    const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
    const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);

    const isDark = !mounted || resolvedTheme !== "light";

    function notifyResumeDownload(trackName?: string, source?: string) {
        try {
            fetch("/api/resume-download", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    track: trackName || "Official Resume",
                    source: source || "Hero Section",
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
        } catch (e) {
            console.error(e);
        }
    }

    return (
        <section
            id="hero"
            className="relative min-h-[100svh] flex flex-col justify-between pt-24 sm:pt-28 pb-10 px-4 sm:px-8 lg:px-14 overflow-x-clip"
        >
            {/* Ambient studio edge vignette */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[78vh] bg-[radial-gradient(ellipse_65%_55%_at_72%_42%,color-mix(in_srgb,var(--primary)_14%,transparent),transparent_70%)]"
            />

            <div className="max-w-[1440px] w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center relative z-10">
                {/* Left Editorial Identity Column */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-6 space-y-7"
                >
                    <div className="flex flex-wrap items-center gap-4">
                        <span className="eyebrow-rule">
                            B.E. Industrial Engineering · 2026 Graduate
                        </span>
                        <VisitorCounter />
                    </div>

                    <div className="space-y-4">
                        <h1 className="font-headline text-[clamp(3.1rem,7.2vw,6.4rem)] font-semibold tracking-[-0.04em] leading-[0.93] text-foreground">
                            Siddharth
                            <br />
                            <span className="text-foreground/72">Kaulagi</span>
                        </h1>
                        <p className="font-headline text-xl sm:text-2xl font-medium tracking-[-0.015em] text-[var(--primary)]">
                            Systems, Supply Chains &amp; Intelligent Engineering.
                        </p>
                        <p className="font-body text-base sm:text-[1.0625rem] text-muted-foreground leading-relaxed max-w-xl">
                            2026 <strong className="text-foreground font-semibold">B.E. Industrial Engineering &amp; Management</strong> graduate from B.M.S. College of Engineering, Bengaluru (CGPA 8.18). Building interactive digital twins, ABC/XYZ/FSN inventory models, procurement workflows, and AI-assisted decision platforms.
                        </p>
                    </div>

                    {/* Primary Action Row */}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                        <a
                            href="#simulations"
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:opacity-92 transition-opacity shadow-lg"
                        >
                            <Sliders size={15} />
                            Explore 3D Lab
                        </a>
                        <a
                            href="#projects"
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-foreground font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:border-[var(--primary)] transition-colors"
                        >
                            View Projects
                            <ArrowUpRight size={15} />
                        </a>
                        <button
                            type="button"
                            onClick={() => setIsResumeModalOpen(true)}
                            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[var(--border)] bg-transparent text-[var(--accent)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-[var(--surface)] transition-colors cursor-pointer"
                        >
                            <FileText size={15} />
                            Resume (4 Tracks)
                        </button>
                    </div>

                    {/* Utility Links & Portrait Chip */}
                    <div className="flex flex-wrap items-center gap-5 pt-5 border-t border-[var(--border)]">
                        <div className="flex items-center gap-3">
                            <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-[var(--border-strong)] shrink-0">
                                <Image
                                    src="/hero2.jpg"
                                    alt="Siddharth R Kaulagi portrait"
                                    fill
                                    sizes="48px"
                                    className="object-cover object-top"
                                    priority
                                />
                            </div>
                            <div className="leading-tight">
                                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--brass)] font-semibold">
                                    Open for Roles
                                </div>
                                <div className="font-body text-xs text-muted-foreground mt-0.5">
                                    SCM · Operations · Procurement · Analyst
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 ml-auto">
                            <button
                                type="button"
                                onClick={onTerminalOpen}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] font-mono text-[10px] uppercase tracking-[0.12em] text-foreground hover:border-[var(--primary)] transition-colors cursor-pointer"
                            >
                                <Terminal size={13} className="text-[var(--primary)]" />
                                SID_OS
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setCurrentQuoteIndex(
                                        Math.floor(Math.random() * ONE_PIECE_QUOTES.length)
                                    );
                                    setIsWisdomOpen(true);
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] font-mono text-[10px] uppercase tracking-[0.12em] text-foreground hover:border-[var(--brass)] transition-colors cursor-pointer"
                                title="One Piece motivation quotes"
                            >
                                <Quote size={13} className="text-[var(--brass)]" />
                                Inspire
                            </button>
                            <a
                                href="https://github.com/siddharthkaulagi"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="GitHub"
                                className="p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-foreground hover:border-[var(--primary)] transition-colors lg:hidden"
                            >
                                <Github size={14} />
                            </a>
                            <a
                                href="https://www.linkedin.com/in/siddharth-kaulagi-041ba4220/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="LinkedIn"
                                className="p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-foreground hover:border-[var(--primary)] transition-colors lg:hidden"
                            >
                                <Linkedin size={14} />
                            </a>
                        </div>
                    </div>
                </motion.div>

                {/* Right Real-Time Interactive 3D Digital Twin Stage */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-6 relative"
                >
                    <div className="relative studio-panel rounded-[28px] overflow-hidden aspect-[4/3] sm:aspect-[16/11] lg:aspect-[6/5] bg-[radial-gradient(ellipse_at_50%_45%,color-mix(in_srgb,var(--primary)_11%,var(--surface)),var(--surface)_72%)]">
                        {/* Real-Time Interactive 3D WebGL Sculpture */}
                        <HeroNetworkScene isDark={isDark} paused={motionPaused} />

                        {/* Corner Spec Callouts */}
                        <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-3">
                            <span className="px-3 py-1.5 rounded-lg bg-[color-mix(in_srgb,var(--background)_75%,transparent)] backdrop-blur-md border border-[var(--border)] font-mono text-[10px] uppercase tracking-[0.18em] text-foreground">
                                Digital Twin · 8-Node Topology
                            </span>
                            <span className="hidden sm:inline-block px-3 py-1.5 rounded-lg bg-[color-mix(in_srgb,var(--background)_75%,transparent)] backdrop-blur-md border border-[var(--border)] font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--primary)]">
                                {motionPaused ? "Paused" : "Live WebGL"}
                            </span>
                        </div>

                        {/* Floating Studio Portrait / Identity Strip */}
                        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 pointer-events-none">
                            <div className="px-3.5 py-2.5 rounded-xl bg-[color-mix(in_srgb,var(--background)_80%,transparent)] backdrop-blur-md border border-[var(--border)]">
                                <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                                    Base · Alma Mater
                                </div>
                                <div className="font-mono text-xs font-semibold text-foreground tabular-nums mt-0.5">
                                    Bengaluru · BMSCE &apos;26 (8.18)
                                </div>
                            </div>
                            <a
                                href="#simulations"
                                className="pointer-events-auto px-3.5 py-2.5 rounded-xl bg-[color-mix(in_srgb,var(--background)_82%,transparent)] backdrop-blur-md border border-[var(--border-strong)] font-mono text-[10px] uppercase tracking-[0.16em] text-foreground hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors"
                            >
                                Launch Simulators ↓
                            </a>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Bottom Baseline Rule */}
            <div className="max-w-[1440px] w-full mx-auto pt-8 mt-8 pr-16 sm:pr-20 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground relative z-10">
                <span>Supply Chain · Inventory Optimization · Lean Six Sigma · AI Systems</span>
                <span className="tabular-nums">Interactive 3D · Move cursor to tilt</span>
            </div>

            {/* Native Dialog: 4 Specialized Resume Tracks */}
            <StudioDialog
                open={isResumeModalOpen}
                onClose={() => setIsResumeModalOpen(false)}
                titleId="resume-dialog-title"
                eyebrow="Role-Specific Credentials"
                title="Download Specialized Resume"
                subtitle="Resend download notification enabled for every track"
                maxWidthClass="max-w-2xl"
            >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {specializedResumes.map((r) => (
                        <a
                            key={r.id}
                            href={r.file}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => notifyResumeDownload(r.title, "Specialized 4-Tracks Modal")}
                            className="group p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] transition-colors space-y-2"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <span className="font-headline font-semibold text-base text-foreground group-hover:text-[var(--primary)] transition-colors">
                                    {r.title}
                                </span>
                                <ArrowUpRight
                                    size={16}
                                    className="text-muted-foreground group-hover:text-[var(--primary)] shrink-0 mt-0.5"
                                />
                            </div>
                            <p className="font-mono text-[10px] leading-relaxed text-muted-foreground">
                                {r.role}
                            </p>
                        </a>
                    ))}
                </div>

                <div className="mt-6 pt-5 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
                    <a
                        href={RESUME_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                            notifyResumeDownload(
                                "Primary Official Resume (Google Drive)",
                                "Specialized 4-Tracks Modal"
                            )
                        }
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em]"
                    >
                        Open Primary Resume on Drive
                        <ArrowUpRight size={14} />
                    </a>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                        PDF · Updated 2026
                    </span>
                </div>
            </StudioDialog>

            {/* Native Dialog: Motivation Quotes */}
            <StudioDialog
                open={isWisdomOpen}
                onClose={() => setIsWisdomOpen(false)}
                titleId="wisdom-dialog-title"
                eyebrow="Source of Motivation"
                title="Fuel for the Build"
                maxWidthClass="max-w-xl"
            >
                <div className="space-y-6">
                    <blockquote className="font-headline text-2xl sm:text-3xl font-semibold leading-tight text-foreground">
                        &ldquo;{ONE_PIECE_QUOTES[currentQuoteIndex].text}&rdquo;
                    </blockquote>
                    <div className="flex items-center justify-between pt-5 border-t border-[var(--border)]">
                        <span className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] font-semibold">
                            — {ONE_PIECE_QUOTES[currentQuoteIndex].author}
                        </span>
                        <button
                            type="button"
                            onClick={() =>
                                setCurrentQuoteIndex((prev) => (prev + 1) % ONE_PIECE_QUOTES.length)
                            }
                            className="px-4 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border-strong)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:border-[var(--primary)] cursor-pointer"
                        >
                            Next Quote →
                        </button>
                    </div>
                </div>
            </StudioDialog>
        </section>
    );
}
