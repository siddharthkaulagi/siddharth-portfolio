"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

const skillCategories = [
    {
        id: "scm",
        code: "01",
        title: "Supply Chain & Industrial Eng",
        description: "Optimizing physical networks, inventory policies, and lean manufacturing workflows.",
        skills: [
            "Demand & Supply Planning",
            "Inventory Optimization",
            "ABC / XYZ / FSN Classification",
            "Project & Program Planning",
            "Lean Mfg (5S & Kaizen)",
            "Six Sigma White Belt",
            "Root Cause Analysis (RCA)",
            "Production Planning",
            "Value Engineering",
            "Operations Management",
        ],
    },
    {
        id: "analytics",
        code: "02",
        title: "Decision Support & Analytics",
        description: "Turning operational telemetry into forecasts, KPI dashboards, and what-if models.",
        skills: [
            "Advanced Excel (Pivot, XLOOKUP)",
            "Power BI & DAX Measures",
            "Moving Avg & Exp Smoothing",
            "MAPE Forecast Tracking",
            "What-If Scenario Modeling",
            "Pareto & Statistical Analysis",
            "Operations Research",
            "KPI Dashboarding",
        ],
    },
    {
        id: "procurement",
        code: "03",
        title: "Procurement & Logistics Ops",
        description: "Managing sourcing, vendor performance, BOM/GD&T inspection, and distribution.",
        skills: [
            "Sourcing & Procurement",
            "Supplier Coordination",
            "BOM & GD&T Review",
            "Vendor Performance Tracking",
            "Stakeholder Communication",
            "Supplier Onboarding",
            "Distribution Operations",
            "Logistics Optimization",
        ],
    },
    {
        id: "stack",
        code: "04",
        title: "ERP, CAD & AI Build Stack",
        description: "Enterprise software, CAD modeling, project management, and AI-assisted development.",
        skills: [
            "SAP S/4HANA Supply Chain",
            "SAP MM (Basic) & Optimizer ERP",
            "SolidWorks 3D CAD",
            "Arena Simulation",
            "SQL & Python / FastAPI",
            "CPM, Kanban & Scope Mgmt",
            "Claude, Gemini, GPT-5 & Kimi",
            "Antigravity, MCP & LangChain",
        ],
    },
];

export function Skills() {
    const [activeCategory, setActiveCategory] = useState<string>("all");

    const visible =
        activeCategory === "all"
            ? skillCategories
            : skillCategories.filter((c) => c.id === activeCategory);

    return (
        <section
            id="skills"
            className="relative py-24 sm:py-32 px-4 sm:px-8 lg:px-14 scroll-mt-20 chapter-reveal"
        >
            <div className="max-w-[1440px] mx-auto">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
                    <div className="space-y-4">
                        <span className="eyebrow-rule">04 · Capabilities</span>
                        <h2 className="font-headline text-4xl sm:text-6xl font-bold tracking-[-0.035em] leading-[0.98] text-foreground">
                            Tools &amp; Disciplines.
                        </h2>
                        <p className="font-body text-base text-muted-foreground max-w-xl leading-relaxed">
                            Organized across four practical tracks — from shop-floor lean methods to BI dashboards, vendor procurement, and AI-assisted systems.
                        </p>
                    </div>

                    <div className="inline-flex flex-wrap gap-1 p-1.5 rounded-full studio-panel self-start lg:self-auto">
                        {[
                            { id: "all", label: "All Domains" },
                            { id: "scm", label: "SCM & IE" },
                            { id: "analytics", label: "Analytics" },
                            { id: "procurement", label: "Procurement" },
                            { id: "stack", label: "ERP & AI" },
                        ].map((tab) => {
                            const active = activeCategory === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveCategory(tab.id)}
                                    className={`relative px-3.5 py-2 rounded-full font-mono text-[10px] uppercase tracking-[0.14em] font-semibold cursor-pointer transition-colors ${
                                        active
                                            ? "text-[var(--background)]"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    {active && (
                                        <motion.span
                                            layoutId="skillFilterPill"
                                            className="absolute inset-0 rounded-full bg-[var(--foreground)]"
                                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                                        />
                                    )}
                                    <span className="relative z-10">{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {visible.map((cat) => (
                        <motion.div
                            key={cat.id}
                            layout
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="studio-panel rounded-[28px] p-7 sm:p-8 flex flex-col justify-between gap-6"
                        >
                            <div className="space-y-2.5">
                                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--primary)] font-semibold">
                                    Domain {cat.code}
                                </span>
                                <h3 className="font-headline text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                                    {cat.title}
                                </h3>
                                <p className="font-body text-sm text-muted-foreground leading-relaxed">
                                    {cat.description}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2 pt-5 border-t border-[var(--border)]">
                                {cat.skills.map((skill) => (
                                    <span
                                        key={skill}
                                        className="px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] font-mono text-[11px] text-foreground hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors cursor-default"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
