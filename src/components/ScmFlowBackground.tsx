"use client";

import React, { useEffect, useRef } from "react";

interface StageNode {
    id: string;
    code: string;
    title: string;
    metric: string;
    rx: number;
    ry: number;
    emphasis: "sky" | "white";
}

interface Corridor {
    id: string;
    from: number;
    to: number;
    mode: "RAIL" | "SHIP" | "AIR" | "TRUCK" | "AGV" | "VAN" | "DATA";
    cp1x: number;
    cp1y: number;
    cp2x: number;
    cp2y: number;
    speed: number;
    count: number;
    dashed?: number[];
    reverseLoop?: boolean;
}

const STAGES: StageNode[] = [
    {
        id: "extract",
        code: "01 // RAW",
        title: "EXTRACTION",
        metric: "FEED 100%",
        rx: 0.08,
        ry: 0.16,
        emphasis: "white",
    },
    {
        id: "source",
        code: "02 // TIER-1",
        title: "SOURCING HUB",
        metric: "8 NODES ACTIVE",
        rx: 0.28,
        ry: 0.22,
        emphasis: "sky",
    },
    {
        id: "port",
        code: "03 // PORT",
        title: "PROCUREMENT",
        metric: "320+ PO FLOW",
        rx: 0.54,
        ry: 0.15,
        emphasis: "white",
    },
    {
        id: "factory",
        code: "04 // PLANT",
        title: "SMART FACTORY",
        metric: "OEE 94.8% · LEAN",
        rx: 0.84,
        ry: 0.28,
        emphasis: "sky",
    },
    {
        id: "dc",
        code: "05 // WMS",
        title: "CENTRAL DC",
        metric: "23.47x · 15.56 DSI",
        rx: 0.68,
        ry: 0.63,
        emphasis: "sky",
    },
    {
        id: "retail",
        code: "06 // RETAIL",
        title: "LAST-MILE HUB",
        metric: "OTD 94.1% · FILL 96.7%",
        rx: 0.3,
        ry: 0.76,
        emphasis: "white",
    },
    {
        id: "customer",
        code: "07 // DEMAND",
        title: "END CUSTOMER",
        metric: "ML FORECAST LOOP",
        rx: 0.1,
        ry: 0.6,
        emphasis: "sky",
    },
];

const CORRIDORS: Corridor[] = [
    {
        id: "rail",
        from: 0,
        to: 1,
        mode: "RAIL",
        cp1x: 0.15,
        cp1y: 0.08,
        cp2x: 0.22,
        cp2y: 0.28,
        speed: 0.0012,
        count: 2,
        dashed: [6, 4],
    },
    {
        id: "ship",
        from: 1,
        to: 2,
        mode: "SHIP",
        cp1x: 0.37,
        cp1y: 0.11,
        cp2x: 0.45,
        cp2y: 0.26,
        speed: 0.0009,
        count: 2,
        dashed: [11, 6],
    },
    {
        id: "air",
        from: 1,
        to: 3,
        mode: "AIR",
        cp1x: 0.48,
        cp1y: 0.02,
        cp2x: 0.72,
        cp2y: 0.07,
        speed: 0.0019,
        count: 2,
        dashed: [3, 6],
    },
    {
        id: "truck-in",
        from: 2,
        to: 3,
        mode: "TRUCK",
        cp1x: 0.66,
        cp1y: 0.14,
        cp2x: 0.77,
        cp2y: 0.22,
        speed: 0.00145,
        count: 2,
    },
    {
        id: "agv",
        from: 3,
        to: 4,
        mode: "AGV",
        cp1x: 0.88,
        cp1y: 0.48,
        cp2x: 0.81,
        cp2y: 0.62,
        speed: 0.00155,
        count: 3,
        dashed: [8, 5],
    },
    {
        id: "truck-out",
        from: 4,
        to: 5,
        mode: "TRUCK",
        cp1x: 0.54,
        cp1y: 0.58,
        cp2x: 0.42,
        cp2y: 0.66,
        speed: 0.00135,
        count: 2,
    },
    {
        id: "van",
        from: 5,
        to: 6,
        mode: "VAN",
        cp1x: 0.22,
        cp1y: 0.84,
        cp2x: 0.14,
        cp2y: 0.75,
        speed: 0.0018,
        count: 2,
    },
    // Closed-loop AI Demand Forecasting signal feeding Customer -> Sourcing Hub
    {
        id: "feedback",
        from: 6,
        to: 1,
        mode: "DATA",
        cp1x: 0.04,
        cp1y: 0.36,
        cp2x: 0.16,
        cp2y: 0.34,
        speed: 0.0024,
        count: 4,
        dashed: [4, 7],
        reverseLoop: true,
    },
    // Secondary express DC -> Port replenishment
    {
        id: "data-plan",
        from: 4,
        to: 2,
        mode: "DATA",
        cp1x: 0.62,
        cp1y: 0.42,
        cp2x: 0.52,
        cp2y: 0.32,
        speed: 0.0021,
        count: 3,
        dashed: [2, 6],
        reverseLoop: true,
    },
];

function cubic(
    t: number,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number
) {
    const u = 1 - t;
    const x =
        u * u * u * x0 +
        3 * u * u * t * x1 +
        3 * u * t * t * x2 +
        t * t * t * x3;
    const y =
        u * u * u * y0 +
        3 * u * u * t * y1 +
        3 * u * t * t * y2 +
        t * t * t * y3;
    const dx =
        3 * u * u * (x1 - x0) +
        6 * u * t * (x2 - x1) +
        3 * t * t * (x3 - x2);
    const dy =
        3 * u * u * (y1 - y0) +
        6 * u * t * (y2 - y1) +
        3 * t * t * (y3 - y2);
    return { x, y, angle: Math.atan2(dy, dx) };
}

export function ScmFlowBackground({
    paused = false,
    showcaseMode = false,
}: {
    paused?: boolean;
    showcaseMode?: boolean;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const pausedRef = useRef(paused);
    const showcaseRef = useRef(showcaseMode);
    const mouseRef = useRef({ x: -9999, y: -9999 });

    useEffect(() => {
        pausedRef.current = paused;
    }, [paused]);

    useEffect(() => {
        showcaseRef.current = showcaseMode;
    }, [showcaseMode]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        window.addEventListener("resize", resize);

        const onMove = (e: PointerEvent) => {
            mouseRef.current.x = e.clientX;
            mouseRef.current.y = e.clientY;
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        const entities = CORRIDORS.flatMap((c, cIdx) =>
            Array.from({ length: c.count }, (_, i) => ({
                cIdx,
                t: (i / c.count + cIdx * 0.17) % 1,
                speed: c.speed * (0.9 + (i % 3) * 0.12),
                tag: `${c.mode.slice(0, 3)}-${String(i + 1).padStart(2, "0")}`,
            }))
        );

        let phase = 0;
        let animId = 0;

        function drawVehicle(
            c: CanvasRenderingContext2D,
            mode: Corridor["mode"],
            x: number,
            y: number,
            angle: number,
            stroke: string,
            fill: string,
            sky: string,
            tag: string,
            isDark: boolean,
            tPhase: number,
            bright: boolean
        ) {
            c.save();
            c.translate(x, y);

            if (mode === "DATA") {
                const glow = c.createRadialGradient(0, 0, 0, 0, 0, 14);
                glow.addColorStop(0, sky);
                glow.addColorStop(1, "transparent");
                c.fillStyle = glow;
                c.beginPath();
                c.arc(0, 0, 14, 0, Math.PI * 2);
                c.fill();

                c.fillStyle = isDark ? "#FFFFFF" : sky;
                c.beginPath();
                c.arc(0, 0, 3.2, 0, Math.PI * 2);
                c.fill();
                c.restore();
                return;
            }

            const flip = Math.abs(angle) > Math.PI / 2;
            c.rotate(angle);
            if (flip && mode !== "AIR" && mode !== "AGV") {
                c.scale(1, -1);
            }

            c.lineWidth = bright ? 1.8 : 1.3;
            c.strokeStyle = stroke;
            c.fillStyle = fill;

            if (mode === "SHIP") {
                // Hull
                c.beginPath();
                c.moveTo(-22, 3);
                c.lineTo(24, 3);
                c.lineTo(17, 11);
                c.lineTo(-17, 11);
                c.closePath();
                c.fill();
                c.stroke();
                // Containers
                [-14, -6, 2].forEach((cx, i) => {
                    c.fillStyle = i === 1 ? sky : fill;
                    c.fillRect(cx, -4, 6.5, 6.5);
                    c.strokeRect(cx, -4, 6.5, 6.5);
                });
                c.fillStyle = fill;
                c.fillRect(10, -7, 6, 10);
                c.strokeRect(10, -7, 6, 10);
                // Sky-blue bow wake
                c.strokeStyle = sky;
                c.globalAlpha = 0.65;
                c.beginPath();
                c.moveTo(-24, 6);
                c.lineTo(-34 - Math.sin(tPhase * 4) * 4, 3);
                c.moveTo(-24, 10);
                c.lineTo(-32 - Math.cos(tPhase * 4) * 4, 13);
                c.stroke();
                c.globalAlpha = 1;
            } else if (mode === "RAIL") {
                for (let k = -1; k <= 1; k++) {
                    const cx = k * 17;
                    c.fillStyle = k === 1 ? sky : fill;
                    c.fillRect(cx - 7, -5, 14, 9);
                    c.strokeRect(cx - 7, -5, 14, 9);
                    c.fillStyle = stroke;
                    c.beginPath();
                    c.arc(cx - 3.5, 5.2, 1.8, 0, Math.PI * 2);
                    c.arc(cx + 3.5, 5.2, 1.8, 0, Math.PI * 2);
                    c.fill();
                }
                c.beginPath();
                c.moveTo(-10, -1);
                c.lineTo(-7, -1);
                c.moveTo(7, -1);
                c.lineTo(10, -1);
                c.stroke();
            } else if (mode === "AIR") {
                // Twin sky-blue contrails
                const trail = c.createLinearGradient(-16, 0, -48, 0);
                trail.addColorStop(0, sky);
                trail.addColorStop(1, "transparent");
                c.strokeStyle = trail;
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(-15, -4);
                c.lineTo(-48, -4);
                c.moveTo(-15, 4);
                c.lineTo(-48, 4);
                c.stroke();

                c.strokeStyle = stroke;
                c.lineWidth = 1.3;
                c.fillStyle = fill;
                c.beginPath();
                c.moveTo(19, 0);
                c.lineTo(7, -2.6);
                c.lineTo(-1, -2.6);
                c.lineTo(-7, -18);
                c.lineTo(-11, -18);
                c.lineTo(-8, -2.6);
                c.lineTo(-15, -2.2);
                c.lineTo(-19, -8);
                c.lineTo(-21, -8);
                c.lineTo(-18.5, 0);
                c.lineTo(-21, 8);
                c.lineTo(-19, 8);
                c.lineTo(-15, 2.2);
                c.lineTo(-8, 2.6);
                c.lineTo(-11, 18);
                c.lineTo(-7, 18);
                c.lineTo(-1, 2.6);
                c.lineTo(7, 2.6);
                c.closePath();
                c.fill();
                c.stroke();
            } else if (mode === "TRUCK") {
                c.fillRect(-19, -6, 22, 11);
                c.strokeRect(-19, -6, 22, 11);
                c.fillStyle = sky;
                c.beginPath();
                c.moveTo(4, -4);
                c.lineTo(13, -4);
                c.lineTo(16.5, 0);
                c.lineTo(16.5, 5);
                c.lineTo(4, 5);
                c.closePath();
                c.fill();
                c.stroke();
                // Headlight beam
                const beam = c.createLinearGradient(17, 2, 34, 2);
                beam.addColorStop(0, sky);
                beam.addColorStop(1, "transparent");
                c.fillStyle = beam;
                c.globalAlpha = 0.4;
                c.beginPath();
                c.moveTo(17, 0);
                c.lineTo(34, -5);
                c.lineTo(34, 7);
                c.closePath();
                c.fill();
                c.globalAlpha = 1;
                c.fillStyle = stroke;
                [-14, -9, 1, 11].forEach((wx) => {
                    c.beginPath();
                    c.arc(wx, 6.6, 2.3, 0, Math.PI * 2);
                    c.fill();
                });
            } else if (mode === "AGV") {
                c.fillStyle = fill;
                c.fillRect(-10, -7, 20, 14);
                c.strokeRect(-10, -7, 20, 14);
                c.fillStyle = sky;
                c.beginPath();
                c.arc(0, 0, 3.2, 0, Math.PI * 2);
                c.fill();
                c.strokeStyle = sky;
                c.beginPath();
                c.arc(0, 0, 5.5 + Math.sin(tPhase * 5) * 1.4, 0, Math.PI * 2);
                c.stroke();
            } else if (mode === "VAN") {
                c.fillStyle = fill;
                c.beginPath();
                c.moveTo(-12, -5.5);
                c.lineTo(6, -5.5);
                c.lineTo(13, -0.5);
                c.lineTo(13, 5);
                c.lineTo(-12, 5);
                c.closePath();
                c.fill();
                c.stroke();
                c.fillStyle = sky;
                c.fillRect(2, -3.5, 6, 4);
                c.fillStyle = stroke;
                c.beginPath();
                c.arc(-7, 6.2, 2.2, 0, Math.PI * 2);
                c.arc(7.5, 6.2, 2.2, 0, Math.PI * 2);
                c.fill();
            }

            c.restore();

            if (width > 768 && (bright || showcaseRef.current)) {
                c.save();
                c.font = "600 9px ui-monospace, SFMono-Regular, monospace";
                c.fillStyle = isDark ? "rgba(186, 230, 253, 0.85)" : "rgba(0, 85, 179, 0.85)";
                c.fillText(tag, x + 16, y - 12);
                c.restore();
            }
        }

        function drawStage(
            c: CanvasRenderingContext2D,
            stage: StageNode,
            idx: number,
            isDark: boolean,
            tPhase: number
        ) {
            const x = stage.rx * width;
            const y = stage.ry * height;
            const dist = Math.hypot(mouseRef.current.x - x, mouseRef.current.y - y);
            const near = dist < 130;

            const sky = isDark ? "#38BDF8" : "#0071E3";
            const mono = isDark ? "rgba(248, 250, 252, 0.72)" : "rgba(9, 11, 14, 0.72)";
            const ring = stage.emphasis === "sky" || near ? sky : mono;
            const cardBg = isDark ? "rgba(10, 14, 22, 0.78)" : "rgba(255, 255, 255, 0.86)";
            const muted = isDark ? "rgba(161, 170, 184, 0.82)" : "rgba(75, 85, 99, 0.82)";

            c.save();

            // Expanding radar ripple
            const ripple = ((tPhase * 0.4 + idx * 0.23) % 1);
            c.strokeStyle = sky;
            c.globalAlpha = (1 - ripple) * (near ? 0.55 : 0.28);
            c.lineWidth = 1.2;
            c.beginPath();
            c.arc(x, y, 22 + ripple * 34, 0, Math.PI * 2);
            c.stroke();
            c.globalAlpha = 1;

            // Rotating dashed precision reticle
            c.save();
            c.translate(x, y);
            c.rotate(tPhase * (idx % 2 === 0 ? 0.35 : -0.35));
            c.strokeStyle = ring;
            c.globalAlpha = near ? 0.9 : 0.5;
            c.lineWidth = 1.1;
            c.setLineDash([4, 5]);
            c.beginPath();
            c.arc(0, 0, 28, 0, Math.PI * 2);
            c.stroke();
            c.setLineDash([]);
            c.restore();

            // Glass node disc
            c.fillStyle = cardBg;
            c.strokeStyle = ring;
            c.lineWidth = near ? 2 : 1.5;
            c.beginPath();
            c.arc(x, y, 20, 0, Math.PI * 2);
            c.fill();
            c.stroke();

            // Animated inner icon per SCM stage
            c.strokeStyle = ring;
            c.fillStyle = sky;
            c.lineWidth = 1.4;
            if (stage.id === "extract") {
                c.strokeRect(x - 9, y - 5, 7, 11);
                c.strokeRect(x + 2, y - 8, 7, 14);
                c.beginPath();
                c.moveTo(x - 9, y - 5);
                c.lineTo(x - 5.5, y - 10);
                c.lineTo(x - 2, y - 5);
                c.stroke();
            } else if (stage.id === "source") {
                c.beginPath();
                c.arc(x, y, 3.2, 0, Math.PI * 2);
                c.fill();
                for (let k = 0; k < 6; k++) {
                    const a = (k / 6) * Math.PI * 2 + tPhase * 0.55;
                    const nx = x + Math.cos(a) * 11;
                    const ny = y + Math.sin(a) * 11;
                    c.beginPath();
                    c.moveTo(x, y);
                    c.lineTo(nx, ny);
                    c.stroke();
                    c.beginPath();
                    c.arc(nx, ny, 1.8, 0, Math.PI * 2);
                    c.stroke();
                }
            } else if (stage.id === "port") {
                const swing = Math.sin(tPhase * 1.4) * 3;
                c.beginPath();
                c.moveTo(x - 10, y + 9);
                c.lineTo(x - 6, y - 9);
                c.lineTo(x + 11, y - 9);
                c.moveTo(x + 5, y - 9);
                c.lineTo(x + 5 + swing, y + 1);
                c.stroke();
                c.strokeRect(x + 1.5 + swing, y + 1, 7, 6);
            } else if (stage.id === "factory") {
                // Rotating precision gear inside plant
                c.save();
                c.translate(x, y);
                c.rotate(tPhase * 0.8);
                for (let t = 0; t < 8; t++) {
                    const a = (t / 8) * Math.PI * 2;
                    c.beginPath();
                    c.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
                    c.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
                    c.stroke();
                }
                c.beginPath();
                c.arc(0, 0, 6.5, 0, Math.PI * 2);
                c.stroke();
                c.restore();
            } else if (stage.id === "dc") {
                c.strokeRect(x - 10, y - 8, 20, 16);
                const scanY = y - 6 + ((Math.sin(tPhase * 2) + 1) / 2) * 12;
                c.beginPath();
                c.moveTo(x - 10, y - 2);
                c.lineTo(x + 10, y - 2);
                c.moveTo(x - 10, y + 3);
                c.lineTo(x + 10, y + 3);
                c.stroke();
                c.strokeStyle = sky;
                c.beginPath();
                c.moveTo(x - 9, scanY);
                c.lineTo(x + 9, scanY);
                c.stroke();
            } else if (stage.id === "retail") {
                c.beginPath();
                c.moveTo(x, y - 10);
                c.lineTo(x + 9, y - 4);
                c.lineTo(x + 9, y + 6);
                c.lineTo(x, y + 11);
                c.lineTo(x - 9, y + 6);
                c.lineTo(x - 9, y - 4);
                c.closePath();
                c.stroke();
            } else if (stage.id === "customer") {
                c.beginPath();
                c.arc(x, y - 3, 4.2, 0, Math.PI * 2);
                c.stroke();
                c.beginPath();
                c.arc(x, y + 10, 8, Math.PI * 1.15, Math.PI * 1.85);
                c.stroke();
            }

            // Glass Telemetry Label Pill
            if (width > 700) {
                const boxW = 148;
                const boxH = 42;
                const lx = x + 32 + boxW > width - 16 ? x - 32 - boxW : x + 32;
                const ly = y - 21;

                c.fillStyle = cardBg;
                c.strokeStyle = near ? sky : ring;
                c.globalAlpha = near || showcaseRef.current ? 0.96 : 0.72;
                c.lineWidth = 1;
                c.beginPath();
                c.roundRect(lx, ly, boxW, boxH, 9);
                c.fill();
                c.stroke();

                c.globalAlpha = 1;
                c.font = "700 8.5px ui-monospace, SFMono-Regular, monospace";
                c.fillStyle = sky;
                c.fillText(stage.code, lx + 9, ly + 13);

                c.font = "700 10px system-ui, -apple-system, sans-serif";
                c.fillStyle = isDark ? "#F8FAFC" : "#090B0E";
                c.fillText(stage.title, lx + 9, ly + 25);

                c.font = "500 8px ui-monospace, SFMono-Regular, monospace";
                c.fillStyle = muted;
                c.fillText(stage.metric, lx + 9, ly + 36);
            }

            c.restore();
        }

        function drawFrame() {
            if (!ctx) return;
            const isDark = document.documentElement.classList.contains("dark");
            const showFull = showcaseRef.current;

            ctx.clearRect(0, 0, width, height);

            const skyHex = isDark ? "#38BDF8" : "#0071E3";
            const skyLine = isDark ? "rgba(56, 189, 248, 0.36)" : "rgba(0, 113, 227, 0.28)";
            const monoLine = isDark ? "rgba(248, 250, 252, 0.2)" : "rgba(9, 11, 14, 0.17)";
            const vehicleStroke = isDark ? "rgba(248, 250, 252, 0.92)" : "rgba(9, 11, 14, 0.85)";
            const vehicleFill = isDark ? "rgba(10, 14, 22, 0.9)" : "rgba(255, 255, 255, 0.96)";

            if (!pausedRef.current) {
                phase += 0.016;
            }

            // 1. Subtle architectural conveyor lanes spanning viewport
            [0.29, 0.52, 0.78].forEach((ly, i) => {
                const y = ly * height;
                ctx.save();
                ctx.strokeStyle = isDark
                    ? "rgba(56, 189, 248, 0.09)"
                    : "rgba(0, 113, 227, 0.08)";
                ctx.lineWidth = 1;
                ctx.setLineDash([10, 12]);
                ctx.lineDashOffset = -phase * 22 * (i % 2 === 0 ? 1 : -1);
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
                ctx.stroke();
                ctx.restore();
            });

            // 2. Large slow-rotating precision blueprint rings in far corners
            [
                { cx: width * 0.92, cy: height * 0.1, r: 150, dir: 1 },
                { cx: width * 0.06, cy: height * 0.88, r: 170, dir: -1 },
            ].forEach((g) => {
                ctx.save();
                ctx.translate(g.cx, g.cy);
                ctx.rotate(phase * 0.08 * g.dir);
                ctx.strokeStyle = isDark
                    ? "rgba(56, 189, 248, 0.09)"
                    : "rgba(0, 113, 227, 0.08)";
                ctx.lineWidth = 1.2;
                ctx.setLineDash([14, 10]);
                ctx.beginPath();
                ctx.arc(0, 0, g.r, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.beginPath();
                ctx.arc(0, 0, g.r * 0.72, 0, Math.PI * 2);
                ctx.stroke();
                for (let k = 0; k < 12; k++) {
                    const a = (k / 12) * Math.PI * 2;
                    ctx.beginPath();
                    ctx.moveTo(Math.cos(a) * (g.r - 8), Math.sin(a) * (g.r - 8));
                    ctx.lineTo(Math.cos(a) * (g.r + 8), Math.sin(a) * (g.r + 8));
                    ctx.stroke();
                }
                ctx.restore();
            });

            // 3. Multi-modal Supply Chain Bezier Corridors
            CORRIDORS.forEach((cor) => {
                const a = STAGES[cor.from];
                const b = STAGES[cor.to];
                const x0 = a.rx * width;
                const y0 = a.ry * height;
                const x1 = cor.cp1x * width;
                const y1 = cor.cp1y * height;
                const x2 = cor.cp2x * width;
                const y2 = cor.cp2y * height;
                const x3 = b.rx * width;
                const y3 = b.ry * height;

                ctx.save();
                ctx.strokeStyle = cor.reverseLoop || cor.mode === "AIR" || cor.mode === "SHIP"
                    ? skyLine
                    : monoLine;
                ctx.lineWidth = showFull ? 2.2 : 1.7;
                if (cor.dashed) {
                    ctx.setLineDash(cor.dashed);
                    ctx.lineDashOffset = -phase * (cor.reverseLoop ? 32 : 20);
                }
                ctx.beginPath();
                ctx.moveTo(x0, y0);
                ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3);
                ctx.stroke();

                if (width > 920) {
                    const mid = cubic(0.5, x0, y0, x1, y1, x2, y2, x3, y3);
                    ctx.font = "600 8px ui-monospace, SFMono-Regular, monospace";
                    ctx.fillStyle = isDark
                        ? "rgba(186, 230, 253, 0.52)"
                        : "rgba(0, 85, 179, 0.56)";
                    ctx.fillText(
                        cor.reverseLoop ? `[${cor.mode} FEEDBACK]` : `[${cor.mode}]`,
                        mid.x - 18,
                        mid.y - 7
                    );
                }
                ctx.restore();
            });

            // 4. Moving vehicles & sky-blue data packets
            entities.forEach((e) => {
                if (!pausedRef.current) {
                    e.t = (e.t + e.speed) % 1;
                }
                const cor = CORRIDORS[e.cIdx];
                const a = STAGES[cor.from];
                const b = STAGES[cor.to];
                const pt = cubic(
                    e.t,
                    a.rx * width,
                    a.ry * height,
                    cor.cp1x * width,
                    cor.cp1y * height,
                    cor.cp2x * width,
                    cor.cp2y * height,
                    b.rx * width,
                    b.ry * height
                );
                const nearCursor = Math.hypot(mouseRef.current.x - pt.x, mouseRef.current.y - pt.y) < 120;
                drawVehicle(
                    ctx,
                    cor.mode,
                    pt.x,
                    pt.y,
                    pt.angle,
                    nearCursor ? skyHex : vehicleStroke,
                    vehicleFill,
                    skyHex,
                    e.tag,
                    isDark,
                    phase,
                    nearCursor
                );
            });

            // 5. All 7 End-to-End Stage Nodes
            STAGES.forEach((s, idx) => drawStage(ctx, s, idx, isDark, phase));

            animId = requestAnimationFrame(drawFrame);
        }

        drawFrame();

        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener("resize", resize);
            window.removeEventListener("pointermove", onMove);
        };
    }, []);

    return (
        <div
            aria-hidden="true"
            className={`fixed inset-0 pointer-events-none z-0 transition-opacity duration-500 ${
                showcaseMode ? "opacity-100" : "opacity-85 dark:opacity-80"
            }`}
        >
            <canvas ref={canvasRef} className="w-full h-full block" />
        </div>
    );
}
