"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Quote } from "lucide-react";

const REALITY_LOGS = [
    {
        id: "01",
        question: "How do you handle: 'We decided to move forward with another candidate'?",
        image: "/rejection_1.png",
        commentary:
            "Stage 1: The standard system crash. Buffer overflow of emotions. But don't worry, the auto-reboot is fast.",
        tag: "ERROR_LOG_404",
    },
    {
        id: "02",
        question: "Translation request: 'We were particularly impressed by your skill set'...",
        image: "/rejection_2.png",
        commentary:
            "Usually means: 'You're amazing, but my buddy's cousin needed a job.' It's not you, it's the network topology.",
        tag: "SYSTEM_DEBUG",
    },
    {
        id: "03",
        question: "Why do you want to work for us? (Honesty Protocol)",
        image: "/why_work.png",
        commentary:
            "I have a weird dependency on food and shelter. Plus, your infrastructure is messy and my soul yearns to over-optimize it.",
        tag: "PRIMARY_MOTIVATION",
    },
    {
        id: "04",
        question: "Your take on 'Culture Fit' interviews?",
        image: "/interview_liars.png",
        commentary:
            "An elegant dance of two highly optimized social algorithms trying to find a common bug. A conversation between two professional liars (I'm the optimized one).",
        tag: "NETWORK_HANDSHAKE",
    },
    {
        id: "05",
        question: "The 8 AM 'Regret to Inform' notification experience?",
        image: "/rejection_3.png",
        commentary:
            "Just another unit test failure. I refactor the resume, push to the job board, and retry the build. Deployment is inevitable.",
        tag: "CONTINUOUS_RETRY",
    },
];

export function TheOptimizationReality() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section
            id="reality"
            className="relative py-24 sm:py-32 px-4 sm:px-8 lg:px-14 scroll-mt-20 chapter-reveal"
        >
            <div className="max-w-4xl mx-auto">
                <div className="space-y-4 mb-12">
                    <span className="eyebrow-rule">06 · Field Notes · Unfiltered</span>
                    <h2 className="font-headline text-4xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1] text-foreground">
                        The Real Hiring Log.
                    </h2>
                    <p className="font-body text-base text-muted-foreground max-w-xl leading-relaxed">
                        Industrial engineering teaches you to debug systems calmly — which helps when navigating the modern job pipeline. Honest notes below, zero corporate filter.
                    </p>
                </div>

                <div className="space-y-3">
                    {REALITY_LOGS.map((log, idx) => {
                        const isOpen = openIndex === idx;
                        return (
                            <div
                                key={log.id}
                                className={`studio-panel rounded-2xl overflow-hidden transition-colors ${
                                    isOpen ? "border-[var(--border-strong)]" : ""
                                }`}
                            >
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                                >
                                    <div className="flex items-center gap-4 min-w-0">
                                        <span className="font-mono text-[11px] font-semibold text-[var(--primary)] tabular-nums shrink-0">
                                            {log.id}
                                        </span>
                                        <h3 className="font-headline text-base sm:text-lg font-semibold text-foreground leading-snug">
                                            {log.question}
                                        </h3>
                                    </div>
                                    <motion.span
                                        animate={{ rotate: isOpen ? 180 : 0 }}
                                        transition={{ duration: 0.2 }}
                                        className="text-muted-foreground shrink-0"
                                    >
                                        <ChevronDown size={18} />
                                    </motion.span>
                                </button>

                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.28 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="px-6 pb-7 pt-2 border-t border-[var(--border)] space-y-5">
                                                <div className="rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
                                                    <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--border)] font-mono text-[10px]">
                                                        <span className="text-[var(--accent)] font-semibold uppercase tracking-[0.16em]">
                                                            {log.tag}
                                                        </span>
                                                        <span className="text-muted-foreground">LOG_v9.0</span>
                                                    </div>
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    <img
                                                        src={log.image}
                                                        alt={log.tag}
                                                        className="w-full h-auto object-contain max-h-[480px] mx-auto p-3"
                                                    />
                                                </div>

                                                <div className="flex items-start gap-3 max-w-2xl mx-auto">
                                                    <Quote size={18} className="text-[var(--primary)] shrink-0 mt-1" />
                                                    <p className="font-body text-sm sm:text-base text-foreground/90 leading-relaxed italic">
                                                        &ldquo;{log.commentary}&rdquo;
                                                    </p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
