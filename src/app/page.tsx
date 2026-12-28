"use client";

import React, { useState, useSyncExternalStore } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Hero } from "@/components/sections/Hero";
import { InteractiveSimulations, type SimTab } from "@/components/sections/InteractiveSimulations";
import { TelemetryMarquee } from "@/components/sections/TelemetryMarquee";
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
    const [activeSimTab, setActiveSimTab] = useState<SimTab>("iot");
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
            className="min-h-screen selection:bg-[var(--secondary)] selection:text-[var(--secondary-foreground)]"
        >
            <Navbar
                onTerminalClick={() => setIsTerminalOpen(true)}
                motionPaused={motionPaused}
                onToggleMotion={() => setManualMotionOverride((prev) => !(prev ?? prefersReducedMotion))}
            />

            <main>
                {/* About Me Landing Page */}
                <Hero
                    onTerminalOpen={() => setIsTerminalOpen(true)}
                    motionPaused={motionPaused}
                />

                {/* 3D Engineering Labs directly below About */}
                <InteractiveSimulations
                    activeSimTab={activeSimTab}
                    setActiveSimTab={setActiveSimTab}
                    motionPaused={motionPaused}
                />

                <TelemetryMarquee paused={motionPaused} />

                <Projects
                    onOpenSimulation={(tab) => {
                        setActiveSimTab(tab);
                    }}
                />
                <Experience />
                <Skills />
                <Certificates />
                <TheOptimizationReality />
                <Contact />
            </main>

            <footer className="border-t border-[var(--border)] bg-[var(--card)] px-4 sm:px-8 lg:px-14 pt-10 pb-20 sm:pr-24">
                <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    <span>© 2026 Siddharth R Kaulagi · B.E. Industrial Engineering &amp; Management</span>
                    <div className="flex items-center gap-6">
                        <a href="#about" className="hover:text-foreground transition-colors">
                            Back to Top ↑
                        </a>
                        <button
                            type="button"
                            onClick={() => setIsTerminalOpen(true)}
                            className="hover:text-foreground transition-colors uppercase cursor-pointer"
                        >
                            SID_OS Terminal
                        </button>
                    </div>
                </div>
            </footer>

            <Terminal
                isOpen={isTerminalOpen}
                onClose={() => setIsTerminalOpen(false)}
            />
        </div>
    );
}
