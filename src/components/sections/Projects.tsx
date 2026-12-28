"use client";

import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
    Github,
    FileSpreadsheet,
    ExternalLink,
    Cpu,
    Box,
    Activity,
    BarChart3,
    Sliders,
    FolderOpen,
    ArrowUpRight,
    Play,
    Volume2,
    VolumeX,
} from "lucide-react";
import Image from "next/image";
import { StudioDialog } from "@/components/ui/StudioDialog";
import type { SimTab } from "./InteractiveSimulations";

interface ProjectItem {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    bullets: string[];
    tags: string[];
    icon: React.ComponentType<{ size?: number; className?: string }>;
    simTab?: SimTab;
    simLabel?: string;
    studioImage: string;
    origImage: string;
    trailerVideo: string;
    metrics: string[];
    buttons: {
        label: string;
        url: string;
        icon: React.ComponentType<{ size?: number }>;
    }[];
}

const projects: ProjectItem[] = [
    {
        id: "01",
        title: "Supply Chain & Distribution Analytics System",
        subtitle: "10-Module Excel Planning & What-If Simulator · 8 Vendor Nodes · 320+ Orders",
        description:
            "Built a 10-module supply chain analytics system in Excel analyzing demand and supply plans across 8 vendor nodes and 320+ orders; automated refreshes and city reports with VBA macros and tracked moving average & exponential smoothing forecasts with MAPE.",
        bullets: [
            "Developed KPI dashboards tracking on-time delivery (94.1%), inventory turnover (7.2x), fill rate (96.7%), and forecast accuracy; interpreted KPI gaps to identify root causes.",
            "Built a what-if scenario simulator to model inventory optimization trade-offs and supply plan adjustments under changing demand, lead time, and safety stock assumptions.",
        ],
        tags: ["Advanced Excel", "VBA Macros", "Demand Forecasting", "ABC Classification", "What-If Simulator"],
        icon: FileSpreadsheet,
        simTab: "scm",
        simLabel: "Launch 3D Twin",
        studioImage: "/redesign/scm-network-studio.jpg",
        origImage: "/projects/supply-chain-analytics.png",
        trailerVideo: "/projects/trailers/scm-analytics.mp4",
        metrics: ["10 Modules", "8 Vendor Nodes", "320+ Orders", "96.7% Fill Rate"],
        buttons: [
            {
                label: "GitHub Repo",
                url: "https://github.com/siddharthkaulagi/Supply-Chain-Distribution-Analytics-System",
                icon: Github,
            },
            {
                label: "Live Excel Model",
                url: "https://docs.google.com/spreadsheets/d/1fNza5kbReAPmuFcVTkipJ_GS-A722slh/edit?usp=sharing",
                icon: FileSpreadsheet,
            },
        ],
    },
    {
        id: "02",
        title: "Unified Retail Intelligence Platform (URIP)",
        subtitle: "AI-Assisted End-to-End Retail & Supply Chain Decision Platform",
        description:
            "Designed and deployed a 3-tier retail analytics platform (Python + Streamlit Community Cloud + SQLite) covering ML demand forecasting (Prophet/XGBoost/LSTM, MAPE < 10%), ABC/XYZ/FSN inventory classification, GIS store location analysis (~85% accuracy), RFM customer churn, and ARC facility layout planning.",
        bullets: [
            "Integrated demand signals, inventory data, and supplier inputs into a unified planning dashboard with natural-language querying via Google Generative AI.",
            "Built independently using Claude, Antigravity, Gemini, and Kimi K2 as primary build tools.",
        ],
        tags: ["Python", "Streamlit", "ML Forecasting", "ABC/XYZ/FSN", "GIS Mapping", "Google GenAI"],
        icon: Activity,
        studioImage: "/redesign/urip-engine-studio.jpg",
        origImage: "/projects/urip-dashboard.png",
        trailerVideo: "/projects/trailers/urip-platform.mp4",
        metrics: ["Prophet & XGBoost", "MAPE < 10%", "GIS Store Mapping", "3-Tier Cloud"],
        buttons: [
            {
                label: "Launch Live App",
                url: "https://ezka6yaugf2sn7vkfbbbts.streamlit.app/",
                icon: ExternalLink,
            },
            {
                label: "GitHub Repo",
                url: "https://github.com/siddharthkaulagi/Unified-Retail-Intelligence-Platform-URIP-",
                icon: Github,
            },
        ],
    },
    {
        id: "03",
        title: "Global Supplier Transition & Inventory BI",
        subtitle: "Power BI & DAX Supply Chain Performance Suite · 8 Nodes",
        description:
            "Analyzed supply chain performance data across 8 nodes using Power BI dashboards with custom DAX measures; interpreted KPIs covering inventory turnover (23.47x), Days Sales of Inventory (15.56), warehouse utilization (34.08%), on-time delivery, and cost variance.",
        bullets: [
            "Applied ABC-XYZ inventory classification to optimize planning parameters and refine safety stock levels; documented analytical findings for stakeholder review.",
        ],
        tags: ["Power BI", "DAX Measures", "ABC-XYZ", "Inventory Optimization"],
        icon: BarChart3,
        studioImage: "/redesign/inventory-bi-studio.jpg",
        origImage: "/projects/inventory-supply-chain.png",
        trailerVideo: "/projects/trailers/inventory-bi.mp4",
        metrics: ["23.47x Turnover", "15.56 DSI", "34.08% Utilization", "8 Nodes"],
        buttons: [
            {
                label: "Power BI Repo",
                url: "https://github.com/siddharthkaulagi/Inventory-and-supply-chain-Management-Analysis",
                icon: Github,
            },
        ],
    },
    {
        id: "04",
        title: "IoT Solar Energy & Ag-Tech System",
        subtitle: "IoT-Enabled Solar Energy Optimization System for Agricultural Use",
        description:
            "Built an automated solar tracker using Arduino Uno, Light Dependent Resistor (LDR) sensors, servo motor, Maximum Power Point Tracking (MPPT) module, battery storage, and NodeMCU (ESP8266) for sun tracking and wireless telemetry to Blynk IoT platform.",
        bullets: [
            "Integrated soil moisture, temperature, and humidity sensors for real-time agricultural monitoring, enabling +35% higher energy capture and reduced water consumption through precision drip irrigation control.",
        ],
        tags: ["IoT", "Arduino Uno", "NodeMCU ESP8266", "MPPT", "Blynk IoT", "Precision Ag"],
        icon: Cpu,
        simTab: "iot",
        simLabel: "Launch 3D Solar Farm",
        studioImage: "/redesign/solar-rig-studio.jpg",
        origImage: "/projects/iot-solar-tracker.jpg",
        trailerVideo: "/projects/trailers/solar-iot.mp4",
        metrics: ["+35% Capture", "Arduino + ESP8266", "MPPT Storage", "Drip Irrigation"],
        buttons: [
            {
                label: "Project Drive",
                url: "https://drive.google.com/drive/folders/1Wwy_tVx-C1vi1b9tsAx7gP8-48jQ7nZ3?usp=drive_link",
                icon: FolderOpen,
            },
            {
                label: "Hardware Files",
                url: "https://github.com/siddharthkaulagi/my-project-files",
                icon: Github,
            },
        ],
    },
    {
        id: "05",
        title: "3D Printed Mechanical Knuckle Joint",
        subtitle: "SolidWorks CAD Modeling, Tolerance Analysis & PLA Additive Mfg",
        description:
            "Designed and manufactured a functional 5-part mechanical knuckle joint assembly using SolidWorks 3D CAD and PLA additive manufacturing technology, performing geometric tolerance and fit verification.",
        bullets: [
            "Validated pin-collar articulation, GD&T clearances, and structural load distribution under physical PLA prototyping.",
        ],
        tags: ["SolidWorks", "3D Printing", "CAD", "GD&T Tolerance"],
        icon: Box,
        simTab: "cad",
        simLabel: "Inspect 3D CAD Cycle",
        studioImage: "/redesign/knuckle-joint-studio.jpg",
        origImage: "/projects/3d-knuckle-joint.png",
        trailerVideo: "/projects/trailers/knuckle-joint.mp4",
        metrics: ["SolidWorks CAD", "GD&T Tolerances", "PLA Prototyping", "5-Part Assembly"],
        buttons: [
            {
                label: "CAD Source Files",
                url: "https://github.com/siddharthkaulagi/my-project-files",
                icon: Github,
            },
        ],
    },
];

function handleSpotlightMove(e: React.MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
}

function ProjectCardVisual({
    project,
    isFlagship,
    soundEnabled,
    onToggleSound,
    onOpen,
}: {
    project: ProjectItem;
    isFlagship: boolean;
    soundEnabled: boolean;
    onToggleSound: () => void;
    onOpen: () => void;
}) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [playing, setPlaying] = useState(false);

    const startPreview = () => {
        if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }
        setPlaying(true);
        const v = videoRef.current;
        if (v) {
            v.currentTime = 0;
            v.muted = !soundEnabled;
            v.play().catch(() => {
                // If unmuted autoplay is blocked prior to user gesture, fall back seamlessly to muted
                v.muted = true;
                v.play().catch(() => {});
            });
        }
    };

    const stopPreview = () => {
        setPlaying(false);
        const v = videoRef.current;
        if (v) {
            v.pause();
        }
    };

    return (
        <div
            onMouseEnter={startPreview}
            onMouseLeave={stopPreview}
            className={`relative block w-full overflow-hidden rounded-[20px] border border-[var(--border)] bg-[#09090B] aspect-[16/10] ${
                isFlagship ? "lg:col-span-7 mb-6 lg:mb-0" : "mb-6"
            }`}
        >
            <button
                type="button"
                onClick={onOpen}
                onFocus={startPreview}
                onBlur={stopPreview}
                className="relative block w-full h-full cursor-pointer text-left"
                aria-label={`Inspect ${project.title} and watch launch trailer`}
            >
                {/* Base Photorealistic Render */}
                <Image
                    src={project.studioImage}
                    alt={`${project.title} photorealistic render`}
                    fill
                    sizes={isFlagship ? "(max-width: 1024px) 100vw, 58vw" : "(max-width: 1024px) 100vw, 48vw"}
                    quality={95}
                    className={`object-cover transition-all duration-700 ease-out ${
                        playing ? "scale-[1.04] opacity-0" : "opacity-100 group-hover:scale-[1.03]"
                    }`}
                />

                {/* Hover Product-Launch Motion Graphics Trailer with Stereo SFX */}
                <video
                    ref={videoRef}
                    src={project.trailerVideo}
                    muted={!soundEnabled}
                    loop
                    playsInline
                    preload="metadata"
                    aria-hidden="true"
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                        playing ? "opacity-100" : "opacity-0"
                    }`}
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/15" />

                <span className="absolute top-3.5 left-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/95 bg-black/70 backdrop-blur-sm px-2.5 py-1 rounded-full">
                    {project.id} / 05
                </span>

                <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white bg-black/70 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/15">
                    {playing ? (
                        <>
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF7D1F] animate-pulse" />
                            Trailer Playing
                        </>
                    ) : (
                        <>
                            <Play size={10} className="fill-current" />
                            Hover for Trailer
                        </>
                    )}
                </span>

                <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white bg-black/70 backdrop-blur-sm px-3.5 py-1.5 rounded-full border border-white/20 group-hover:bg-white group-hover:text-black transition-colors">
                    Inspect Build
                    <ArrowUpRight size={13} />
                </span>
            </button>

            {/* Independent audio toggle button (valid non-nested HTML) */}
            <button
                type="button"
                onClick={() => {
                    const next = !soundEnabled;
                    onToggleSound();
                    const v = videoRef.current;
                    if (v) {
                        v.muted = !next;
                        if (playing && next) {
                            v.play().catch(() => {});
                        }
                    }
                }}
                aria-label={soundEnabled ? "Mute trailer sound effects" : "Unmute trailer sound effects"}
                title={soundEnabled ? "Mute SFX" : "Enable SFX"}
                className="absolute bottom-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white bg-black/70 hover:bg-black/90 backdrop-blur-sm px-2.5 py-1.5 rounded-full border border-white/20 transition-colors cursor-pointer"
            >
                {soundEnabled ? <Volume2 size={12} className="text-[#8AB4F8]" /> : <VolumeX size={12} className="text-white/70" />}
                <span>{soundEnabled ? "SFX On" : "Muted"}</span>
            </button>
        </div>
    );
}

export function Projects({
    onOpenSimulation,
}: {
    onOpenSimulation?: (tab: SimTab) => void;
}) {
    const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
    const [viewMode, setViewMode] = useState<"trailer" | "studio" | "original">("trailer");
    const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

    const openInspector = (project: ProjectItem) => {
        setViewMode("trailer");
        setSelectedProject(project);
    };

    return (
        <section
            id="projects"
            className="relative py-24 sm:py-32 px-4 sm:px-8 lg:px-14 scroll-mt-20 chapter-reveal"
        >
            <div className="max-w-[1440px] mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
                    <div className="space-y-4">
                        <span className="eyebrow-rule">02 · Selected Work</span>
                        <h2 className="font-headline text-4xl sm:text-6xl font-bold tracking-[-0.035em] leading-[0.98] text-foreground">
                            Systems Shipped to Scale.
                        </h2>
                    </div>
                    <div className="flex flex-col items-start md:items-end gap-3">
                        <p className="font-body text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed md:text-right">
                            Hover any project card for its motion trailer with custom SFX, or click to open the full trailer with audio controls, studio render, and original build.
                        </p>
                        <button
                            type="button"
                            onClick={() => setSoundEnabled((prev) => !prev)}
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground hover:border-[var(--primary)] transition-colors cursor-pointer"
                        >
                            {soundEnabled ? <Volume2 size={13} className="text-[var(--primary)]" /> : <VolumeX size={13} className="text-muted-foreground" />}
                            <span>{soundEnabled ? "Trailer Audio: On" : "Trailer Audio: Muted"}</span>
                        </button>
                    </div>
                </div>

                {/* Editorial Gallery: Flagship 01 Full-Width + 02–05 Balanced Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                    {projects.map((project, index) => {
                        const isFlagship = index === 0;
                        return (
                            <motion.article
                                key={project.id}
                                onMouseMove={handleSpotlightMove}
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{ duration: 0.55, delay: Math.min(index * 0.06, 0.24) }}
                                className={`group studio-panel specular-card rounded-[28px] p-5 sm:p-7 flex flex-col justify-between transition-colors hover:border-[var(--border-strong)] ${
                                    isFlagship ? "lg:col-span-2 lg:grid lg:grid-cols-12 lg:gap-8 lg:items-center" : ""
                                }`}
                            >
                                <ProjectCardVisual
                                    project={project}
                                    isFlagship={isFlagship}
                                    soundEnabled={soundEnabled}
                                    onToggleSound={() => setSoundEnabled((prev) => !prev)}
                                    onOpen={() => openInspector(project)}
                                />

                                {/* Editorial Content */}
                                <div className={`${isFlagship ? "lg:col-span-5" : ""} flex flex-col justify-between gap-5`}>
                                    <div className="space-y-3">
                                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--primary)] font-semibold block">
                                            {project.subtitle}
                                        </span>
                                        <h3 className="font-headline text-2xl sm:text-[1.75rem] font-semibold tracking-[-0.02em] leading-tight text-foreground">
                                            {project.title}
                                        </h3>
                                        <p className="font-body text-sm sm:text-[0.95rem] text-muted-foreground leading-relaxed">
                                            {project.description}
                                        </p>
                                    </div>

                                    {/* Metrics Row */}
                                    <div className="flex flex-wrap gap-2 pt-4 border-t border-[var(--border)]">
                                        {project.metrics.map((metric) => (
                                            <span
                                                key={metric}
                                                className="font-mono text-[10px] uppercase tracking-[0.12em] px-2.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-foreground/85 tabular-nums"
                                            >
                                                {metric}
                                            </span>
                                        ))}
                                    </div>

                                    {/* Action Links */}
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        {project.buttons.map((btn) => (
                                            <a
                                                key={btn.label}
                                                href={btn.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--foreground)] text-[var(--background)] font-mono text-[10px] font-semibold uppercase tracking-[0.14em] hover:opacity-86 transition-opacity"
                                            >
                                                <btn.icon size={13} />
                                                {btn.label}
                                            </a>
                                        ))}

                                        {project.simTab && (
                                            <a
                                                href="#simulations"
                                                onClick={() => onOpenSimulation?.(project.simTab!)}
                                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] font-mono text-[10px] font-semibold uppercase tracking-[0.14em] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors"
                                            >
                                                <Sliders size={13} />
                                                {project.simLabel}
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </motion.article>
                        );
                    })}
                </div>
            </div>

            {/* Native Dialog: Trailer + Studio Render + Original Build Inspector */}
            <StudioDialog
                open={Boolean(selectedProject)}
                onClose={() => setSelectedProject(null)}
                titleId="project-dialog-title"
                eyebrow={selectedProject ? `Project ${selectedProject.id} / 05` : undefined}
                title={selectedProject?.title ?? ""}
                subtitle={selectedProject?.subtitle}
                maxWidthClass="max-w-4xl"
            >
                {selectedProject && (
                    <div className="space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="inline-flex flex-wrap p-1 rounded-full bg-[var(--surface)] border border-[var(--border)]">
                                <button
                                    type="button"
                                    onClick={() => setViewMode("trailer")}
                                    className={`px-3.5 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-[0.14em] font-semibold transition-colors cursor-pointer ${
                                        viewMode === "trailer"
                                            ? "bg-[var(--foreground)] text-[var(--background)]"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    Launch Trailer
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode("studio")}
                                    className={`px-3.5 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-[0.14em] font-semibold transition-colors cursor-pointer ${
                                        viewMode === "studio"
                                            ? "bg-[var(--foreground)] text-[var(--background)]"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    Studio Render
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode("original")}
                                    className={`px-3.5 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-[0.14em] font-semibold transition-colors cursor-pointer ${
                                        viewMode === "original"
                                            ? "bg-[var(--foreground)] text-[var(--background)]"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    Original Build
                                </button>
                            </div>

                            {selectedProject.simTab && (
                                <a
                                    href="#simulations"
                                    onClick={() => {
                                        onOpenSimulation?.(selectedProject.simTab!);
                                        setSelectedProject(null);
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--secondary)] text-[var(--secondary-foreground)] font-mono text-[10px] font-semibold uppercase tracking-[0.14em] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors"
                                >
                                    <Sliders size={13} />
                                    {selectedProject.simLabel}
                                </a>
                            )}
                        </div>

                        <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-[var(--border)] bg-[#09090B]">
                            {viewMode === "trailer" ? (
                                <video
                                    key={selectedProject.trailerVideo}
                                    src={selectedProject.trailerVideo}
                                    controls
                                    autoPlay
                                    muted={!soundEnabled}
                                    loop
                                    playsInline
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <Image
                                    src={
                                        viewMode === "studio"
                                            ? selectedProject.studioImage
                                            : selectedProject.origImage
                                    }
                                    alt={
                                        viewMode === "studio"
                                            ? `${selectedProject.title} studio render`
                                            : `${selectedProject.title} original build`
                                    }
                                    fill
                                    sizes="(max-width: 1024px) 100vw, 820px"
                                    quality={95}
                                    className={viewMode === "studio" ? "object-cover" : "object-contain p-2 bg-[#09090B]"}
                                />
                            )}
                        </div>

                        <p className="font-body text-sm sm:text-base text-muted-foreground leading-relaxed">
                            {selectedProject.description}
                        </p>

                        <ul className="space-y-2 text-sm text-foreground/85">
                            {selectedProject.bullets.map((b, i) => (
                                <li key={i} className="flex items-start gap-2.5">
                                    <span className="text-[var(--primary)] font-bold">›</span>
                                    <span>{b}</span>
                                </li>
                            ))}
                        </ul>

                        <div className="flex flex-wrap gap-3 pt-4 border-t border-[var(--border)]">
                            {selectedProject.buttons.map((btn) => (
                                <a
                                    key={btn.label}
                                    href={btn.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--foreground)] text-[var(--background)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:opacity-86 transition-opacity"
                                >
                                    <btn.icon size={14} />
                                    {btn.label}
                                    <ArrowUpRight size={13} />
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </StudioDialog>
        </section>
    );
}
