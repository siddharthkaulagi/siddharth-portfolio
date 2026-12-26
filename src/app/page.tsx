"use client";

import React, { useState, useSyncExternalStore } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { ScmFlowBackground } from "@/components/ScmFlowBackground";
import { Hero } from "@/components/sections/Hero";
import { TelemetryMarquee } from "@/components/sections/TelemetryMarquee";
import { InteractiveSimulations, type SimTab } from "@/components/sections/InteractiveSimulations";
import { Projects } from "@/components/sections/Projects";
import { Experience } from "@/components/sections/Experience";
import { Skills } from "@/components/sections/Skills";
import { Certificates } from "@/components/sections/Certificates";
import { TheOptimizationReality } from "@/components/sections/TheOptimizationReality";
import { Contact } from "@/components/sections/Contact";
import { Terminal } from "@/components/Terminal";

function subscribeReducedMotion(callback: () => void) {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", callback);
    return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function Home() {
    const [isTerminalOpen, setIsTerminalOpen] = useState(false);
    const [isScmViewOnly, setIsScmViewOnly] = useState(false);
    const [activeSimTab, setActiveSimTab] = useState<SimTab>("scm");
    const prefersReducedMotion = useSyncExternalStore(
        subscribeReducedMotion,
        getReducedMotionSnapshot,
        () => false
    );
    const [manualMotionOverride, setManualMotionOverride] = useState<boolean | null>(null);
    const motionPaused = manualMotionOverride ?? prefersReducedMotion;

    return (
        <div
            data-motion={motionPaused ? "paused" : "active"}
            className="min-h-screen relative selection:bg-[var(--secondary)] selection:text-[var(--secondary-foreground)]"
        >
            {/* Full-Viewport Animated End-to-End Supply Chain Blueprint Behind Apple Glass */}
            <ScmFlowBackground paused={motionPaused} showcaseMode={isScmViewOnly} />

            {/* Full SCM Legend Pill when Eye Toggle is active */}
            {isScmViewOnly && (
                <div className="fixed bottom-6 left-6 z-[85] max-w-[90vw] studio-panel rounded-full px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-foreground flex flex-wrap items-center gap-2">
                    <span className="text-[var(--primary)] font-bold">End-to-End SCM Flow:</span>
                    <span>Extraction → Sourcing → Port → Plant → DC → Retail → Customer → ML Feedback</span>
                </div>
            )}

            <Navbar
                onTerminalClick={() => setIsTerminalOpen(true)}
                motionPaused={motionPaused}
                onToggleMotion={() => setManualMotionOverride((prev) => !(prev ?? prefersReducedMotion))}
                isScmViewOnly={isScmViewOnly}
                onToggleScmView={() => setIsScmViewOnly((prev) => !prev)}
            />

            <div
                className={`relative z-10 transition-opacity duration-500 ${
                    isScmViewOnly ? "opacity-0 pointer-events-none select-none h-screen overflow-hidden" : "opacity-100"
                }`}
            >
                <main>
                    {/* 01 // About Me Landing Page */}
                    <Hero
                        onTerminalOpen={() => setIsTerminalOpen(true)}
                        motionPaused={motionPaused}
                    />

                    {/* 02 // Live 3D Engineering Labs */}
                    <InteractiveSimulations
                        activeSimTab={activeSimTab}
                        setActiveSimTab={setActiveSimTab}
                        motionPaused={motionPaused}
                    />

                    {/* Metrics Strip */}
                    <TelemetryMarquee paused={motionPaused} />

                    {/* 03 // Featured Projects */}
                    <Projects
                        onOpenSimulation={(tab) => {
                            setActiveSimTab(tab);
                        }}
                    />

                    {/* 04 // Applied Track Record */}
                    <Experience />

                    {/* 05 // Technical Matrix */}
                    <Skills />

                    {/* 06 // Verified Credentials */}
                    <Certificates />

                    {/* 07 // Optimization Reality */}
                    <TheOptimizationReality />

                    {/* 08 // Contact */}
                    <Contact />
                </main>

                <footer className="border-t border-[var(--border)] bg-[var(--card)] backdrop-blur-xl px-4 sm:px-8 lg:px-14 pt-10 pb-20 sm:pr-24">
                    <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                        <span>© 2026 Siddharth R Kaulagi · B.E. Industrial Engineering &amp; Management</span>
                        <div className="flex items-center gap-6">
                            <a href="#about" className="hover:text-[var(--primary)] transition-colors">
                                Back to Top ↑
                            </a>
                            <button
                                type="button"
                                onClick={() => setIsTerminalOpen(true)}
                                className="hover:text-[var(--primary)] transition-colors uppercase cursor-pointer"
                            >
                                SID_OS Terminal
                            </button>
                        </div>
                    </div>
                </footer>
            </div>

            <Terminal
                isOpen={isTerminalOpen}
                onClose={() => setIsTerminalOpen(false)}
            />
        </div>
    );
}
