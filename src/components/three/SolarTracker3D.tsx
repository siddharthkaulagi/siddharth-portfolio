"use client";

import React, { useMemo, useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { SceneViewport } from "./SceneErrorBoundary";

interface SolarTracker3DProps {
    sunAngle: number; // 15..165 deg
    cloudCover: number; // 0..80%
    soilMoisture: number; // 15..85%
    pumpActive: boolean;
    servoTiltDeg: number;
    trackedWatts: number;
    explode?: number; // 0..1
    isDark: boolean;
    paused?: boolean;
}

/* ---------- Deterministic Pseudo-Noise Helpers (fBm-style) ---------- */
function hash2(x: number, y: number): number {
    const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return h - Math.floor(h);
}

function valueNoise(x: number, y: number): number {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy);
    const b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1);
    const d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number): number {
    return (
        valueNoise(x, y) * 0.52 +
        valueNoise(x * 2.03, y * 2.03) * 0.28 +
        valueNoise(x * 4.11, y * 4.11) * 0.14 +
        valueNoise(x * 8.23, y * 8.23) * 0.06
    );
}

/* ---------- Procedural PBR Textures ---------- */
function createSolarCellTexture(): THREE.CanvasTexture | null {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, "#0A172B");
    grad.addColorStop(0.45, "#143058");
    grad.addColorStop(1, "#091526");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const cols = 4;
    const rows = 6;
    ctx.strokeStyle = "rgba(210, 232, 255, 0.58)";
    ctx.lineWidth = 4;
    for (let c = 1; c < cols; c++) {
        const x = (c / cols) * 512;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 512);
        ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
        const y = (r / rows) * 512;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
    }
    ctx.strokeStyle = "rgba(226, 240, 255, 0.26)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 36; i++) {
        const y = (i / 36) * 512;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
    }
    // Diagonal subtle specular shimmer
    const sheen = ctx.createLinearGradient(0, 0, 512, 260);
    sheen.addColorStop(0, "rgba(255,255,255,0.08)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0)");
    sheen.addColorStop(1, "rgba(255,160,80,0.07)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 512, 512);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
}

function createFieldSoilTexture(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null {
    if (typeof document === "undefined") return null;
    const size = 256;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    const b = document.createElement("canvas");
    b.width = size;
    b.height = size;
    const bctx = b.getContext("2d");
    if (!ctx || !bctx) return null;

    const img = ctx.createImageData(size, size);
    const bimg = bctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
        // Horizontal furrow wave aligned along crop rows
        const furrow = Math.sin((y / size) * Math.PI * 8) * 0.5 + 0.5;
        for (let x = 0; x < size; x++) {
            const n = fbm(x / 24, y / 24);
            const grit = hash2(x * 1.7, y * 1.7) * 0.14;
            const elev = Math.min(1, Math.max(0, furrow * 0.55 + n * 0.35 + grit));

            const i = (y * size + x) * 4;
            img.data[i] = Math.round(62 + elev * 52);
            img.data[i + 1] = Math.round(47 + elev * 38);
            img.data[i + 2] = Math.round(33 + elev * 24);
            img.data[i + 3] = 255;

            const bv = Math.round(elev * 255);
            bimg.data[i] = bv;
            bimg.data[i + 1] = bv;
            bimg.data[i + 2] = bv;
            bimg.data[i + 3] = 255;
        }
    }
    ctx.putImageData(img, 0, 0);
    bctx.putImageData(bimg, 0, 0);

    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(1.5, 1.5);

    const bumpMap = new THREE.CanvasTexture(b);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(1.5, 1.5);

    return { map, bumpMap };
}

function createGrassGroundTexture(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null {
    if (typeof document === "undefined") return null;
    const size = 256;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    const b = document.createElement("canvas");
    b.width = size;
    b.height = size;
    const bctx = b.getContext("2d");
    if (!ctx || !bctx) return null;

    const img = ctx.createImageData(size, size);
    const bimg = bctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const n = fbm(x / 30, y / 30);
            const micro = hash2(x * 2.1, y * 2.1) * 0.16;
            const v = Math.min(1, n * 0.8 + micro);

            const i = (y * size + x) * 4;
            // Rich muted agricultural meadow greens with noise color correction
            img.data[i] = Math.round(28 + v * 32);
            img.data[i + 1] = Math.round(58 + v * 50);
            img.data[i + 2] = Math.round(24 + v * 22);
            img.data[i + 3] = 255;

            const bv = Math.round(v * 255);
            bimg.data[i] = bv;
            bimg.data[i + 1] = bv;
            bimg.data[i + 2] = bv;
            bimg.data[i + 3] = 255;
        }
    }
    ctx.putImageData(img, 0, 0);
    bctx.putImageData(bimg, 0, 0);

    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(3, 2);

    const bumpMap = new THREE.CanvasTexture(b);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(3, 2);

    return { map, bumpMap };
}

function createBatteryScreenTexture(): THREE.CanvasTexture | null {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 160;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#080D14";
    ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 152);

    ctx.fillStyle = "#FF8C32";
    ctx.font = "bold 20px monospace";
    ctx.fillText("MPPT STORAGE", 22, 38);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "14px monospace";
    ctx.fillText("LiFePO4 · 48V BUS", 22, 62);

    // 5 charge bars
    for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i < 4 ? "#4ADE80" : "#334155";
        ctx.fillRect(22 + i * 42, 82, 32, 42);
    }

    ctx.fillStyle = "#E2E8F0";
    ctx.font = "bold 16px monospace";
    ctx.fillText("84% · ONLINE", 22, 146);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/* ---------- Instanced Meadow Grass Blades with Wind Sway ---------- */
function GrassField({ paused }: { paused?: boolean }) {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const bladeCount = 520;

    const { dummy, blades } = useMemo(() => {
        const list: { x: number; z: number; scaleY: number; rotY: number; phase: number; color: THREE.Color }[] = [];
        const palette = ["#2F5E2B", "#3B7031", "#4A843B", "#568E40", "#2A5026"];
        for (let i = 0; i < bladeCount; i++) {
            const rx = (hash2(i, 1.3) - 0.5) * 9.8;
            const rz = (hash2(i, 7.9) - 0.5) * 5.6;
            // Keep clear of the central solar pad and soil bed footprint
            const insideSolar = rx > -2.3 && rx < 0.7 && rz > -1.35 && rz < 1.35;
            const insideBed = rx > 0.75 && rx < 3.9 && rz > -1.55 && rz < 1.55;
            const insideStorage = rx > -4.35 && rx < -2.3 && rz > -1.2 && rz < 1.2;
            if (insideSolar || insideBed || insideStorage) continue;

            const scaleY = 0.16 + hash2(i, 4.1) * 0.24;
            const rotY = hash2(i, 9.2) * Math.PI * 2;
            const phase = hash2(i, 2.7) * Math.PI * 2;
            const color = new THREE.Color(palette[i % palette.length]);
            list.push({ x: rx, z: rz, scaleY, rotY, phase, color });
        }
        return { dummy: new THREE.Object3D(), blades: list };
    }, []);

    useEffect(() => {
        if (!meshRef.current) return;
        blades.forEach((b, i) => {
            dummy.position.set(b.x, b.scaleY * 0.5 - 0.02, b.z);
            dummy.rotation.set(0.08, b.rotY, 0);
            dummy.scale.set(1, b.scaleY / 0.22, 1);
            dummy.updateMatrix();
            meshRef.current!.setMatrixAt(i, dummy.matrix);
            meshRef.current!.setColorAt(i, b.color);
        });
        meshRef.current.instanceMatrix.needsUpdate = true;
        if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    }, [blades, dummy]);

    useFrame((state) => {
        if (!meshRef.current || paused) return;
        const t = state.clock.getElapsedTime();
        for (let i = 0; i < blades.length; i++) {
            const b = blades[i];
            const sway = Math.sin(t * 1.6 + b.phase + b.x * 0.6) * 0.14;
            dummy.position.set(b.x, b.scaleY * 0.5 - 0.02, b.z);
            dummy.rotation.set(sway * 0.5, b.rotY, sway);
            dummy.scale.set(1, b.scaleY / 0.22, 1);
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, blades.length]} castShadow receiveShadow>
            <coneGeometry args={[0.028, 0.22, 3]} />
            <meshStandardMaterial roughness={0.82} metalness={0.02} />
        </instancedMesh>
    );
}

/* ---------- Animated Drip Irrigation Spray & Pipe Drops ---------- */
function IrrigationDrops({ active }: { active: boolean }) {
    const groupRef = useRef<THREE.Group>(null);
    const drops = useMemo(
        () =>
            Array.from({ length: 24 }, (_, i) => ({
                row: i % 4,
                phase: (i / 24) % 1,
                slot: i % 3,
            })),
        []
    );

    useFrame((state) => {
        if (!groupRef.current || !active) return;
        const t = state.clock.getElapsedTime();
        groupRef.current.children.forEach((child, idx) => {
            const d = drops[idx];
            const progress = (t * 1.25 + d.phase) % 1;
            const z = (d.row - 1.5) * 0.62;
            const x = 1.25 + d.slot * 0.72 + Math.sin(progress * Math.PI) * 0.18;
            const y = 0.42 - progress * 0.22;
            child.position.set(x, y, z);
            child.scale.setScalar(1 - progress * 0.45);
        });
    });

    if (!active) return null;
    return (
        <group ref={groupRef}>
            {drops.map((_, i) => (
                <mesh key={i}>
                    <sphereGeometry args={[0.032, 8, 8]} />
                    <meshStandardMaterial
                        color="#60C5FF"
                        emissive="#1A94E8"
                        emissiveIntensity={0.8}
                        roughness={0.1}
                    />
                </mesh>
            ))}
        </group>
    );
}

/* ---------- Leafy Crop Cluster ---------- */
function CropPlant({ position, healthy }: { position: [number, number, number]; healthy: boolean }) {
    const leafColor = healthy ? "#3D8C40" : "#7E8248";
    const darkLeaf = healthy ? "#2B6A31" : "#64673A";
    return (
        <group position={position} scale={1.32}>
            <mesh position={[0, 0.09, 0]} castShadow>
                <cylinderGeometry args={[0.018, 0.025, 0.18, 6]} />
                <meshStandardMaterial color="#3E5C2E" roughness={0.85} />
            </mesh>
            {[0, 2.09, 4.18].map((ang, i) => (
                <mesh
                    key={ang}
                    position={[Math.cos(ang) * 0.08, 0.17 + i * 0.01, Math.sin(ang) * 0.08]}
                    rotation={[0.55, ang, 0.35]}
                    castShadow
                >
                    <boxGeometry args={[0.17, 0.022, 0.075]} />
                    <meshStandardMaterial color={i % 2 === 0 ? leafColor : darkLeaf} roughness={0.68} />
                </mesh>
            ))}
        </group>
    );
}

/* ---------- Main Solar Tracker + Storage + Farm Assembly ---------- */
function SolarRig({
    sunAngle,
    cloudCover,
    soilMoisture,
    pumpActive,
    servoTiltDeg,
    trackedWatts,
    explode = 0,
    isDark,
    paused,
}: SolarTracker3DProps) {
    const panelPivotRef = useRef<THREE.Group>(null);
    const glassLayerRef = useRef<THREE.Group>(null);
    const servoGroupRef = useRef<THREE.Group>(null);
    const storageLidRef = useRef<THREE.Group>(null);
    const storageCellsRef = useRef<THREE.Group>(null);
    const pcbGroupRef = useRef<THREE.Group>(null);
    const pipeGroupRef = useRef<THREE.Group>(null);
    const pedestalGroupRef = useRef<THREE.Group>(null);

    const solarTex = useMemo(() => createSolarCellTexture(), []);
    const soilTex = useMemo(() => createFieldSoilTexture(), []);
    const grassTex = useMemo(() => createGrassGroundTexture(), []);
    const screenTex = useMemo(() => createBatteryScreenTexture(), []);

    const rad = (sunAngle * Math.PI) / 180;
    const sunX = -Math.cos(rad) * 4.35;
    const sunY = Math.max(1.0, Math.sin(rad) * 2.95 + 0.55);
    const sunZ = 0.5;

    const elevationFactor = Math.sin(rad);
    const cloudDim = 1 - (cloudCover / 100) * 0.6;
    // Bright vivid orange sun at all angles, blazing golden-orange at peak
    const sunCoreColor = elevationFactor < 0.38 ? "#FF5D14" : "#FF7D1F";
    const sunHaloColor = "#FF9E3D";
    const sunLightColor = elevationFactor < 0.4 ? "#FFA25E" : "#FFD9A6";

    const soilColor = useMemo(() => {
        const dry = new THREE.Color("#9B7A5A");
        const wet = new THREE.Color("#3B2B1E");
        return dry.lerp(wet, THREE.MathUtils.clamp((soilMoisture - 15) / 70, 0, 1));
    }, [soilMoisture]);

    const conduitGeo = useMemo(() => {
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.75, 0.14, 0.25),
            new THREE.Vector3(-1.45, 0.11, 0.55),
            new THREE.Vector3(-2.3, 0.12, 0.3),
            new THREE.Vector3(-2.95, 0.18, 0.05),
        ]);
        return new THREE.TubeGeometry(curve, 24, 0.036, 10, false);
    }, []);

    const feedPipeGeo = useMemo(() => {
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-2.75, 0.1, -0.58),
            new THREE.Vector3(-0.9, 0.08, -1.25),
            new THREE.Vector3(0.95, 0.14, -1.15),
            new THREE.Vector3(1.18, 0.36, -0.92),
        ]);
        return new THREE.TubeGeometry(curve, 28, 0.048, 12, false);
    }, []);

    const arcGeo = useMemo(() => {
        const pts: THREE.Vector3[] = [];
        for (let a = 15; a <= 165; a += 5) {
            const r = (a * Math.PI) / 180;
            pts.push(new THREE.Vector3(-Math.cos(r) * 4.35, Math.max(1.0, Math.sin(r) * 2.95 + 0.55), 0.5));
        }
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.016, 6, false);
    }, []);

    // Live incident ray geometry from Sun directly to center of solar panel
    const rayGeo = useMemo(() => {
        const start = new THREE.Vector3(sunX, sunY, sunZ);
        const end = new THREE.Vector3(-0.65, 1.48, -0.05);
        return new THREE.TubeGeometry(new THREE.LineCurve3(start, end), 1, 0.018, 6, false);
    }, [sunX, sunY, sunZ]);

    useFrame((_, rawDelta) => {
        const delta = Math.min(rawDelta, 0.05);
        const lerpF = Math.min(1, delta * 6.5);

        if (panelPivotRef.current) {
            const targetZ = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(servoTiltDeg, -62, 62));
            panelPivotRef.current.rotation.z = THREE.MathUtils.lerp(
                panelPivotRef.current.rotation.z,
                targetZ,
                lerpF
            );
        }
        // Smooth explode / assemble motion for every subsystem
        if (glassLayerRef.current) {
            glassLayerRef.current.position.y = THREE.MathUtils.lerp(
                glassLayerRef.current.position.y,
                explode * 1.15,
                lerpF
            );
        }
        if (servoGroupRef.current) {
            servoGroupRef.current.position.z = THREE.MathUtils.lerp(
                servoGroupRef.current.position.z,
                explode * 0.72,
                lerpF
            );
        }
        if (pedestalGroupRef.current) {
            pedestalGroupRef.current.position.y = THREE.MathUtils.lerp(
                pedestalGroupRef.current.position.y,
                explode * 0.35,
                lerpF
            );
        }
        if (storageLidRef.current) {
            storageLidRef.current.position.y = THREE.MathUtils.lerp(
                storageLidRef.current.position.y,
                1.08 + explode * 0.92,
                lerpF
            );
        }
        if (storageCellsRef.current) {
            storageCellsRef.current.position.y = THREE.MathUtils.lerp(
                storageCellsRef.current.position.y,
                0.42 + explode * 0.42,
                lerpF
            );
        }
        if (pcbGroupRef.current) {
            pcbGroupRef.current.position.y = THREE.MathUtils.lerp(
                pcbGroupRef.current.position.y,
                0.06 + explode * 0.58,
                lerpF
            );
            pcbGroupRef.current.position.z = THREE.MathUtils.lerp(
                pcbGroupRef.current.position.z,
                0.98 + explode * 0.52,
                lerpF
            );
        }
        if (pipeGroupRef.current) {
            pipeGroupRef.current.position.y = THREE.MathUtils.lerp(
                pipeGroupRef.current.position.y,
                explode * 0.62,
                lerpF
            );
        }
    });

    const aluColor = isDark ? "#E4E4E7" : "#D4D4D8";
    const chargeGlow = Math.min(1, trackedWatts / 24);

    return (
        <group position={[0.1, -0.95, 0]}>
            {/* Sun-synced Key Directional Sunlight */}
            <directionalLight
                position={[sunX, sunY, sunZ + 1.2]}
                intensity={3.1 * cloudDim}
                color={sunLightColor}
                castShadow
                shadow-mapSize={[1024, 1024]}
                shadow-camera-left={-6}
                shadow-camera-right={6}
                shadow-camera-top={5}
                shadow-camera-bottom={-5}
                shadow-bias={-0.0005}
            />

            {/* Sun Trajectory Arc */}
            <mesh geometry={arcGeo}>
                <meshBasicMaterial color="#FF9E3D" transparent opacity={0.42} />
            </mesh>

            {/* Solar Incident Ray Beam from Sun → Panel Center */}
            <mesh geometry={rayGeo}>
                <meshBasicMaterial color="#FF9436" transparent opacity={0.28 * cloudDim} />
            </mesh>

            {/* Bright Orange Glowing Sun */}
            <group position={[sunX, sunY, sunZ]}>
                <mesh>
                    <sphereGeometry args={[0.36, 28, 28]} />
                    <meshStandardMaterial
                        color={sunCoreColor}
                        emissive={sunCoreColor}
                        emissiveIntensity={2.8 * cloudDim}
                        roughness={0.08}
                    />
                </mesh>
                <mesh>
                    <sphereGeometry args={[0.56, 24, 24]} />
                    <meshBasicMaterial color={sunHaloColor} transparent opacity={0.24 * cloudDim} />
                </mesh>
                <mesh>
                    <sphereGeometry args={[0.8, 24, 24]} />
                    <meshBasicMaterial color="#FFB463" transparent opacity={0.08 * cloudDim} />
                </mesh>
            </group>

            {/* Lush Noise-Textured Farm Meadow Platform */}
            <mesh position={[0, -0.22, 0]} receiveShadow>
                <boxGeometry args={[10.4, 0.44, 6.2]} />
                <meshStandardMaterial
                    map={grassTex?.map ?? undefined}
                    bumpMap={grassTex?.bumpMap ?? undefined}
                    bumpScale={0.06}
                    color={grassTex ? "#FFFFFF" : "#3A6B35"}
                    roughness={0.94}
                    metalness={0.0}
                />
            </mesh>
            {/* Earth cross-section edge trim */}
            <mesh position={[0, -0.31, 0]}>
                <boxGeometry args={[10.44, 0.28, 6.24]} />
                <meshStandardMaterial color="#3B2D20" roughness={0.96} />
            </mesh>

            {/* Instanced Wind-Swaying Grass Blades */}
            <GrassField paused={paused} />

            {/* Power Conduit & Irrigation Supply Pipe */}
            <mesh geometry={conduitGeo} castShadow>
                <meshStandardMaterial color="#27272A" roughness={0.45} metalness={0.5} />
            </mesh>
            <mesh geometry={feedPipeGeo} castShadow>
                <meshStandardMaterial color={pumpActive ? "#38BDF8" : "#94A3B8"} roughness={0.35} metalness={0.55} />
            </mesh>

            {/* ==================== BATTERY / INVERTER STORAGE UNIT ==================== */}
            <group position={[-3.35, 0, -0.05]}>
                {/* Concrete foundation pad */}
                <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
                    <boxGeometry args={[1.6, 0.12, 1.55]} />
                    <meshStandardMaterial color="#9CA3AF" roughness={0.85} />
                </mesh>
                {/* Enclosure base shell */}
                <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
                    <boxGeometry args={[1.28, 0.94, 1.12]} />
                    <meshStandardMaterial color="#27272A" metalness={0.55} roughness={0.38} />
                </mesh>
                {/* Front LCD Telemetry Display */}
                <mesh position={[0, 0.68, 0.568]}>
                    <planeGeometry args={[0.72, 0.44]} />
                    <meshStandardMaterial
                        map={screenTex ?? undefined}
                        emissive="#1A3A28"
                        emissiveIntensity={0.45}
                        roughness={0.22}
                    />
                </mesh>
                {/* Charge status LED strip */}
                <mesh position={[0, 0.96, 0.565]}>
                    <boxGeometry args={[0.92, 0.045, 0.03]} />
                    <meshStandardMaterial
                        color={chargeGlow > 0.45 ? "#4ADE80" : "#FF8C32"}
                        emissive={chargeGlow > 0.45 ? "#22C55E" : "#FF7D1F"}
                        emissiveIntensity={0.8 + chargeGlow * 1.4}
                    />
                </mesh>
                {/* Internal LiFePO4 battery cell racks (revealed on explode!) */}
                <group ref={storageCellsRef} position={[0, 0.42, 0]}>
                    {[-0.32, 0, 0.32].map((x) => (
                        <mesh key={x} position={[x, 0, 0]} castShadow>
                            <boxGeometry args={[0.24, 0.54, 0.72]} />
                            <meshStandardMaterial color="#1D4ED8" metalness={0.4} roughness={0.35} />
                        </mesh>
                    ))}
                </group>
                {/* Detachable Top Roof Lid */}
                <group ref={storageLidRef} position={[0, 1.08, 0]}>
                    <mesh castShadow>
                        <boxGeometry args={[1.42, 0.09, 1.26]} />
                        <meshStandardMaterial color={aluColor} metalness={0.82} roughness={0.25} />
                    </mesh>
                </group>
            </group>

            {/* ==================== ARDUINO + MPPT PCB ASSEMBLY ==================== */}
            <group ref={pcbGroupRef} position={[-0.75, 0.06, 0.98]}>
                <mesh castShadow receiveShadow>
                    <boxGeometry args={[1.22, 0.08, 0.82]} />
                    <meshStandardMaterial color="#112A22" roughness={0.42} metalness={0.35} />
                </mesh>
                <mesh position={[-0.18, 0.07, 0]}>
                    <boxGeometry args={[0.36, 0.06, 0.24]} />
                    <meshStandardMaterial color="#09090B" roughness={0.35} metalness={0.6} />
                </mesh>
                <mesh position={[0.42, 0.1, -0.18]}>
                    <boxGeometry args={[0.24, 0.14, 0.24]} />
                    <meshStandardMaterial color="#E4E4E7" metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0.32, 0.07, 0.22]}>
                    <cylinderGeometry args={[0.04, 0.04, 0.06, 12]} />
                    <meshStandardMaterial
                        color={pumpActive ? "#38BDF8" : "#FF8C32"}
                        emissive={pumpActive ? "#0EA5E9" : "#FF7D1F"}
                        emissiveIntensity={1.8}
                    />
                </mesh>
            </group>

            {/* ==================== CNC SOLAR TRACKER PEDESTAL ==================== */}
            <group position={[-0.65, 0, -0.05]}>
                {/* Concrete footing */}
                <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
                    <cylinderGeometry args={[0.88, 0.96, 0.12, 32]} />
                    <meshStandardMaterial color="#9CA3AF" roughness={0.86} />
                </mesh>

                <group ref={pedestalGroupRef}>
                    {/* Base Flange */}
                    <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
                        <cylinderGeometry args={[0.64, 0.72, 0.14, 32]} />
                        <meshStandardMaterial color={aluColor} metalness={0.86} roughness={0.24} />
                    </mesh>
                    {/* Upright Column */}
                    <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
                        <cylinderGeometry args={[0.19, 0.24, 1.08, 24]} />
                        <meshStandardMaterial color={aluColor} metalness={0.86} roughness={0.22} />
                    </mesh>

                    {/* Servo Motor + Gear Housing (slides forward on explode!) */}
                    <group ref={servoGroupRef}>
                        <mesh position={[0, 1.28, 0.22]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                            <cylinderGeometry args={[0.24, 0.24, 0.28, 24]} />
                            <meshStandardMaterial color="#1A73E8" metalness={0.78} roughness={0.22} />
                        </mesh>
                        <mesh position={[0, 1.28, -0.14]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                            <boxGeometry args={[0.36, 0.36, 0.42]} />
                            <meshStandardMaterial color="#18181B" metalness={0.72} roughness={0.3} />
                        </mesh>
                    </group>

                    {/* Pivoting Dual-Axis Solar Array */}
                    <group ref={panelPivotRef} position={[0, 1.44, 0]}>
                        {/* Aluminum backing truss frame */}
                        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
                            <boxGeometry args={[2.55, 0.09, 1.66]} />
                            <meshStandardMaterial color={aluColor} metalness={0.88} roughness={0.22} />
                        </mesh>
                        {/* Photovoltaic glass layer (separates upward on explode!) */}
                        <group ref={glassLayerRef}>
                            <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                                <planeGeometry args={[2.42, 1.54]} />
                                <meshStandardMaterial
                                    map={solarTex ?? undefined}
                                    color={solarTex ? "#FFFFFF" : "#18181B"}
                                    metalness={0.62}
                                    roughness={0.14}
                                />
                            </mesh>
                            {/* LDR East & West sensor domes */}
                            <mesh position={[-1.29, 0.16, 0]}>
                                <cylinderGeometry args={[0.065, 0.075, 0.12, 16]} />
                                <meshStandardMaterial color="#FF8C32" emissive="#FF7D1F" emissiveIntensity={0.4} metalness={0.75} roughness={0.25} />
                            </mesh>
                            <mesh position={[1.29, 0.16, 0]}>
                                <cylinderGeometry args={[0.065, 0.075, 0.12, 16]} />
                                <meshStandardMaterial color="#FF8C32" emissive="#FF7D1F" emissiveIntensity={0.4} metalness={0.75} roughness={0.25} />
                            </mesh>
                        </group>
                    </group>
                </group>
            </group>

            {/* ==================== FARM CROP FIELD & DRIP IRRIGATION ==================== */}
            <group position={[2.45, 0, 0]}>
                {/* Raised timber bed frame */}
                <mesh position={[0, 0.11, 0]} castShadow receiveShadow>
                    <boxGeometry args={[3.1, 0.24, 2.95]} />
                    <meshStandardMaterial color="#4A3525" roughness={0.86} metalness={0.05} />
                </mesh>
                {/* Noise-perturbed furrowed soil bed */}
                <mesh position={[0, 0.24, 0]} receiveShadow>
                    <boxGeometry args={[2.92, 0.08, 2.76]} />
                    <meshStandardMaterial
                        map={soilTex?.map ?? undefined}
                        bumpMap={soilTex?.bumpMap ?? undefined}
                        bumpScale={0.08}
                        color={soilColor}
                        roughness={0.96}
                        metalness={0.0}
                    />
                </mesh>

                {/* 4 Rows of Leafy Crops */}
                {[-0.93, -0.31, 0.31, 0.93].map((z) => (
                    <group key={z}>
                        {[-0.98, -0.32, 0.32, 0.98].map((x) => (
                            <CropPlant key={x} position={[x, 0.28, z]} healthy={soilMoisture >= 34} />
                        ))}
                    </group>
                ))}

                {/* Irrigation Header Manifold + 4 Drip Lateral Pipes (lift on explode!) */}
                <group ref={pipeGroupRef}>
                    {/* Main header along left side of crop bed */}
                    <mesh position={[-1.32, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                        <cylinderGeometry args={[0.05, 0.05, 2.55, 16]} />
                        <meshStandardMaterial
                            color={pumpActive ? "#38BDF8" : "#CBD5E1"}
                            metalness={0.62}
                            roughness={0.28}
                        />
                    </mesh>
                    {/* 4 Drip irrigation lines running down each crop furrow */}
                    {[-0.93, -0.31, 0.31, 0.93].map((z) => (
                        <group key={z}>
                            <mesh position={[0, 0.33, z + 0.14]} rotation={[0, 0, Math.PI / 2]} castShadow>
                                <cylinderGeometry args={[0.022, 0.022, 2.66, 10]} />
                                <meshStandardMaterial color="#1E293B" roughness={0.42} metalness={0.35} />
                            </mesh>
                            {/* Emitter nozzles */}
                            {[-0.98, -0.32, 0.32, 0.98].map((x) => (
                                <mesh key={x} position={[x, 0.355, z + 0.14]}>
                                    <cylinderGeometry args={[0.032, 0.032, 0.04, 8]} />
                                    <meshStandardMaterial
                                        color={pumpActive ? "#38BDF8" : "#64748B"}
                                        emissive={pumpActive ? "#0284C7" : "#000000"}
                                        emissiveIntensity={pumpActive ? 0.6 : 0}
                                    />
                                </mesh>
                            ))}
                        </group>
                    ))}
                </group>
            </group>

            <IrrigationDrops active={pumpActive} />
        </group>
    );
}

export function SolarTracker3D(props: SolarTracker3DProps) {
    const rad = (props.sunAngle * Math.PI) / 180;
    const elev = Math.sin(rad);
    const skyBg = props.isDark
        ? elev < 0.35
            ? "#1A120E"
            : "#0B1018"
        : elev < 0.35
        ? "#F6E7D8"
        : "#E6EFF8";

    return (
        <SceneViewport
            fallbackSrc="/redesign/solar-rig-studio.jpg"
            fallbackAlt="Photorealistic solar tracker smart farm prototype"
        >
            <div className="w-full h-full">
                <Canvas
                    shadows="percentage"
                    dpr={[1, 1.5]}
                    camera={{ position: [0.2, 3.85, 11.4], fov: 36 }}
                    gl={{
                        antialias: true,
                        alpha: false,
                        toneMapping: THREE.ACESFilmicToneMapping,
                        toneMappingExposure: props.isDark ? 1.08 : 1.02,
                        powerPreference: "high-performance",
                    }}
                >
                    <color attach="background" args={[skyBg]} />
                    <fog attach="fog" args={[skyBg, 14, 28]} />

                    <ambientLight intensity={props.isDark ? 0.45 : 0.72} />
                    <hemisphereLight args={["#DDEEFF", "#2C4C28", props.isDark ? 0.75 : 1.05]} />

                    {/* Procedural HDRI-style Environment Softboxes (sky zenith + solar orange rim + meadow bounce) */}
                    <Environment resolution={256} frames={1}>
                        <Lightformer form="rect" intensity={2.4} color="#FFFFFF" position={[0, 9, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[20, 20, 1]} />
                        <Lightformer form="ring" intensity={2.1} color="#FFD1A3" position={[6, 4, 8]} rotation={[0, Math.PI, 0]} scale={14} />
                        <Lightformer form="rect" intensity={1.6} color="#9AC5F8" position={[-9, 3, -2]} rotation={[0, Math.PI / 2, 0]} scale={[14, 8, 1]} />
                        <Lightformer form="rect" intensity={0.9} color="#3A6B35" position={[0, -4, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[22, 22, 1]} />
                    </Environment>

                    <SolarRig {...props} />

                    <ContactShadows
                        frames={1}
                        resolution={256}
                        position={[0, -1.41, 0]}
                        opacity={props.isDark ? 0.52 : 0.25}
                        scale={14}
                        blur={2.4}
                        far={4}
                    />

                    <OrbitControls
                        enablePan={false}
                        minDistance={4.8}
                        maxDistance={15}
                        minPolarAngle={0.28}
                        maxPolarAngle={Math.PI / 2.08}
                    />
                </Canvas>
            </div>
        </SceneViewport>
    );
}
