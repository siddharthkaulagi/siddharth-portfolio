"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Menu,
    X,
    Github,
    Linkedin,
    Terminal,
    Pause,
    Play,
    Eye,
    EyeOff,
} from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

const navLinks = [
    { name: "About", href: "#about" },
    { name: "3D Labs", href: "#simulations", short: "Labs" },
    { name: "Projects", href: "#projects" },
    { name: "Experience", href: "#experience", short: "Exp" },
    { name: "Skills", href: "#skills" },
    { name: "Certs", href: "#certificates" },
    { name: "Contact", href: "#contact" },
];

export function Navbar({
    onTerminalClick,
    motionPaused,
    onToggleMotion,
    isScmViewOnly,
    onToggleScmView,
}: {
    onTerminalClick?: () => void;
    motionPaused: boolean;
    onToggleMotion: () => void;
    isScmViewOnly: boolean;
    onToggleScmView: () => void;
}) {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 32);
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    if (isScmViewOnly) {
        return (
            <div className="fixed top-5 right-6 z-[90] flex items-center gap-2">
                <button
                    type="button"
                    onClick={onToggleMotion}
                    aria-label={motionPaused ? "Resume SCM animation" : "Pause SCM animation"}
                    className="p-2.5 rounded-full studio-panel text-foreground hover:border-[var(--primary)] cursor-pointer"
                >
                    {motionPaused ? <Play size={16} /> : <Pause size={16} />}
                </button>
                <button
                    type="button"
                    onClick={onToggleScmView}
                    aria-label="Exit full SCM flow view"
                    title="Return to portfolio"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] font-mono text-[10px] font-semibold uppercase tracking-[0.16em] shadow-lg cursor-pointer"
                >
                    <EyeOff size={15} />
                    <span>Show Portfolio</span>
                </button>
            </div>
        );
    }

    return (
        <>
            {/* Sky-Blue Scroll Progress Rail */}
            <div
                aria-hidden="true"
                className="scroll-progress-rail fixed top-0 left-0 right-0 h-[2px] z-[70] bg-[var(--primary)] pointer-events-none"
            />

            <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
                <div
                    className={`pointer-events-auto max-w-[1440px] mx-auto flex items-center justify-between gap-3 rounded-full studio-panel transition-all duration-300 ${
                        isScrolled
                            ? "px-4 sm:px-5 py-2 border-[var(--border-strong)]"
                            : "px-4 sm:px-5 py-2.5"
                    }`}
                >
                    {/* Monogram */}
                    <Link
                        href="#about"
                        className="flex items-center gap-2.5 shrink-0"
                        aria-label="Siddharth R Kaulagi home"
                    >
                        <span className="w-8 h-8 rounded-full bg-[var(--foreground)] text-[var(--background)] flex items-center justify-center font-headline font-bold text-xs tracking-tighter">
                            SK
                        </span>
                        <div className="hidden sm:flex flex-col leading-none">
                            <span className="font-headline font-semibold text-sm tracking-tight text-foreground">
                                Siddharth Kaulagi
                            </span>
                            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--primary)] mt-0.5">
                                B.E. IEM · 2026
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Links */}
                    <nav aria-label="Primary" className="hidden xl:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className="px-3.5 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground hover:bg-[var(--muted)] transition-colors whitespace-nowrap"
                            >
                                <span className="2xl:hidden">{link.short ?? link.name}</span>
                                <span className="hidden 2xl:inline">
                                    {link.name === "Certs" ? "Credentials" : link.name}
                                </span>
                            </Link>
                        ))}
                    </nav>

                    {/* Desktop Utility Controls */}
                    <div className="hidden xl:flex items-center gap-1.5 shrink-0">
                        <button
                            type="button"
                            onClick={onTerminalClick}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] font-mono text-[10px] uppercase tracking-[0.12em] font-semibold hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors cursor-pointer"
                            title="Open SID_OS Terminal"
                        >
                            <Terminal size={12} />
                            CMD
                        </button>

                        <button
                            type="button"
                            onClick={onToggleScmView}
                            className="p-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-foreground hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors cursor-pointer"
                            aria-label="Inspect full animated SCM flow background"
                            title="Inspect Full SCM Flow Blueprint"
                        >
                            <Eye size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={onToggleMotion}
                            className="p-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-foreground hover:border-[var(--primary)] transition-colors cursor-pointer"
                            aria-label={motionPaused ? "Resume animations" : "Pause animations"}
                            title={motionPaused ? "Resume motion" : "Pause motion"}
                        >
                            {motionPaused ? <Play size={14} /> : <Pause size={14} />}
                        </button>

                        <ThemeToggle />

                        <a
                            href="https://github.com/siddharthkaulagi"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="GitHub"
                            className="p-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-foreground hover:border-[var(--primary)] transition-colors"
                        >
                            <Github size={14} />
                        </a>
                        <a
                            href="https://www.linkedin.com/in/siddharth-kaulagi-041ba4220/"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="LinkedIn"
                            className="p-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-foreground hover:border-[var(--primary)] transition-colors"
                        >
                            <Linkedin size={14} />
                        </a>
                    </div>

                    {/* Mobile Actions */}
                    <div className="xl:hidden flex items-center gap-1.5 shrink-0">
                        <button
                            type="button"
                            onClick={onToggleScmView}
                            aria-label="Inspect SCM flow background"
                            className="p-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-foreground cursor-pointer"
                        >
                            <Eye size={15} />
                        </button>
                        <ThemeToggle />
                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                            className="p-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-foreground cursor-pointer"
                        >
                            {isMobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Drawer */}
                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: -10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.98 }}
                            transition={{ duration: 0.2 }}
                            className="pointer-events-auto xl:hidden max-w-[1440px] mx-auto mt-2 studio-panel rounded-3xl p-4"
                        >
                            <div className="grid grid-cols-2 gap-2">
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="px-3.5 py-2.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] font-mono text-[11px] uppercase tracking-[0.14em] text-foreground hover:border-[var(--primary)]"
                                    >
                                        {link.name === "Certs" ? "Credentials" : link.name}
                                    </Link>
                                ))}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsMobileMenuOpen(false);
                                        onTerminalClick?.();
                                    }}
                                    className="col-span-2 mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)] font-mono text-[11px] font-semibold uppercase tracking-[0.16em]"
                                >
                                    <Terminal size={14} /> Launch SID_OS Terminal
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>
        </>
    );
}
