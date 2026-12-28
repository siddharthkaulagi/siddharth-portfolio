"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import {
    Sliders,
    Truck,
    Sun,
    Box,
    Play,
    Pause,
    RotateCcw,
    Wifi,
    Layers,
    ExternalLink,
} from "lucide-react";
import Image from "next/image";

const subscribeNoop = () => () => {};

const SupplyChain3D = dynamic(
    () => import("@/components/three/SupplyChain3D").then((m) => m.SupplyChain3D),
    {
        ssr: false,
        loading: () => (
            <div className="relative w-full h-full">
                <Image
                    src="/redesign/scm-network-studio.jpg"
                    alt="Supply chain logistics hub studio render"
                    fill
                    className="object-cover"
                />
            </div>
        ),
    }
);

const SolarTracker3D = dynamic(
    () => import("@/components/three/SolarTracker3D").then((m) => m.SolarTracker3D),
    {
        ssr: false,
        loading: () => (
            <div className="relative w-full h-full">
                <Image
                    src="/redesign/solar-rig-studio.jpg"
                    alt="Solar tracker engineering prototype studio render"
                    fill
                    className="object-cover"
                />
            </div>
        ),
    }
);

const KnuckleJoint3D = dynamic(
    () => import("@/components/three/KnuckleJoint3D").then((m) => m.KnuckleJoint3D),
    {
        ssr: false,
        loading: () => (
            <div className="relative w-full h-full">
                <Image
                    src="/redesign/knuckle-joint-studio.jpg"
                    alt="CNC-machined mechanical knuckle joint studio render"
                    fill
                    className="object-cover"
                />
            </div>
        ),
    }
);

export type SimTab = "scm" | "iot" | "cad";

const VENDOR_NODES = [
    { id: "V1", name: "Bengaluru Precision Hub", region: "South", otd: "97.2%", orders: 54 },
    { id: "V2", name: "Chennai Port Logistics", region: "South", otd: "95.4%", orders: 46 },
    { id: "V3", name: "Pune Industrial Tier-1", region: "West", otd: "94.8%", orders: 42 },
    { id: "V4", name: "Mumbai Freight Corridor", region: "West", otd: "92.6%", orders: 48 },
    { id: "V5", name: "Delhi NCR Distribution", region: "North", otd: "93.5%", orders: 39 },
    { id: "V6", name: "Hyderabad Aero Node", region: "South", otd: "96.8%", orders: 38 },
    { id: "V7", name: "Ahmedabad Bulk Vendor", region: "West", otd: "91.9%", orders: 31 },
    { id: "V8", name: "Kolkata Eastern Depot", region: "East", otd: "90.8%", orders: 26 },
];

export function InteractiveSimulations({
    activeSimTab,
    setActiveSimTab,
    motionPaused,
}: {
    activeSimTab?: SimTab;
    setActiveSimTab?: (tab: SimTab) => void;
    motionPaused: boolean;
}) {
    const { resolvedTheme } = useTheme();
    const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
    const [internalTab, setInternalTab] = useState<SimTab>("iot");
    const currentTab = activeSimTab ?? internalTab;
    const handleTabChange = (t: SimTab) => {
        setInternalTab(t);
        setActiveSimTab?.(t);
    };

    const isDark = !mounted || resolvedTheme !== "light";

    // Tab 1: Supply Chain Digital Twin state
    const [demandShock, setDemandShock] = useState<number>(100);
    const [leadTimeTenths, setLeadTimeTenths] = useState<number>(32);
    const [safetyPolicy, setSafetyPolicy] = useState<1 | 2 | 3>(2);
    const [forecastModel, setForecastModel] = useState<"ma" | "es" | "ml">("es");
    const [abcClass, setAbcClass] = useState<"ALL" | "AX" | "BY" | "CZ">("ALL");
    const [selectedNode, setSelectedNode] = useState<number>(0);

    const leadDays = (leadTimeTenths / 10).toFixed(1);
    const zScores = { 1: 1.28, 2: 1.65, 3: 2.33 };
    const cslLabels = {
        1: "90% CSL (Z = 1.28σ)",
        2: "95% CSL (Z = 1.65σ)",
        3: "99% CSL (Z = 2.33σ)",
    };
    const modelBonus = forecastModel === "ml" ? 1.8 : forecastModel === "es" ? 0.8 : 0;
    const classFactor =
        abcClass === "AX" ? 1.05 : abcClass === "BY" ? 0.96 : abcClass === "CZ" ? 0.88 : 1.0;

    const computedFillRate = Math.max(
        78.5,
        Math.min(
            99.7,
            (96.7 -
                (demandShock - 100) * 0.13 -
                (leadTimeTenths - 32) * 0.11 +
                (safetyPolicy - 2) * 2.2 +
                modelBonus) *
                (abcClass === "CZ" ? 0.96 : 1)
        )
    ).toFixed(1);

    const computedOTD = Math.max(
        74.0,
        Math.min(
            99.1,
            94.1 -
                (leadTimeTenths - 32) * 0.18 -
                Math.max(0, demandShock - 110) * 0.11 +
                (safetyPolicy - 2) * 1.2 +
                modelBonus * 0.5
        )
    ).toFixed(1);

    const computedTurnover = Math.max(
        9.5,
        Math.min(
            32.0,
            (23.47 * (demandShock / 100) - (safetyPolicy - 2) * 2.6) * classFactor
        )
    ).toFixed(2);

    const computedDSI = Math.max(
        8.2,
        Math.min(38.0, 365 / parseFloat(computedTurnover))
    ).toFixed(2);

    const baseMape = forecastModel === "ml" ? 3.4 : forecastModel === "es" ? 4.8 : 6.5;
    const computedMape = Math.max(
        2.4,
        Math.min(
            14.5,
            baseMape +
                Math.abs(demandShock - 100) * 0.055 +
                (leadTimeTenths - 32) * 0.025 +
                (abcClass === "CZ" ? 2.1 : 0)
        )
    ).toFixed(1);

    const safetyStockUnits = Math.round(
        42 * zScores[safetyPolicy] * Math.sqrt(leadTimeTenths / 10) * (demandShock / 100)
    );
    const reorderPointUnits = Math.round(
        38 * (leadTimeTenths / 10) * (demandShock / 100) + safetyStockUnits
    );

    // Tab 2: IoT Solar Tracker 3D state
    const [sunAngle, setSunAngle] = useState<number>(105);
    const [autoOrbit, setAutoOrbit] = useState<boolean>(true);
    const [cloudCover, setCloudCover] = useState<number>(12);
    const [soilMoisture, setSoilMoisture] = useState<number>(32);
    const [ambientTemp, setAmbientTemp] = useState<number>(31);
    const [solarExplode, setSolarExplode] = useState<number>(0);
    const [solarAutoCycle, setSolarAutoCycle] = useState<boolean>(false);

    useEffect(() => {
        if (!solarAutoCycle || motionPaused || currentTab !== "iot") return;
        let t = 0;
        const timer = setInterval(() => {
            t += 0.08;
            setSolarExplode(+(0.5 - 0.5 * Math.cos(t)).toFixed(2));
        }, 60);
        return () => clearInterval(timer);
    }, [solarAutoCycle, motionPaused, currentTab]);

    useEffect(() => {
        if (!autoOrbit || motionPaused || currentTab !== "iot") return;
        const timer = setInterval(() => {
            setSunAngle((prev) => (prev >= 162 ? 18 : prev + 1.8));
        }, 280);
        return () => clearInterval(timer);
    }, [autoOrbit, motionPaused, currentTab]);

    const totalMinutes = Math.round(6 * 60 + ((sunAngle - 15) / 150) * (12 * 60));
    const hrs = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const timeFormatted = `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;

    const sunElevationFactor = Math.sin((sunAngle * Math.PI) / 180);
    const cloudAttenuation = 1 - (cloudCover / 100) * 0.72;
    const baseIrradiance = Math.max(80, Math.round(980 * sunElevationFactor * cloudAttenuation));
    const ldrEastLux = Math.round(
        baseIrradiance * Math.max(0.2, Math.cos(((sunAngle - 35) * Math.PI) / 180))
    );
    const ldrWestLux = Math.round(
        baseIrradiance * Math.max(0.2, Math.cos(((145 - sunAngle) * Math.PI) / 180))
    );
    const servoTiltDeg = Math.round(90 - sunAngle);
    const fixedCosine = Math.max(0.28, Math.sin((sunAngle * Math.PI) / 180));
    const fixedWatts = +(18.5 * fixedCosine * cloudAttenuation).toFixed(1);
    const trackedWatts = +(
        Math.min(24.8, fixedWatts * (1.28 + (1 - fixedCosine) * 0.22))
    ).toFixed(1);
    const efficiencyGainPct = Math.max(
        18,
        Math.round(((trackedWatts - fixedWatts) / Math.max(1, fixedWatts)) * 100)
    );
    const mpptVoltage = +(17.4 + sunElevationFactor * 1.4 - cloudCover * 0.01).toFixed(2);
    const mpptCurrent = +(trackedWatts / mpptVoltage).toFixed(2);
    const humidityPct = Math.max(
        25,
        Math.min(88, Math.round(72 - (ambientTemp - 25) * 1.6 + cloudCover * 0.2))
    );
    const pumpActive = soilMoisture < 38;

    // Tab 3: 3D CAD Knuckle Joint state
    const [cadExplode, setCadExplode] = useState<number>(0.35);
    const [cadAngle, setCadAngle] = useState<number>(0);
    const [cadWireframe, setCadWireframe] = useState<boolean>(false);
    const [cadAutoCycle, setCadAutoCycle] = useState<boolean>(false);

    useEffect(() => {
        if (!cadAutoCycle || motionPaused || currentTab !== "cad") return;
        let t = 0;
        const timer = setInterval(() => {
            t += 0.075;
            setCadExplode(+(0.5 - 0.5 * Math.cos(t)).toFixed(2));
            setCadAngle(Math.round(Math.sin(t * 0.7) * 24));
        }, 60);
        return () => clearInterval(timer);
    }, [cadAutoCycle, motionPaused, currentTab]);

    const tabs: { id: SimTab; index: string; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
        { id: "iot", index: "01", label: "Solar & Ag", icon: Sun },
        { id: "cad", index: "02", label: "CAD Joint", icon: Box },
        { id: "scm", index: "03", label: "Supply Chain", icon: Truck },
    ];

    return (
        <section
            id="simulations"
            className="relative py-24 sm:py-32 px-4 sm:px-8 lg:px-14 scroll-mt-20 chapter-reveal"
        >
            <div className="max-w-[1440px] mx-auto">
                {/* Section Header + Segmented Switcher */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
                    <div className="space-y-4">
                        <span className="eyebrow-rule">
                            01 · Interactive 3D Labs
                        </span>
                        <h2 className="font-headline text-4xl sm:text-6xl font-bold tracking-[-0.035em] leading-[0.98] text-foreground">
                            Test the Models Live.
                        </h2>
                        <p className="font-body text-base text-muted-foreground max-w-2xl leading-relaxed">
                            Track live solar power across the farm field and irrigation rig, run an exploded CAD render cycle on the machined knuckle joint, or stress-test an 8-vendor supply network.
                        </p>
                    </div>

                    <div
                        role="tablist"
                        aria-label="3D simulation selector"
                        className="inline-flex flex-wrap lg:flex-nowrap shrink-0 gap-1 p-1.5 rounded-full studio-panel self-start lg:self-auto"
                    >
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const active = currentTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    role="tab"
                                    type="button"
                                    aria-selected={active}
                                    onClick={() => handleTabChange(tab.id)}
                                    className={`relative px-4 py-2.5 rounded-full font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                                        active
                                            ? "text-[var(--background)]"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    {active && (
                                        <motion.span
                                            layoutId="simActiveTab"
                                            className="absolute inset-0 rounded-full bg-[var(--foreground)]"
                                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                                        />
                                    )}
                                    <span className="relative z-10 flex items-center gap-2">
                                        <Icon size={14} />
                                        <span className="opacity-65">{tab.index}</span>
                                        <span>{tab.label}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* =========================================================
                    TAB 01: 3D SUPPLY CHAIN DIGITAL TWIN
                   ========================================================= */}
                {currentTab === "scm" && (
                    <motion.div
                        key="scm-panel"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
                    >
                        <div className="lg:col-span-8 studio-panel rounded-[28px] overflow-hidden flex flex-col">
                            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[var(--border)]">
                                <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em]">
                                    <Sliders size={14} className="text-[var(--primary)]" />
                                    <span className="font-semibold">8-Vendor Node Topology · Drag to Orbit · Click Towers</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                                    {(["ALL", "AX", "BY", "CZ"] as const).map((cls) => (
                                        <button
                                            key={cls}
                                            type="button"
                                            onClick={() => setAbcClass(cls)}
                                            className={`px-2.5 py-1 rounded-lg uppercase font-semibold transition-colors cursor-pointer ${
                                                abcClass === cls
                                                    ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                                                    : "bg-[var(--surface)] border border-[var(--border)] text-muted-foreground hover:text-foreground"
                                            }`}
                                        >
                                            {cls === "ALL" ? "All SKUs" : cls}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Interactive 3D Viewport */}
                            <div className="relative h-[420px] sm:h-[470px] w-full bg-[radial-gradient(circle_at_50%_40%,color-mix(in_srgb,var(--primary)_9%,transparent),transparent_70%)]">
                                <SupplyChain3D
                                    nodes={VENDOR_NODES}
                                    selectedNode={selectedNode}
                                    onSelectNode={setSelectedNode}
                                    demandShock={demandShock}
                                    leadTimeTenths={leadTimeTenths}
                                    safetyPolicy={safetyPolicy}
                                    reorderPointUnits={reorderPointUnits}
                                    safetyStockUnits={safetyStockUnits}
                                    isDark={isDark}
                                    paused={motionPaused}
                                />

                                <div className="pointer-events-none absolute top-3.5 left-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                                    Monochrome = Demand · Cobalt = Supply Plan · Rear Skyline = M1–M12
                                </div>
                            </div>

                            {/* Active Selected Node Strip */}
                            <div className="px-6 py-4 border-t border-[var(--border)] bg-[var(--surface)] flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="px-2 py-0.5 rounded bg-[var(--accent)] text-[var(--accent-foreground)] text-[10px] font-bold">
                                        {VENDOR_NODES[selectedNode].id}
                                    </span>
                                    <span className="font-semibold text-foreground">
                                        {VENDOR_NODES[selectedNode].name}
                                    </span>
                                    <span className="text-muted-foreground">
                                        ({VENDOR_NODES[selectedNode].region})
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-5 tabular-nums text-[11px]">
                                    <span>
                                        Orders:{" "}
                                        <strong>
                                            {Math.round(VENDOR_NODES[selectedNode].orders * (demandShock / 100))}
                                        </strong>
                                    </span>
                                    <span>
                                        OTD:{" "}
                                        <strong className="text-[var(--primary)]">
                                            {VENDOR_NODES[selectedNode].otd}
                                        </strong>
                                    </span>
                                    <span>
                                        ROP: <strong>{reorderPointUnits}u</strong>
                                    </span>
                                    <span>
                                        SS/Node: <strong>{Math.round(safetyStockUnits / 8)}u</strong>
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* What-If Controls Panel */}
                        <div className="lg:col-span-4 studio-panel rounded-[28px] p-6 sm:p-7 flex flex-col justify-between gap-6">
                            <div className="space-y-6">
                                <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
                                    <div>
                                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--primary)]">
                                            Scenario Engine
                                        </span>
                                        <h3 className="font-headline text-2xl font-semibold mt-1">
                                            What-If Controls
                                        </h3>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDemandShock(100);
                                            setLeadTimeTenths(32);
                                            setSafetyPolicy(2);
                                            setForecastModel("es");
                                            setAbcClass("ALL");
                                        }}
                                        className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] font-mono text-[10px] uppercase font-semibold inline-flex items-center gap-1.5 hover:border-[var(--primary)] cursor-pointer"
                                    >
                                        <RotateCcw size={12} /> Reset
                                    </button>
                                </div>

                                <div className="space-y-5 font-mono text-xs">
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span>Demand Shock</span>
                                            <span className="text-[var(--primary)] font-semibold tabular-nums">
                                                {demandShock}%
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min={70}
                                            max={160}
                                            value={demandShock}
                                            onChange={(e) => setDemandShock(Number(e.target.value))}
                                            className="precision-slider"
                                            aria-label="Demand shock percentage"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span>Avg Lead Time</span>
                                            <span className="text-[var(--accent)] font-semibold tabular-nums">
                                                {leadDays} Days
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min={10}
                                            max={90}
                                            value={leadTimeTenths}
                                            onChange={(e) => setLeadTimeTenths(Number(e.target.value))}
                                            className="precision-slider"
                                            aria-label="Average supplier lead time"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span>Service Level</span>
                                            <span className="text-[var(--brass)] font-semibold tabular-nums">
                                                {cslLabels[safetyPolicy]}
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min={1}
                                            max={3}
                                            step={1}
                                            value={safetyPolicy}
                                            onChange={(e) =>
                                                setSafetyPolicy(Number(e.target.value) as 1 | 2 | 3)
                                            }
                                            className="precision-slider"
                                            aria-label="Safety stock service level"
                                        />
                                    </div>

                                    <div>
                                        <span className="block mb-2 text-muted-foreground uppercase text-[10px] tracking-[0.16em]">
                                            Forecasting Model
                                        </span>
                                        <div className="grid grid-cols-3 gap-2">
                                            {[
                                                { id: "ma", label: "Moving Avg" },
                                                { id: "es", label: "Exp Smooth" },
                                                { id: "ml", label: "Prophet ML" },
                                            ].map((m) => (
                                                <button
                                                    key={m.id}
                                                    type="button"
                                                    onClick={() =>
                                                        setForecastModel(m.id as "ma" | "es" | "ml")
                                                    }
                                                    className={`py-2 rounded-xl font-mono text-[10px] uppercase font-semibold border transition-colors cursor-pointer ${
                                                        forecastModel === m.id
                                                            ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent"
                                                            : "bg-[var(--surface)] border-[var(--border)] text-foreground hover:border-[var(--primary)]"
                                                    }`}
                                                >
                                                    {m.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Live Tabular KPI Matrix */}
                            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[var(--border)] tabular-nums">
                                <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground block">
                                        Order Fill Rate
                                    </span>
                                    <span className="font-headline text-2xl font-semibold text-[var(--primary)]">
                                        {computedFillRate}%
                                    </span>
                                </div>
                                <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground block">
                                        On-Time Delivery
                                    </span>
                                    <span className="font-headline text-2xl font-semibold text-foreground">
                                        {computedOTD}%
                                    </span>
                                </div>
                                <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground block">
                                        Turnover / DSI
                                    </span>
                                    <span className="font-headline text-lg font-semibold text-foreground">
                                        {computedTurnover}x{" "}
                                        <span className="font-mono text-[10px] text-muted-foreground">
                                            ({computedDSI}d)
                                        </span>
                                    </span>
                                </div>
                                <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground block">
                                        Forecast MAPE
                                    </span>
                                    <span className="font-headline text-2xl font-semibold text-[var(--accent)]">
                                        {computedMape}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* =========================================================
                    TAB 02: 3D IOT SOLAR TRACKER & PRECISION AG RIG
                   ========================================================= */}
                {currentTab === "iot" && (
                    <motion.div
                        key="iot-panel"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
                    >
                        <div className="lg:col-span-8 studio-panel rounded-[28px] overflow-hidden flex flex-col">
                            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[var(--border)]">
                                <span className="font-mono text-[11px] uppercase tracking-[0.14em] font-semibold">
                                    Smart Solar Farm · Tracker + LiFePO4 Storage + Drip Irrigation
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => setAutoOrbit((prev) => !prev)}
                                        className="px-3 py-1.5 rounded-full bg-[var(--foreground)] text-[var(--background)] font-mono text-[10px] font-semibold uppercase inline-flex items-center gap-1.5 cursor-pointer"
                                    >
                                        {autoOrbit ? <Pause size={11} /> : <Play size={11} />}
                                        {autoOrbit ? "Pause Sun" : "Orbit Sun"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSolarAutoCycle(false);
                                            setSolarExplode(0);
                                        }}
                                        className={`px-2.5 py-1.5 rounded-full border font-mono text-[10px] font-semibold uppercase cursor-pointer ${
                                            solarExplode < 0.1 && !solarAutoCycle
                                                ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent"
                                                : "bg-[var(--surface)] border-[var(--border)] text-foreground"
                                        }`}
                                    >
                                        Assemble
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSolarAutoCycle(false);
                                            setSolarExplode(1);
                                        }}
                                        className={`px-2.5 py-1.5 rounded-full border font-mono text-[10px] font-semibold uppercase cursor-pointer ${
                                            solarExplode > 0.9 && !solarAutoCycle
                                                ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent"
                                                : "bg-[var(--surface)] border-[var(--border)] text-foreground"
                                        }`}
                                    >
                                        Explode
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setSolarAutoCycle((prev) => !prev)}
                                        className={`px-2.5 py-1.5 rounded-full border font-mono text-[10px] font-semibold uppercase inline-flex items-center gap-1 cursor-pointer ${
                                            solarAutoCycle
                                                ? "bg-[#FF7D1F] text-white border-transparent"
                                                : "bg-[var(--surface)] border-[var(--border)] text-foreground"
                                        }`}
                                    >
                                        {solarAutoCycle ? <Pause size={10} /> : <Play size={10} />}
                                        Cycle
                                    </button>
                                    <span className="px-2.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] font-mono text-[10px] font-semibold tabular-nums">
                                        {timeFormatted} IST
                                    </span>
                                </div>
                            </div>

                            <div className="relative h-[430px] sm:h-[490px] w-full">
                                <SolarTracker3D
                                    sunAngle={sunAngle}
                                    cloudCover={cloudCover}
                                    soilMoisture={soilMoisture}
                                    pumpActive={pumpActive}
                                    servoTiltDeg={servoTiltDeg}
                                    trackedWatts={trackedWatts}
                                    explode={solarExplode}
                                    isDark={isDark}
                                    paused={motionPaused}
                                />
                                <div className="pointer-events-none absolute top-3.5 left-4 right-4 flex flex-wrap gap-2 font-mono text-[10px] tabular-nums">
                                    <span className="px-2.5 py-1 rounded-full bg-[color-mix(in_srgb,var(--background)_88%,transparent)] border border-[var(--border)]">
                                        Sun: <strong className="text-[#FF7D1F]">{Math.round(sunAngle)}°</strong>
                                    </span>
                                    <span className="px-2.5 py-1 rounded-full bg-[color-mix(in_srgb,var(--background)_88%,transparent)] border border-[var(--border)]">
                                        Panel Tilt: <strong className="text-[var(--primary)]">{servoTiltDeg > 0 ? `+${servoTiltDeg}°` : `${servoTiltDeg}°`}</strong>
                                    </span>
                                    <span className="px-2.5 py-1 rounded-full bg-[color-mix(in_srgb,var(--background)_88%,transparent)] border border-[var(--border)]">
                                        Output: <strong>{trackedWatts} W</strong> (Fixed {fixedWatts} W)
                                    </span>
                                    <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-[color-mix(in_srgb,var(--background)_88%,transparent)] border border-[var(--border)]">
                                        LDR E: {ldrEastLux} · W: {ldrWestLux} lx
                                    </span>
                                </div>
                            </div>

                            <div className="px-6 py-4 border-t border-[var(--border)] bg-[var(--surface)] flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] tabular-nums">
                                <div className="flex items-center gap-2 min-w-0">
                                    <Wifi size={14} className="text-[var(--primary)] shrink-0" />
                                    <span className="text-muted-foreground shrink-0">BLYNK_JSON:</span>
                                    <code className="text-[var(--brass)] truncate">
                                        {`{"V_mp":${mpptVoltage},"I_mp":${mpptCurrent},"W":${trackedWatts},"soil":${soilMoisture}%}`}
                                    </code>
                                </div>
                                <span
                                    className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase ${
                                        pumpActive
                                            ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                                            : "bg-[var(--secondary)] text-[var(--secondary-foreground)]"
                                    }`}
                                >
                                    {pumpActive ? "Pump Relay: Irrigating" : "Pump Relay: Standby"}
                                </span>
                            </div>
                        </div>

                        <div className="lg:col-span-4 studio-panel rounded-[28px] p-6 sm:p-7 flex flex-col justify-between gap-6">
                            <div className="space-y-6">
                                <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
                                    <div>
                                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--primary)]">
                                            Hardware-in-the-Loop
                                        </span>
                                        <h3 className="font-headline text-2xl font-semibold mt-1">
                                            Environment Rig
                                        </h3>
                                    </div>
                                    <a
                                        href="https://drive.google.com/drive/folders/1Wwy_tVx-C1vi1b9tsAx7gP8-48jQ7nZ3?usp=drive_link"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] font-mono text-[10px] uppercase font-semibold inline-flex items-center gap-1 hover:border-[var(--primary)]"
                                    >
                                        Drive <ExternalLink size={11} />
                                    </a>
                                </div>

                                <div className="space-y-5 font-mono text-xs tabular-nums">
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span>Sun Azimuth ({timeFormatted})</span>
                                            <span className="text-[var(--accent)] font-semibold">
                                                {Math.round(sunAngle)}°
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min={15}
                                            max={165}
                                            value={sunAngle}
                                            onChange={(e) => {
                                                setAutoOrbit(false);
                                                setSunAngle(Number(e.target.value));
                                            }}
                                            className="precision-slider"
                                            aria-label="Sun azimuth angle"
                                        />
                                    </div>
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span>Cloud Cover</span>
                                            <span className="text-[var(--primary)] font-semibold">
                                                {cloudCover}%
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min={0}
                                            max={80}
                                            value={cloudCover}
                                            onChange={(e) => setCloudCover(Number(e.target.value))}
                                            className="precision-slider"
                                            aria-label="Cloud cover attenuation"
                                        />
                                    </div>
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span>Soil Moisture (38% threshold)</span>
                                            <span
                                                className={`font-semibold ${
                                                    pumpActive ? "text-[var(--accent)]" : "text-[var(--primary)]"
                                                }`}
                                            >
                                                {soilMoisture}%
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min={15}
                                            max={85}
                                            value={soilMoisture}
                                            onChange={(e) => setSoilMoisture(Number(e.target.value))}
                                            className="precision-slider"
                                            aria-label="Soil moisture percentage"
                                        />
                                    </div>
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span>Ambient Temp (DHT11)</span>
                                            <span className="font-semibold">{ambientTemp}°C</span>
                                        </div>
                                        <input
                                            type="range"
                                            min={18}
                                            max={42}
                                            value={ambientTemp}
                                            onChange={(e) => setAmbientTemp(Number(e.target.value))}
                                            className="precision-slider"
                                            aria-label="Ambient temperature"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Live Angle -> Electricity Generation Curve */}
                            <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-2">
                                <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                                    <span>Generation Curve (15°–165°)</span>
                                    <span className="text-[#FF7D1F] font-semibold">Live {trackedWatts}W</span>
                                </div>
                                <svg viewBox="0 0 240 62" className="w-full h-[54px] overflow-visible" role="img" aria-label="Solar generation by sun angle">
                                    <line x1="0" y1="54" x2="240" y2="54" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
                                    {/* Fixed panel sine curve */}
                                    <path
                                        d={Array.from({ length: 16 }, (_, i) => {
                                            const a = 15 + i * 10;
                                            const c = Math.max(0.28, Math.sin((a * Math.PI) / 180));
                                            const w = 18.5 * c * cloudAttenuation;
                                            const x = (i / 15) * 240;
                                            const y = 52 - (w / 26) * 46;
                                            return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
                                        }).join(" ")}
                                        fill="none"
                                        stroke="currentColor"
                                        strokeOpacity="0.38"
                                        strokeDasharray="3 3"
                                        strokeWidth="1.5"
                                    />
                                    {/* Tracked panel output curve */}
                                    <path
                                        d={Array.from({ length: 16 }, (_, i) => {
                                            const a = 15 + i * 10;
                                            const c = Math.max(0.28, Math.sin((a * Math.PI) / 180));
                                            const fw = 18.5 * c * cloudAttenuation;
                                            const tw = Math.min(24.8, fw * (1.28 + (1 - c) * 0.22));
                                            const x = (i / 15) * 240;
                                            const y = 52 - (tw / 26) * 46;
                                            return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
                                        }).join(" ")}
                                        fill="none"
                                        stroke="#FF7D1F"
                                        strokeWidth="2.2"
                                    />
                                    {/* Active live angle dot */}
                                    <circle
                                        cx={((sunAngle - 15) / 150) * 240}
                                        cy={52 - (trackedWatts / 26) * 46}
                                        r="4.2"
                                        fill="#FF7D1F"
                                        stroke="var(--background)"
                                        strokeWidth="1.5"
                                    />
                                </svg>
                                <div className="flex justify-between font-mono text-[9px] text-muted-foreground tabular-nums">
                                    <span>15° Dawn</span>
                                    <span>90° Peak ({Math.round(mpptVoltage)}V · {mpptCurrent}A)</span>
                                    <span>165° Dusk</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[var(--border)] tabular-nums">
                                <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground block">
                                        Tracked Output
                                    </span>
                                    <span className="font-headline text-xl font-semibold text-[var(--primary)]">
                                        {trackedWatts} W
                                    </span>
                                    <span className="block font-mono text-[9px] text-muted-foreground">
                                        Fixed: {fixedWatts} W
                                    </span>
                                </div>
                                <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground block">
                                        Efficiency Gain
                                    </span>
                                    <span className="font-headline text-xl font-semibold text-[var(--accent)]">
                                        +{efficiencyGainPct}%
                                    </span>
                                    <span className="block font-mono text-[9px] text-muted-foreground">
                                        RH: {humidityPct}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* =========================================================
                    TAB 03: INTERACTIVE 3D CAD KNUCKLE JOINT VIEWER
                   ========================================================= */}
                {currentTab === "cad" && (
                    <motion.div
                        key="cad-panel"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
                    >
                        <div className="lg:col-span-8 studio-panel rounded-[28px] overflow-hidden flex flex-col">
                            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[var(--border)]">
                                <span className="font-mono text-[11px] uppercase tracking-[0.14em] font-semibold">
                                    SolidWorks CAD Assembly · Mechanical Knuckle Joint · 5 Parts
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCadAutoCycle(false);
                                            setCadExplode(0);
                                            setCadAngle(0);
                                        }}
                                        className={`px-3 py-1.5 rounded-full font-mono text-[10px] font-semibold uppercase border cursor-pointer transition-colors ${
                                            cadExplode < 0.05 && !cadAutoCycle
                                                ? "bg-[var(--foreground)] text-[var(--background)] border-transparent"
                                                : "bg-[var(--surface)] border-[var(--border)] text-foreground"
                                        }`}
                                    >
                                        Assemble
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCadAutoCycle(false);
                                            setCadExplode(1);
                                        }}
                                        className={`px-3 py-1.5 rounded-full font-mono text-[10px] font-semibold uppercase border cursor-pointer transition-colors ${
                                            cadExplode > 0.95 && !cadAutoCycle
                                                ? "bg-[var(--foreground)] text-[var(--background)] border-transparent"
                                                : "bg-[var(--surface)] border-[var(--border)] text-foreground"
                                        }`}
                                    >
                                        Disassemble
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setCadAutoCycle((prev) => !prev)}
                                        className={`px-3 py-1.5 rounded-full font-mono text-[10px] font-semibold uppercase inline-flex items-center gap-1 border cursor-pointer transition-colors ${
                                            cadAutoCycle
                                                ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent"
                                                : "bg-[var(--surface)] border-[var(--border)] text-foreground"
                                        }`}
                                    >
                                        {cadAutoCycle ? <Pause size={11} /> : <Play size={11} />}
                                        {cadAutoCycle ? "Stop Cycle" : "Render Cycle"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setCadWireframe((prev) => !prev)}
                                        className={`px-3 py-1.5 rounded-full font-mono text-[10px] font-semibold uppercase inline-flex items-center gap-1.5 border cursor-pointer transition-colors ${
                                            cadWireframe
                                                ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent"
                                                : "bg-[var(--surface)] border-[var(--border)] text-foreground"
                                        }`}
                                    >
                                        <Layers size={12} />
                                        {cadWireframe ? "Wireframe On" : "Wireframe Mesh"}
                                    </button>
                                </div>
                            </div>

                            <div className="relative h-[430px] sm:h-[490px] w-full">
                                <KnuckleJoint3D
                                    explode={cadExplode}
                                    angleDeg={cadAngle}
                                    wireframe={cadWireframe}
                                    autoCycle={cadAutoCycle && !motionPaused}
                                    isDark={isDark}
                                />
                                <div className="pointer-events-none absolute top-3.5 left-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                                    Drag to orbit 360° · Scroll to zoom · Explode to inspect tolerances
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-4 studio-panel rounded-[28px] p-6 sm:p-7 flex flex-col justify-between gap-6">
                            <div className="space-y-6">
                                <div className="pb-4 border-b border-[var(--border)] flex items-start justify-between gap-2">
                                    <div>
                                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--primary)]">
                                            CAD Inspector
                                        </span>
                                        <h3 className="font-headline text-2xl font-semibold mt-1">
                                            Assembly Controls
                                        </h3>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCadAutoCycle(false);
                                            setCadExplode(0);
                                            setCadAngle(0);
                                            setCadWireframe(false);
                                        }}
                                        className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] font-mono text-[10px] uppercase font-semibold inline-flex items-center gap-1 hover:border-[var(--primary)] cursor-pointer"
                                    >
                                        <RotateCcw size={12} /> Reset
                                    </button>
                                </div>

                                <div className="space-y-5 font-mono text-xs tabular-nums">
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span>Exploded View</span>
                                            <span className="text-[var(--primary)] font-semibold">
                                                {Math.round(cadExplode * 100)}%
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min={0}
                                            max={100}
                                            value={Math.round(cadExplode * 100)}
                                            onChange={(e) => setCadExplode(Number(e.target.value) / 100)}
                                            className="precision-slider"
                                            aria-label="Exploded assembly view percentage"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span>Articulation Angle</span>
                                            <span className="text-[var(--accent)] font-semibold">
                                                {cadAngle > 0 ? `+${cadAngle}°` : `${cadAngle}°`}
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min={-35}
                                            max={35}
                                            value={cadAngle}
                                            onChange={(e) => setCadAngle(Number(e.target.value))}
                                            className="precision-slider"
                                            aria-label="Joint articulation angle"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2 pt-2">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground block mb-2">
                                        Bill of Materials (BOM)
                                    </span>
                                    {[
                                        { part: "01 · Fork End (Clevis)", mat: "Brushed Titanium" },
                                        { part: "02 · Eye End (Threaded)", mat: "Anodized Cobalt" },
                                        { part: "03 · Knuckle Pin", mat: "Mirror Chrome" },
                                        { part: "04 · Retaining Collar", mat: "Obsidian Alloy" },
                                        { part: "05 · Taper Lock Pin", mat: "Hardened Steel" },
                                    ].map((item) => (
                                        <div
                                            key={item.part}
                                            className="flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] font-mono text-[10px]"
                                        >
                                            <span className="text-foreground font-medium">{item.part}</span>
                                            <span className="text-muted-foreground">{item.mat}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <a
                                href="https://github.com/siddharthkaulagi/my-project-files"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[var(--surface)] border border-[var(--border-strong)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:border-[var(--primary)] transition-colors"
                            >
                                Inspect CAD Source Files <ExternalLink size={13} />
                            </a>
                        </div>
                    </motion.div>
                )}
            </div>
        </section>
    );
}
