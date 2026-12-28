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
} from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

const navLinks = [
    { name: "About", href: "#about" },
    { name: "3D Labs", href: "#simulations", short: "Labs" },
    { name: "Projects", href: "#projects" },
    { name: "Experience", href: "#experience", short: "Exp" },
    { name: "Skills", href: "#skills" },
    { name: "Credentials", href: "#certificates", short: "Certs" },
    { name: "Contact", href: "#contact" },
];

export function Navbar({
    onTerminalClick,
    motionPaused,
    onToggleMotion,
}: {
    onTerminalClick?: () => void;
    motionPaused: boolean;
    onToggleMotion: () => void;
}) {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 28);
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <>
            {/* Hairline scroll progress rail */}
            <div
                aria-hidden="true"
                className="scroll-progress-rail fixed top-0 left-0 right-0 h-[2px] z-[70] bg-[var(--primary)] pointer-events-none"
            />

            <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
                <div
                    className={`pointer-events-auto max-w-[1440px] mx-auto flex items-center justify-between gap-3 rounded-full border transition-all duration-300 ${
                        isScrolled
                            ? "bg-[color-mix(in_srgb,var(--background)_92%,transparent)] backdrop-blur-md border-[var(--border-strong)] px-4 sm:px-5 py-2 shadow-[0_12px_36px_-18px_rgba(0,0,0,0.35)]"
                            : "bg-[color-mix(in_srgb,var(--background)_82%,transparent)] backdrop-blur-sm border-[var(--border)] px-4 sm:px-5 py-2"
                    }`}
                >
                    {/* Brand Monogram */}
                    <Link
                        href="#about"
                        className="flex items-center gap-3 shrink-0 group"
                        aria-label="Siddharth R Kaulagi — About"
                    >
                        <span className="relative w-9 h-9 rounded-full bg-[var(--foreground)] text-[var(--background)] flex items-center justify-center font-headline font-bold text-xs tracking-tight transition-transform duration-200 group-hover:scale-105">
                            SK
                        </span>
                        <div className="hidden sm:flex flex-col leading-none">
                            <span className="font-headline font-semibold text-sm tracking-tight text-foreground">
                                Siddharth Kaulagi
                            </span>
                            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground mt-1">
                                B.E. IEM · 2026
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Primary Links */}
                    <nav
                        aria-label="Primary"
                        className="hidden xl:flex items-center gap-0.5"
                    >
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className="px-3.5 py-2 rounded-full font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground hover:bg-[var(--surface)] transition-colors whitespace-nowrap"
                            >
                                <span className="2xl:hidden">{link.short ?? link.name}</span>
                                <span className="hidden 2xl:inline">{link.name}</span>
                            </Link>
                        ))}
                    </nav>

                    {/* Desktop Controls */}
                    <div className="hidden xl:flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={onTerminalClick}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--foreground)] text-[var(--background)] font-mono text-[10px] uppercase tracking-[0.14em] font-semibold hover:opacity-85 transition-opacity cursor-pointer"
                            title="Launch SID_OS interactive terminal"
                        >
                            <Terminal size={12} />
                            <span>CMD</span>
                        </button>

                        <button
                            type="button"
                            onClick={onToggleMotion}
                            className="w-[34px] h-[34px] rounded-full border border-[var(--border)] bg-[var(--surface)] text-foreground flex items-center justify-center hover:border-[var(--border-strong)] transition-colors cursor-pointer"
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
                            aria-label="GitHub profile"
                            className="w-[34px] h-[34px] rounded-full border border-[var(--border)] bg-[var(--surface)] text-foreground flex items-center justify-center hover:border-[var(--border-strong)] transition-colors"
                        >
                            <Github size={14} />
                        </a>
                        <a
                            href="https://www.linkedin.com/in/siddharth-kaulagi-041ba4220/"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="LinkedIn profile"
                            className="w-[34px] h-[34px] rounded-full border border-[var(--border)] bg-[var(--surface)] text-foreground flex items-center justify-center hover:border-[var(--border-strong)] transition-colors"
                        >
                            <Linkedin size={14} />
                        </a>
                    </div>

                    {/* Mobile / Tablet Controls */}
                    <div className="xl:hidden flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={onToggleMotion}
                            aria-label={motionPaused ? "Resume animations" : "Pause animations"}
                            className="w-[34px] h-[34px] rounded-full border border-[var(--border)] bg-[var(--surface)] text-foreground flex items-center justify-center cursor-pointer"
                        >
                            {motionPaused ? <Play size={14} /> : <Pause size={14} />}
                        </button>
                        <ThemeToggle />
                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                            className="w-[34px] h-[34px] rounded-full border border-[var(--border)] bg-[var(--surface)] text-foreground flex items-center justify-center cursor-pointer"
                        >
                            {isMobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Drawer */}
                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: -8, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -8, scale: 0.98 }}
                            transition={{ duration: 0.2 }}
                            className="pointer-events-auto xl:hidden max-w-[1440px] mx-auto mt-2 studio-panel rounded-3xl p-4"
                        >
                            <div className="grid grid-cols-2 gap-2">
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="px-4 py-2.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] font-mono text-[11px] uppercase tracking-[0.14em] text-foreground hover:border-[var(--border-strong)]"
                                    >
                                        {link.name}
                                    </Link>
                                ))}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsMobileMenuOpen(false);
                                        onTerminalClick?.();
                                    }}
                                    className="col-span-2 mt-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[var(--foreground)] text-[var(--background)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer"
                                >
                                    <Terminal size={14} /> Open SID_OS Terminal
                                </button>
                                <a
                                    href="https://github.com/siddharthkaulagi"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] font-mono text-[10px] uppercase tracking-[0.14em] text-foreground"
                                >
                                    <Github size={13} /> GitHub
                                </a>
                                <a
                                    href="https://www.linkedin.com/in/siddharth-kaulagi-041ba4220/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] font-mono text-[10px] uppercase tracking-[0.14em] text-foreground"
                                >
                                    <Linkedin size={13} /> LinkedIn
                                </a>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>
        </>
    );
}
