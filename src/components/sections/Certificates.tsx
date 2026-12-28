"use client";

import React from "react";
import { motion } from "framer-motion";
import { ShieldCheck, ArrowUpRight, FolderOpen } from "lucide-react";
import Image from "next/image";
import { MASTER_CERTIFICATES_FOLDER } from "@/lib/portfolio-data";

const certificates = [
    {
        title: "Lean Six Sigma White Belt",
        issuer: "The Council for Six Sigma Certification (CSSC) · Six Sigma Online",
        date: "Apr 2026",
        image: "/certificates/lean-six-sigma.png",
        description:
            "Completed Lean Six Sigma White Belt requirements aligned with CSSC standards, focusing on waste reduction, DMAIC problem-solving, and process improvement.",
        tags: ["Six Sigma", "Operations", "Lean"],
        link: "https://drive.google.com/file/d/1daBqPaVrRpSiWnuryYpndtuRmSFQ3_1M/view?usp=sharing",
    },
    {
        title: "Supply Chain Job Simulation",
        issuer: "GE Aerospace / GE Healthcare (Forage)",
        date: "Jan 2026",
        image: "/certificates/ge-aerospace-supply-chain.png",
        description:
            "Executed aerospace supply chain tasks covering GEnx-1B turbofan disassembly fixture requirements, BOM/GD&T review, and disposition of non-conforming turbine blades.",
        tags: ["SCM", "Aerospace", "BOM & GD&T"],
        link: "https://drive.google.com/file/d/1hLZb5NRx9oMa3Omhv6TCYdxajsVRo617/view?usp=sharing",
    },
    {
        title: "SAP S/4HANA Supply Chain",
        issuer: "SAP",
        date: "Jan 2026",
        image: "/certificates/sap-supply-chain-logistics.png",
        description:
            "Validated transportation management solutions using supported SAP S/4HANA supply chain processes, architecture, and logistics execution flows.",
        tags: ["SAP S/4HANA", "Transport", "Logistics"],
        link: "https://drive.google.com/file/d/1vW4ElA4km79gwgVxTPBS4A2K7b2mxPqS/view?usp=drive_link",
    },
    {
        title: "AI Systems Learning Program",
        issuer: "Innomatics Research Labs",
        date: "May 2026",
        image: "/certificates/innomatics-agentic-ai.png",
        description:
            "Completed structured remote internship track covering Python, FastAPI, prompt engineering, LangChain, and RAG fundamentals (Feb–May 2026).",
        tags: ["Python", "FastAPI", "LangChain"],
        link: "https://drive.google.com/file/d/11Af7ZMEhsMjC0E5Melpq87Ouy46ujK9p/view?usp=sharing",
    },
    {
        title: "Operations Job Simulation",
        issuer: "Goldman Sachs (Forage)",
        date: "Jan 2026",
        image: "/certificates/goldman-sachs-operations.png",
        description:
            "Completed practical tasks in foundations of operations and facilitating ultra-high-net-worth financial transactions.",
        tags: ["Operations", "Finance", "Process Review"],
        link: "https://drive.google.com/file/d/1w6zlVwB0M-0c1axD_nJDzPf3HgAR-D6u/view?usp=drive_link",
    },
    {
        title: "Data Visualisation Insights",
        issuer: "Tata Group (Forage)",
        date: "Jan 2026",
        image: "/certificates/tata-data-visualisation.png",
        description:
            "Completed practical tasks in framing business scenarios, choosing executive visuals, and communicating actionable insights.",
        tags: ["Data Vis", "Analytics", "Insights"],
        link: "https://drive.google.com/file/d/1zbapiP-Um0fpoRwEfpWtstppRY-qKFgf/view?usp=drive_link",
    },
];

export function Certificates() {
    return (
        <section
            id="certificates"
            className="relative py-24 sm:py-32 px-4 sm:px-8 lg:px-14 scroll-mt-20 chapter-reveal"
        >
            <div className="max-w-[1440px] mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
                    <div className="space-y-4">
                        <span className="eyebrow-rule">05 · Credentials · 06 Verified</span>
                        <h2 className="font-headline text-4xl sm:text-6xl font-bold tracking-[-0.035em] leading-[0.98] text-foreground">
                            Proof on File.
                        </h2>
                        <p className="font-body text-base text-muted-foreground max-w-xl leading-relaxed">
                            Every certificate links directly to the verified source PDF in Google Drive — spanning Lean Six Sigma, SAP S/4HANA, GE Aerospace, Goldman Sachs, Tata, and Innomatics.
                        </p>
                    </div>

                    <a
                        href={MASTER_CERTIFICATES_FOLDER}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--foreground)] text-[var(--background)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:opacity-86 transition-opacity self-start md:self-auto"
                    >
                        <FolderOpen size={15} />
                        Open Drive Folder
                        <ArrowUpRight size={13} />
                    </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {certificates.map((cert, index) => (
                        <motion.article
                            key={cert.title}
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.2) }}
                            className="group studio-panel rounded-[24px] p-5 flex flex-col justify-between gap-5 hover:border-[var(--border-strong)] transition-colors"
                        >
                            <div className="space-y-4">
                                <a
                                    href={cert.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="relative block aspect-[16/10] w-full rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
                                >
                                    <Image
                                        src={cert.image}
                                        alt={cert.title}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 33vw"
                                        quality={95}
                                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                                    />
                                    <span className="absolute bottom-2.5 right-2.5 p-2 rounded-lg bg-black/65 backdrop-blur-md text-white">
                                        <ArrowUpRight size={15} />
                                    </span>
                                </a>

                                <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--primary)] font-semibold">
                                        <ShieldCheck size={13} /> Verified
                                    </span>
                                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground tabular-nums">
                                        {cert.date}
                                    </span>
                                </div>

                                <div className="space-y-1.5">
                                    <h3 className="font-headline text-xl font-semibold tracking-tight text-foreground leading-snug">
                                        {cert.title}
                                    </h3>
                                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--accent)]">
                                        {cert.issuer}
                                    </p>
                                </div>

                                <p className="font-body text-sm text-muted-foreground leading-relaxed">
                                    {cert.description}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-1.5 pt-4 border-t border-[var(--border)]">
                                {cert.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="font-mono text-[9px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-muted-foreground"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </motion.article>
                    ))}
                </div>
            </div>
        </section>
    );
}
