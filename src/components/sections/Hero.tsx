"use client";

import React, { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import {
    ArrowDown,
    ArrowUpRight,
    FileText,
    Terminal,
    Quote,
    GraduationCap,
    School,
    Award,
    Users,
    Medal,
    PenTool,
    Box,
    User,
    Mail,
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
            <div className="relative w-full h-full overflow-hidden bg-[var(--surface)]">
                <Image
                    src="/redesign/hero-supply-twin.jpg"
                    alt="3D supply chain network model"
                    fill
                    sizes="(max-width: 1024px) 100vw, 44vw"
                    className="object-cover"
                />
            </div>
        ),
    }
);

const EDUCATION = [
    {
        code: "01",
        degree: "B.E. Industrial Engineering & Management",
        school: "B.M.S. College of Engineering, Bengaluru",
        period: "Graduated 2026",
        metric: "CGPA 8.18",
        icon: GraduationCap,
    },
    {
        code: "02",
        degree: "Pre-University Course (Class XII / PUC)",
        school: "PRISM PU Science College, Dharwad",
        period: "Completed 2021",
        metric: "96.0%",
        icon: School,
    },
    {
        code: "03",
        degree: "Secondary School Leaving Certificate (SSLC)",
        school: "Rashtriya English Medium High School, Belagavi",
        period: "Completed",
        metric: "93.44%",
        icon: Award,
    },
];

export function Hero({
    onTerminalOpen,
    motionPaused,
}: {
    onTerminalOpen: () => void;
    motionPaused: boolean;
}) {
    const { resolvedTheme } = useTheme();
    const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
    const [stageView, setStageView] = useState<"portrait" | "3d">("portrait");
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
                    source: source || "About Landing Page",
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
            id="about"
            className="relative min-h-[100svh] flex flex-col justify-between pt-28 sm:pt-32 pb-12 px-4 sm:px-8 lg:px-14 scroll-mt-24 overflow-x-clip"
        >
            {/* Preserve legacy #hero anchor links */}
            <span id="hero" className="sr-only" aria-hidden="true" />

            <div className="max-w-[1440px] w-full mx-auto flex-1 flex flex-col justify-center gap-10 lg:gap-12 relative z-10">
                {/* Main Two-Column About Me Landing Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                    {/* Left Column: About Me Narrative */}
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:col-span-7 space-y-6"
                    >
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="eyebrow-rule">
                                About Me · Bengaluru, India
                            </span>
                            <VisitorCounter />
                        </div>

                        <div className="space-y-4">
                            <h1 className="font-headline text-[clamp(2.9rem,6vw,5.4rem)] font-bold tracking-[-0.04em] leading-[0.95] text-foreground">
                                Siddharth R Kaulagi
                            </h1>
                            <p className="font-headline text-xl sm:text-2xl font-medium tracking-[-0.02em] text-muted-foreground max-w-2xl leading-snug">
                                Industrial engineer turning{" "}
                                <span className="text-foreground font-semibold">
                                    messy operations
                                </span>{" "}
                                into measurable systems, accurate forecasts, and live 3D models.
                            </p>
                        </div>

                        {/* About Prose */}
                        <div className="space-y-3.5 max-w-2xl font-body text-base sm:text-[1.03rem] text-muted-foreground leading-relaxed">
                            <p>
                                I graduated in 2026 with a{" "}
                                <strong className="text-foreground font-semibold">
                                    B.E. in Industrial Engineering &amp; Management
                                </strong>{" "}
                                from{" "}
                                <strong className="text-foreground font-semibold">
                                    B.M.S. College of Engineering, Bengaluru
                                </strong>{" "}
                                (CGPA <span className="tabular-nums font-semibold text-foreground">8.18</span>). My work sits where physical operations meet structured decision-making — from multi-node supply chains to hardware prototypes.
                            </p>
                            <p>
                                Day to day, I build around{" "}
                                <strong className="text-foreground font-medium">supply chain orchestration</strong>,{" "}
                                <strong className="text-foreground font-medium">ABC/XYZ/FSN &amp; PFEP inventory design</strong>,{" "}
                                <strong className="text-foreground font-medium">Lean Six Sigma</strong>,{" "}
                                <strong className="text-foreground font-medium">procurement &amp; vendor analysis</strong>, and{" "}
                                <strong className="text-foreground font-medium">AI-assisted analytics workflows</strong>.
                            </p>
                        </div>

                        {/* Compact Highlights Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                            <div className="studio-panel rounded-2xl p-4 flex items-start gap-3">
                                <Users size={16} className="text-[var(--primary)] shrink-0 mt-0.5" />
                                <div className="text-xs leading-relaxed">
                                    <div className="font-semibold text-foreground">TOPS Convention 2024</div>
                                    <div className="text-muted-foreground">Volunteer Coordinator · ISQ</div>
                                </div>
                            </div>
                            <div className="studio-panel rounded-2xl p-4 flex items-start gap-3">
                                <Medal size={16} className="text-[var(--primary)] shrink-0 mt-0.5" />
                                <div className="text-xs leading-relaxed">
                                    <div className="font-semibold text-foreground">State Athletics</div>
                                    <div className="text-muted-foreground">Karate &amp; Badminton</div>
                                </div>
                            </div>
                            <div className="studio-panel rounded-2xl p-4 flex items-start gap-3">
                                <PenTool size={16} className="text-[var(--primary)] shrink-0 mt-0.5" />
                                <div className="text-xs leading-relaxed">
                                    <div className="font-semibold text-foreground">Off the Clock</div>
                                    <div className="text-muted-foreground">Writing, Sketching &amp; Art</div>
                                </div>
                            </div>
                        </div>

                        {/* Primary Actions */}
                        <div className="flex flex-wrap items-center gap-2 pt-2">
                            <a
                                href="#simulations"
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--foreground)] text-[var(--background)] font-mono text-[10px] font-semibold uppercase tracking-[0.13em] hover:opacity-86 transition-opacity whitespace-nowrap"
                            >
                                Explore 3D Labs
                                <ArrowDown size={13} />
                            </a>
                            <button
                                type="button"
                                onClick={() => setIsResumeModalOpen(true)}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--card)] text-foreground font-mono text-[10px] font-semibold uppercase tracking-[0.13em] hover:bg-[var(--surface)] transition-colors cursor-pointer whitespace-nowrap"
                            >
                                <FileText size={13} />
                                Resumes (4 Tracks)
                            </button>
                            <a
                                href="#contact"
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-foreground font-mono text-[10px] font-semibold uppercase tracking-[0.13em] hover:border-[var(--border-strong)] transition-colors whitespace-nowrap"
                            >
                                <Mail size={13} />
                                Contact
                            </a>
                            <button
                                type="button"
                                onClick={onTerminalOpen}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-muted-foreground hover:text-foreground hover:border-[var(--border-strong)] font-mono text-[10px] font-semibold uppercase tracking-[0.13em] transition-colors cursor-pointer whitespace-nowrap"
                            >
                                <Terminal size={12} />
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
                                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-muted-foreground hover:text-foreground hover:border-[var(--border-strong)] font-mono text-[10px] font-semibold uppercase tracking-[0.13em] transition-colors cursor-pointer whitespace-nowrap"
                                title="Motivation quotes"
                            >
                                <Quote size={12} />
                                Quotes
                            </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                            <span>Open for: SCM · Operations · Procurement · Analyst</span>
                            <span className="hidden sm:inline opacity-40">/</span>
                            <span>Languages: English · Kannada · Hindi</span>
                        </div>
                    </motion.div>

                    {/* Right Column: Portrait ↔ Live 3D Stage */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:col-span-5"
                    >
                        <div className="studio-panel rounded-[28px] p-3.5 sm:p-4 space-y-3.5">
                            {/* Segmented Toggle inside Card */}
                            <div className="flex items-center justify-between gap-2 px-1">
                                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                                    {stageView === "portrait" ? "Profile Frame" : "8-Node Topology"}
                                </span>
                                <div
                                    role="tablist"
                                    aria-label="Profile visual mode"
                                    className="inline-flex p-1 rounded-full bg-[var(--surface)] border border-[var(--border)]"
                                >
                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={stageView === "portrait"}
                                        onClick={() => setStageView("portrait")}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                                            stageView === "portrait"
                                                ? "bg-[var(--foreground)] text-[var(--background)]"
                                                : "text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        <User size={11} />
                                        Portrait
                                    </button>
                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={stageView === "3d"}
                                        onClick={() => setStageView("3d")}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                                            stageView === "3d"
                                                ? "bg-[var(--foreground)] text-[var(--background)]"
                                                : "text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        <Box size={11} />
                                        3D Model
                                    </button>
                                </div>
                            </div>

                            {/* Visual Viewport */}
                            <div className="relative aspect-[4/4.35] sm:aspect-[4/4.2] w-full rounded-[20px] overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
                                {stageView === "portrait" ? (
                                    <>
                                        <Image
                                            src="/hero2.jpg"
                                            alt="Siddharth R Kaulagi portrait"
                                            fill
                                            sizes="(max-width: 1024px) 100vw, 42vw"
                                            quality={95}
                                            priority
                                            className="object-cover object-top"
                                        />
                                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                                        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-3">
                                            <div>
                                                <div className="font-headline text-lg font-semibold text-white leading-tight">
                                                    Siddharth R Kaulagi
                                                </div>
                                                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/80">
                                                    BMSCE Class of &apos;26 · Bengaluru
                                                </div>
                                            </div>
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm border border-white/15 font-mono text-[10px] uppercase tracking-[0.12em] text-white shrink-0">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
                                                Open
                                            </span>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <HeroNetworkScene isDark={isDark} paused={motionPaused} />
                                        <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                                            <span className="px-3 py-1.5 rounded-full bg-[color-mix(in_srgb,var(--background)_88%,transparent)] border border-[var(--border)] font-mono text-[10px] uppercase tracking-[0.14em] text-foreground">
                                                Move cursor to tilt
                                            </span>
                                            <span className="px-3 py-1.5 rounded-full bg-[color-mix(in_srgb,var(--background)_88%,transparent)] border border-[var(--border)] font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--primary)]">
                                                {motionPaused ? "Paused" : "Live WebGL"}
                                            </span>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Education Row directly inside the About Landing Page */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                    {EDUCATION.map((edu) => (
                        <div
                            key={edu.code}
                            className="studio-panel rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-[var(--border-strong)] transition-colors"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="w-9 h-9 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-foreground shrink-0">
                                    <edu.icon size={17} />
                                </div>
                                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground tabular-nums">
                                    EDU {edu.code}
                                </span>
                            </div>

                            <div className="space-y-1.5">
                                <h2 className="font-headline text-base sm:text-lg font-semibold leading-snug text-foreground">
                                    {edu.degree}
                                </h2>
                                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground leading-relaxed">
                                    {edu.school}
                                </p>
                            </div>

                            <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
                                <span className="text-muted-foreground">{edu.period}</span>
                                <span className="font-semibold text-[var(--primary)]">{edu.metric}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Bottom Baseline */}
            <div className="max-w-[1440px] w-full mx-auto pt-8 mt-8 pr-16 sm:pr-20 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground relative z-10">
                <span>Supply Chain · Inventory Design · Lean Six Sigma · AI Systems</span>
                <a href="#simulations" className="hover:text-foreground transition-colors">
                    Scroll to 3D Labs ↓
                </a>
            </div>

            {/* Native Dialog: 4 Specialized Resume Tracks */}
            <StudioDialog
                open={isResumeModalOpen}
                onClose={() => setIsResumeModalOpen(false)}
                titleId="resume-dialog-title"
                eyebrow="Specialized Tracks"
                title="Download Resume"
                subtitle="Every track triggers a live download notification"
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
                            className="group p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--border-strong)] transition-colors space-y-2"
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
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--foreground)] text-[var(--background)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:opacity-86 transition-opacity"
                    >
                        Open Primary Resume on Drive
                        <ArrowUpRight size={14} />
                    </a>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                        PDF · Updated 2026
                    </span>
                </div>
            </StudioDialog>

            {/* Native Dialog: Quotes */}
            <StudioDialog
                open={isWisdomOpen}
                onClose={() => setIsWisdomOpen(false)}
                titleId="wisdom-dialog-title"
                eyebrow="Perspective"
                title="Lines I Come Back To"
                maxWidthClass="max-w-xl"
            >
                <div className="space-y-6">
                    <blockquote className="font-headline text-2xl sm:text-3xl font-semibold leading-tight text-foreground">
                        &ldquo;{ONE_PIECE_QUOTES[currentQuoteIndex].text}&rdquo;
                    </blockquote>
                    <div className="flex items-center justify-between pt-5 border-t border-[var(--border)]">
                        <span className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--primary)] font-semibold">
                            — {ONE_PIECE_QUOTES[currentQuoteIndex].author}
                        </span>
                        <button
                            type="button"
                            onClick={() =>
                                setCurrentQuoteIndex((prev) => (prev + 1) % ONE_PIECE_QUOTES.length)
                            }
                            className="px-4 py-2 rounded-full bg-[var(--foreground)] text-[var(--background)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:opacity-86 cursor-pointer"
                        >
                            Next Line →
                        </button>
                    </div>
                </div>
            </StudioDialog>
        </section>
    );
}
