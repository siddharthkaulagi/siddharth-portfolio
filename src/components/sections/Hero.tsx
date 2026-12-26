"use client";

import React, { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import {
    Sliders,
    FileText,
    ArrowUpRight,
    Terminal,
    Quote,
    GraduationCap,
    School,
    Award,
    Users,
    Medal,
    PenTool,
    Mail,
    Box,
    User,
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
            <div className="relative w-full h-full flex items-center justify-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Initializing 3D Twin...
            </div>
        ),
    }
);

const educationData = [
    {
        title: "B.E. Industrial Engineering & Management",
        institution: "B.M.S. College of Engineering, Bengaluru",
        year: "Graduated 2026",
        score: "CGPA 8.18",
        icon: GraduationCap,
    },
    {
        title: "Pre-University (Class XII / PUC)",
        institution: "PRISM PU Science College, Dharwad",
        year: "Completed 2021",
        score: "96.0%",
        icon: School,
    },
    {
        title: "10th Grade (SSLC)",
        institution: "Rashtriya English Medium School, Belagavi",
        year: "Completed",
        score: "93.44%",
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
    const [mediaMode, setMediaMode] = useState<"portrait" | "twin">("portrait");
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
                    source: source || "About Me Landing Page",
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
            className="relative min-h-[100svh] flex flex-col justify-between pt-24 sm:pt-28 pb-10 px-4 sm:px-8 lg:px-14 scroll-mt-24"
        >
            <span id="hero" className="sr-only" aria-hidden="true" />

            <div className="max-w-[1440px] w-full mx-auto flex-1 space-y-6 relative z-10">
                {/* Main Apple Liquid Glass Split: About Me + Portrait/3D Twin */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    {/* Left 7 Cols: About Me Hero Glass Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:col-span-7 studio-panel rounded-[32px] p-7 sm:p-10 flex flex-col justify-between gap-7"
                    >
                        <div className="space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <span className="eyebrow-rule">
                                    About Me · 2026 Graduate
                                </span>
                                <VisitorCounter />
                            </div>

                            <div className="space-y-3">
                                <h1 className="font-headline text-[clamp(2.75rem,5.6vw,5.1rem)] font-semibold tracking-[-0.04em] leading-[0.95] text-foreground">
                                    Siddharth R Kaulagi
                                </h1>
                                <p className="font-headline text-lg sm:text-xl font-medium text-[var(--primary)] tracking-[-0.01em]">
                                    B.E. Industrial Engineering &amp; Management · Bengaluru
                                </p>
                            </div>

                            <div className="space-y-3 font-body text-sm sm:text-[1.03rem] text-muted-foreground leading-relaxed max-w-2xl">
                                <p>
                                    I am a 2026{" "}
                                    <strong className="text-foreground font-semibold">
                                        B.E. Industrial Engineering &amp; Management
                                    </strong>{" "}
                                    graduate from{" "}
                                    <strong className="text-foreground font-semibold">
                                        B.M.S. College of Engineering, Bengaluru
                                    </strong>{" "}
                                    (CGPA 8.18) focused on optimizing physical supply chains through digital intelligence.
                                </p>
                                <p>
                                    My work spans{" "}
                                    <span className="text-foreground font-medium">supply chain orchestration</span>,{" "}
                                    <span className="text-[var(--primary)] font-medium">inventory optimization (ABC/XYZ/FSN &amp; PFEP)</span>,{" "}
                                    <span className="text-foreground font-medium">Lean Six Sigma</span>,{" "}
                                    <span className="text-foreground font-medium">procurement operations</span>, and{" "}
                                    <span className="text-[var(--primary)] font-medium">AI-assisted decision systems</span>.
                                </p>
                            </div>

                            {/* Leadership, Athletics, Creative & Languages */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[var(--border)] text-xs text-muted-foreground">
                                <div className="flex items-start gap-2">
                                    <Users size={15} className="text-[var(--primary)] shrink-0 mt-0.5" />
                                    <span>
                                        <strong className="text-foreground block">TOPS Convention &apos;24</strong>
                                        Volunteer Coordinator, ISQ BMSCE
                                    </span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <Medal size={15} className="text-[var(--primary)] shrink-0 mt-0.5" />
                                    <span>
                                        <strong className="text-foreground block">Athletics</strong>
                                        State-level Karate &amp; Badminton
                                    </span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <PenTool size={15} className="text-[var(--primary)] shrink-0 mt-0.5" />
                                    <span>
                                        <strong className="text-foreground block">Creative &amp; Lang</strong>
                                        Writing, Sketching · EN / KN / HI
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Glass Action Pills */}
                        <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[var(--border)]">
                            <a
                                href="#simulations"
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] shadow-[0_8px_24px_-8px_color-mix(in_srgb,var(--primary)_70%,transparent)] hover:opacity-92 transition-opacity"
                            >
                                <Sliders size={14} />
                                Launch 3D Labs ↓
                            </a>
                            <button
                                type="button"
                                onClick={() => setIsResumeModalOpen(true)}
                                className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[var(--foreground)] text-[var(--background)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:opacity-88 transition-opacity cursor-pointer"
                            >
                                <FileText size={14} />
                                Resume (4 Tracks)
                            </button>
                            <a
                                href="#contact"
                                className="inline-flex items-center gap-2 px-4 py-3 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-foreground font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors"
                            >
                                <Mail size={14} />
                                Contact
                            </a>
                            <button
                                type="button"
                                onClick={onTerminalOpen}
                                className="inline-flex items-center gap-1.5 px-3.5 py-3 rounded-full border border-[var(--border)] bg-[var(--surface)] font-mono text-[10px] uppercase tracking-[0.12em] text-foreground hover:border-[var(--primary)] transition-colors cursor-pointer"
                                title="Open SID_OS Terminal"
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
                                className="inline-flex items-center gap-1.5 px-3.5 py-3 rounded-full border border-[var(--border)] bg-[var(--surface)] font-mono text-[10px] uppercase tracking-[0.12em] text-foreground hover:border-[var(--primary)] transition-colors cursor-pointer"
                                title="Motivation quotes"
                            >
                                <Quote size={13} className="text-[var(--primary)]" />
                                Inspire
                            </button>
                        </div>
                    </motion.div>

                    {/* Right 5 Cols: Portrait ↔ Live Sky-Blue 3D Twin Glass Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 18, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:col-span-5 studio-panel rounded-[32px] p-4 sm:p-5 flex flex-col gap-3"
                    >
                        {/* Toggle Switcher: Portrait vs 3D Twin */}
                        <div className="flex items-center justify-between gap-3">
                            <div className="inline-flex p-1 rounded-full bg-[var(--muted)] border border-[var(--border)]">
                                <button
                                    type="button"
                                    onClick={() => setMediaMode("portrait")}
                                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-[0.12em] font-semibold transition-all cursor-pointer ${
                                        mediaMode === "portrait"
                                            ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    <User size={12} /> Portrait
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setMediaMode("twin")}
                                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-[0.12em] font-semibold transition-all cursor-pointer ${
                                        mediaMode === "twin"
                                            ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    <Box size={12} /> Live 3D Twin
                                </button>
                            </div>

                            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--primary)] font-semibold hidden sm:inline">
                                Open for Roles
                            </span>
                        </div>

                        {/* Glass Media Stage */}
                        <div className="relative flex-1 min-h-[340px] sm:min-h-[400px] rounded-[24px] overflow-hidden border border-[var(--border)] bg-[radial-gradient(ellipse_at_50%_40%,color-mix(in_srgb,var(--primary)_14%,transparent),transparent_72%)]">
                            {mediaMode === "portrait" ? (
                                <>
                                    <Image
                                        src="/hero2.jpg"
                                        alt="Siddharth R Kaulagi"
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 40vw"
                                        quality={95}
                                        className="object-cover object-top"
                                        priority
                                    />
                                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
                                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-2">
                                        <div className="px-3.5 py-2 rounded-2xl bg-black/50 backdrop-blur-xl border border-white/15 text-white">
                                            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-sky-300">
                                                SCM · Ops · Procurement · Analyst
                                            </div>
                                            <div className="font-mono text-xs font-semibold tabular-nums mt-0.5">
                                                BMSCE &apos;26 · CGPA 8.18
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setMediaMode("twin")}
                                            className="px-3 py-2 rounded-2xl bg-white/15 hover:bg-[var(--primary)] backdrop-blur-xl border border-white/25 text-white font-mono text-[10px] uppercase tracking-[0.12em] font-semibold transition-colors cursor-pointer"
                                        >
                                            View 3D →
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <HeroNetworkScene isDark={isDark} paused={motionPaused} />
                                    <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                                        <span className="px-3 py-1 rounded-full bg-[color-mix(in_srgb,var(--background)_75%,transparent)] backdrop-blur-md border border-[var(--border)]">
                                            8-Node Supply Twin
                                        </span>
                                        <span className="px-3 py-1 rounded-full bg-[color-mix(in_srgb,var(--background)_75%,transparent)] backdrop-blur-md border border-[var(--border)] text-[var(--primary)]">
                                            {motionPaused ? "Paused" : "Move Cursor to Tilt"}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    </motion.div>
                </div>

                {/* Education Glass Strip Right on the Landing Page */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                    {educationData.map((edu) => (
                        <div
                            key={edu.title}
                            className="studio-panel rounded-[24px] p-5 sm:p-6 flex items-start gap-4 hover:border-[var(--border-strong)] transition-colors"
                        >
                            <div className="p-2.5 rounded-2xl bg-[var(--secondary)] text-[var(--primary)] shrink-0">
                                <edu.icon size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h2 className="font-headline text-base sm:text-lg font-semibold leading-snug text-foreground">
                                    {edu.title}
                                </h2>
                                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground mt-1">
                                    {edu.institution}
                                </p>
                                <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-[var(--border)] tabular-nums">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                                        {edu.year}
                                    </span>
                                    <span className="font-mono text-xs font-semibold text-[var(--primary)]">
                                        {edu.score}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Bottom Hint Row */}
            <div className="max-w-[1440px] w-full mx-auto pt-7 mt-7 pr-16 sm:pr-20 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground relative z-10">
                <span>Animated SCM Blueprint Behind Glass · Click Eye Icon in Navbar to Inspect Full Flow</span>
                <a href="#simulations" className="text-[var(--primary)] font-semibold hover:underline">
                    Next: 3D Engineering Labs ↓
                </a>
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
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em]"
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
                        <span className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--primary)] font-semibold">
                            — {ONE_PIECE_QUOTES[currentQuoteIndex].author}
                        </span>
                        <button
                            type="button"
                            onClick={() =>
                                setCurrentQuoteIndex((prev) => (prev + 1) % ONE_PIECE_QUOTES.length)
                            }
                            className="px-4 py-2 rounded-full bg-[var(--surface)] border border-[var(--border-strong)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:border-[var(--primary)] cursor-pointer"
                        >
                            Next Quote →
                        </button>
                    </div>
                </div>
            </StudioDialog>
        </section>
    );
}
