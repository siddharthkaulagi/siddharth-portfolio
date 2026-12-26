"use client";

import React from "react";
import Image from "next/image";
import { GraduationCap, School, Award, Users, Medal, PenTool } from "lucide-react";

const educationData = [
    {
        title: "B.E. Industrial Engineering & Management",
        institution: "B.M.S. College of Engineering, Bengaluru",
        year: "Graduated 2026",
        score: "CGPA 8.18",
        icon: GraduationCap,
    },
    {
        title: "Pre-University Course (Class XII / PUC)",
        institution: "PRISM PU Science College, Dharwad",
        year: "Completed 2021",
        score: "96.0%",
        icon: School,
    },
    {
        title: "10th Grade (SSLC)",
        institution: "Rashtriya English Medium High School, Belagavi",
        year: "Completed",
        score: "93.44%",
        icon: Award,
    },
];

export function About() {
    return (
        <section
            id="about"
            className="relative py-24 sm:py-32 px-4 sm:px-8 lg:px-14 scroll-mt-20 chapter-reveal"
        >
            <div className="max-w-[1440px] mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
                    <div className="space-y-4">
                        <span className="eyebrow-rule">Profile &amp; Education</span>
                        <h2 className="font-headline text-4xl sm:text-6xl font-semibold tracking-[-0.03em] leading-[0.98] text-foreground">
                            The Engineer Behind the Twin.
                        </h2>
                    </div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        Languages: English · Kannada · Hindi
                    </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
                    {/* Left Portrait Showcase */}
                    <div className="lg:col-span-4 studio-panel rounded-[28px] p-4 flex flex-col justify-between gap-4">
                        <div className="relative aspect-[4/5] w-full rounded-[20px] overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
                            <Image
                                src="/hero2.jpg"
                                alt="Siddharth R Kaulagi"
                                fill
                                sizes="(max-width: 1024px) 100vw, 33vw"
                                quality={95}
                                className="object-cover object-top"
                            />
                        </div>
                        <div className="px-2 pb-1 flex items-center justify-between gap-3">
                            <div>
                                <div className="font-headline text-lg font-semibold text-foreground">
                                    Siddharth R Kaulagi
                                </div>
                                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--primary)]">
                                    Bengaluru, KA · India
                                </div>
                            </div>
                            <span className="px-3 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] font-mono text-[10px] font-semibold tabular-nums">
                                Class of &apos;26
                            </span>
                        </div>
                    </div>

                    {/* Right Narrative & Academics */}
                    <div className="lg:col-span-8 flex flex-col gap-6">
                        <div className="studio-panel rounded-[28px] p-7 sm:p-9 space-y-5">
                            <p className="font-body text-base sm:text-lg text-muted-foreground leading-relaxed">
                                I am a 2026{" "}
                                <strong className="text-foreground font-semibold">
                                    B.E. Industrial Engineering &amp; Management
                                </strong>{" "}
                                graduate from{" "}
                                <strong className="text-foreground font-semibold">
                                    B.M.S. College of Engineering, Bengaluru
                                </strong>{" "}
                                with a passion for optimizing the physical world through digital intelligence.
                            </p>
                            <p className="font-body text-base sm:text-lg text-muted-foreground leading-relaxed">
                                Focused on{" "}
                                <span className="text-[var(--primary)] font-medium">supply chain orchestration</span>,{" "}
                                <span className="text-[var(--accent)] font-medium">inventory optimization (ABC/XYZ/FSN &amp; PFEP)</span>,{" "}
                                <strong className="text-foreground font-medium">Lean Six Sigma</strong>,{" "}
                                <strong className="text-foreground font-medium">Project Management</strong>, and{" "}
                                <span className="text-[var(--primary)] font-medium">AI-Assisted Decision Systems</span>.
                            </p>

                            <div className="pt-5 border-t border-[var(--border)] grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
                                <div className="flex items-start gap-2.5">
                                    <Users size={16} className="text-[var(--primary)] shrink-0 mt-0.5" />
                                    <span>
                                        <strong className="text-foreground">TOPS Convention 2024</strong> — Volunteer Coordinator, ISQ at BMSCE.
                                    </span>
                                </div>
                                <div className="flex items-start gap-2.5">
                                    <Medal size={16} className="text-[var(--accent)] shrink-0 mt-0.5" />
                                    <span>
                                        <strong className="text-foreground">Athletics</strong> — State-level Karate &amp; Badminton player.
                                    </span>
                                </div>
                                <div className="flex items-start gap-2.5">
                                    <PenTool size={16} className="text-[var(--brass)] shrink-0 mt-0.5" />
                                    <span>
                                        <strong className="text-foreground">Creative</strong> — Writing, Sketching &amp; Illustration.
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Academic Milestones */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 flex-1">
                            {educationData.map((edu) => (
                                <div
                                    key={edu.title}
                                    className="studio-panel rounded-2xl p-6 flex flex-col justify-between gap-5"
                                >
                                    <div className="space-y-3">
                                        <edu.icon size={20} className="text-[var(--primary)]" />
                                        <h3 className="font-headline text-lg font-semibold leading-snug text-foreground">
                                            {edu.title}
                                        </h3>
                                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground leading-relaxed">
                                            {edu.institution}
                                        </p>
                                    </div>
                                    <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between gap-2 tabular-nums">
                                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                                            {edu.year}
                                        </span>
                                        <span className="font-mono text-xs font-semibold text-[var(--primary)]">
                                            {edu.score}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
