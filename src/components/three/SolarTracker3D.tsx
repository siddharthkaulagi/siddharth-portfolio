"use client";

import React, { useMemo, useRef } from "react";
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
    isDark: boolean;
}

function createSolarCellTexture(): THREE.CanvasTexture | null {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Deep monocrystalline photovoltaic base
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, "#0E1D33");
    grad.addColorStop(0.5, "#152B4A");
    grad.addColorStop(1, "#0B1626");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Cell grid lines
    const cols = 4;
    const rows = 6;
    ctx.strokeStyle = "rgba(180, 210, 240, 0.5)";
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

    // Fine silver busbars
    ctx.strokeStyle = "rgba(210, 228, 245, 0.25)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 32; i++) {
        const y = (i / 32) * 512;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
    }

    // Corner chamfers
    ctx.fillStyle = "#1E2D3D";
    for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
            const x = (c / cols) * 512;
            const y = (r / rows) * 512;
            ctx.fillRect(x - 3, y - 3, 6, 6);
        }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function IrrigationDrops({ active }: { active: boolean }) {
    const groupRef = useRef<THREE.Group>(null);
    const drops = useMemo(
        () =>
            Array.from({ length: 18 }, (_, i) => ({
                lane: i % 3,
                phase: i / 18,
            })),
        []
    );

    useFrame((state) => {
        if (!groupRef.current || !active) return;
        const t = state.clock.getElapsedTime();
        groupRef.current.children.forEach((child, idx) => {
            const d = drops[idx];
            const progress = (t * 1.1 + d.phase) % 1;
            const z = (d.lane - 1) * 0.55;
            const x = 1.55 + progress * 1.45;
            const y = 0.62 - progress * progress * 0.65;
            child.position.set(x, y, z);
            child.scale.setScalar(1 - progress * 0.35);
        });
    });

    if (!active) return null;
    return (
        <group ref={groupRef}>
            {drops.map((_, i) => (
                <mesh key={i}>
                    <sphereGeometry args={[0.042, 10, 10]} />
                    <meshStandardMaterial
                        color="#6EC1E4"
                        emissive="#3A9BC4"
                        emissiveIntensity={0.65}
                        roughness={0.1}
                    />
                </mesh>
            ))}
        </group>
    );
}

function SolarRig({
    sunAngle,
    cloudCover,
    soilMoisture,
    pumpActive,
    servoTiltDeg,
    isDark,
}: SolarTracker3DProps) {
    const panelPivotRef = useRef<THREE.Group>(null);
    const solarTex = useMemo(() => createSolarCellTexture(), []);

    const rad = (sunAngle * Math.PI) / 180;
    const sunX = -Math.cos(rad) * 4.5;
    const sunY = Math.max(0.85, Math.sin(rad) * 4.2 + 0.35);
    const sunZ = 0.55;

    const elevationFactor = Math.sin(rad);
    const cloudDim = 1 - (cloudCover / 100) * 0.62;
    const sunColor = elevationFactor < 0.45 ? "#FFA75A" : "#FFF2C9";

    const soilColor = useMemo(() => {
        const dry = new THREE.Color("#7A5C43");
        const wet = new THREE.Color("#2D2218");
        return dry.lerp(wet, THREE.MathUtils.clamp((soilMoisture - 15) / 70, 0, 1));
    }, [soilMoisture]);

    useFrame((_, rawDelta) => {
        if (!panelPivotRef.current) return;
        const delta = Math.min(rawDelta, 0.05);
        const targetZ = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(servoTiltDeg, -62, 62));
        panelPivotRef.current.rotation.z = THREE.MathUtils.lerp(
            panelPivotRef.current.rotation.z,
            targetZ,
            delta * 6
        );
    });

    const aluColor = isDark ? "#DCE3EC" : "#CBD5E1";
    const brassColor = isDark ? "#38BDF8" : "#0071E3";
    const plinthColor = isDark ? "#0E131D" : "#E5ECF6";

    // Arc geometry for sun trajectory
    const arcGeo = useMemo(() => {
        const pts: THREE.Vector3[] = [];
        for (let a = 15; a <= 165; a += 5) {
            const r = (a * Math.PI) / 180;
            pts.push(new THREE.Vector3(-Math.cos(r) * 4.5, Math.sin(r) * 4.2 + 0.35, 0.55));
        }
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.014, 6, false);
    }, []);

    return (
        <group position={[-0.2, -0.7, 0]}>
            {/* Dynamic Directional Sunlight synced to Sun Sphere */}
            <directionalLight
                position={[sunX, sunY, sunZ]}
                intensity={2.8 * cloudDim}
                color={sunColor}
                castShadow
                shadow-mapSize={[512, 512]}
            />

            {/* Sun Trajectory Arc */}
            <mesh geometry={arcGeo}>
                <meshStandardMaterial color="#38BDF8" transparent opacity={0.48} roughness={0.4} />
            </mesh>

            {/* Sun Sphere */}
            <group position={[sunX, sunY, sunZ]}>
                <mesh>
                    <sphereGeometry args={[0.32, 24, 24]} />
                    <meshStandardMaterial
                        color={sunColor}
                        emissive={sunColor}
                        emissiveIntensity={2.1 * cloudDim}
                        roughness={0.1}
                    />
                </mesh>
                <mesh>
                    <sphereGeometry args={[0.48, 24, 24]} />
                    <meshBasicMaterial color={sunColor} transparent opacity={0.16 * cloudDim} />
                </mesh>
            </group>

            {/* Lab Bench Slate Base */}
            <mesh position={[0.45, -0.22, 0]} receiveShadow>
                <boxGeometry args={[7.4, 0.38, 3.6]} />
                <meshStandardMaterial color={plinthColor} roughness={0.65} metalness={0.22} />
            </mesh>

            {/* Arduino Uno + MPPT Controller PCB Assembly */}
            <group position={[-1.05, 0.02, 0.85]}>
                <mesh castShadow receiveShadow>
                    <boxGeometry args={[1.18, 0.08, 0.84]} />
                    <meshStandardMaterial color="#0C2D48" roughness={0.38} metalness={0.38} />
                </mesh>
                <mesh position={[-0.15, 0.07, 0]}>
                    <boxGeometry args={[0.36, 0.06, 0.24]} />
                    <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.6} />
                </mesh>
                <mesh position={[0.46, 0.1, -0.18]}>
                    <boxGeometry args={[0.22, 0.14, 0.26]} />
                    <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0.32, 0.07, 0.2]}>
                    <cylinderGeometry args={[0.04, 0.04, 0.06, 12]} />
                    <meshStandardMaterial
                        color={pumpActive ? "#38BDF8" : "#F8FAFC"}
                        emissive={pumpActive ? "#0EA5E9" : "#7DD3FC"}
                        emissiveIntensity={1.6}
                    />
                </mesh>
            </group>

            {/* CNC Aluminum Tracker Pedestal & Yoke */}
            <group position={[-0.95, 0, -0.1]}>
                {/* Base Flange */}
                <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
                    <cylinderGeometry args={[0.72, 0.78, 0.16, 32]} />
                    <meshStandardMaterial color={aluColor} metalness={0.88} roughness={0.28} />
                </mesh>
                {/* Upright Column */}
                <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
                    <cylinderGeometry args={[0.2, 0.26, 1.05, 24]} />
                    <meshStandardMaterial color={aluColor} metalness={0.88} roughness={0.26} />
                </mesh>
                {/* Brass Servo Gear Housing */}
                <mesh position={[0, 1.18, 0.22]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <cylinderGeometry args={[0.24, 0.24, 0.28, 24]} />
                    <meshStandardMaterial color={brassColor} metalness={0.92} roughness={0.24} />
                </mesh>
                <mesh position={[0, 1.18, -0.15]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <boxGeometry args={[0.36, 0.36, 0.42]} />
                    <meshStandardMaterial color="#232825" metalness={0.7} roughness={0.32} />
                </mesh>

                {/* Pivoting Solar Panel Assembly */}
                <group ref={panelPivotRef} position={[0, 1.32, 0]}>
                    {/* Anodized Aluminum Frame */}
                    <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
                        <boxGeometry args={[2.35, 0.09, 1.56]} />
                        <meshStandardMaterial color={aluColor} metalness={0.9} roughness={0.25} />
                    </mesh>
                    {/* Monocrystalline Silicon Cell Surface */}
                    <mesh position={[0, 0.172, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                        <planeGeometry args={[2.22, 1.44]} />
                        <meshStandardMaterial
                            map={solarTex ?? undefined}
                            color={solarTex ? "#FFFFFF" : "#152B4A"}
                            metalness={0.55}
                            roughness={0.18}
                        />
                    </mesh>
                    {/* East & West LDR Light Sensor Pods */}
                    <mesh position={[-1.18, 0.18, 0]}>
                        <cylinderGeometry args={[0.06, 0.07, 0.12, 16]} />
                        <meshStandardMaterial color={brassColor} metalness={0.8} roughness={0.25} />
                    </mesh>
                    <mesh position={[1.18, 0.18, 0]}>
                        <cylinderGeometry args={[0.06, 0.07, 0.12, 16]} />
                        <meshStandardMaterial color={brassColor} metalness={0.8} roughness={0.25} />
                    </mesh>
                </group>
            </group>

            {/* Precision Agriculture Soil Bed & Drip Irrigation Rig */}
            <group position={[2.25, 0, 0]}>
                <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
                    <boxGeometry args={[2.1, 0.34, 2.2]} />
                    <meshStandardMaterial color="#252A27" roughness={0.55} metalness={0.35} />
                </mesh>
                <mesh position={[0, 0.34, 0]} receiveShadow>
                    <boxGeometry args={[1.92, 0.08, 2.02]} />
                    <meshStandardMaterial color={soilColor} roughness={0.95} metalness={0.0} />
                </mesh>
                {/* Row Sprout Indicators */}
                {[-0.55, 0, 0.55].map((z) => (
                    <group key={z}>
                        {[-0.5, 0, 0.5].map((x) => (
                            <mesh key={x} position={[x, 0.45, z]} castShadow>
                                <coneGeometry args={[0.09, 0.22, 6]} />
                                <meshStandardMaterial
                                    color={soilMoisture < 38 ? "#94A3B8" : "#38BDF8"}
                                    roughness={0.55}
                                />
                            </mesh>
                        ))}
                    </group>
                ))}
                {/* Anodized Chrome Irrigation Manifold Pipe */}
                <mesh position={[-0.95, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <cylinderGeometry args={[0.045, 0.045, 1.9, 16]} />
                    <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.22} />
                </mesh>
            </group>

            {/* Animated Drip Spray Particles */}
            <IrrigationDrops active={pumpActive} />
        </group>
    );
}

export function SolarTracker3D(props: SolarTracker3DProps) {
    return (
        <SceneViewport
            fallbackSrc="/redesign/solar-rig-studio.jpg"
            fallbackAlt="Photorealistic dual-axis solar tracker engineering prototype"
        >
            <div className="w-full h-full">
                <Canvas
                    shadows
                    dpr={[1, 1.5]}
                    camera={{ position: [1.4, 3.4, 7.2], fov: 37 }}
                    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
                >
                    <ambientLight intensity={props.isDark ? 0.58 : 0.84} />
                    <hemisphereLight args={["#F8FAFC", "#1E293B", 0.88]} />

                    <Environment resolution={256} frames={1}>
                        <Lightformer
                            form="rect"
                            intensity={2.4}
                            color="#FFFFFF"
                            position={[0, 8, 2]}
                            rotation={[Math.PI / 2, 0, 0]}
                            scale={[18, 18, 1]}
                        />
                        <Lightformer
                            form="rect"
                            intensity={2.1}
                            color="#FFFFFF"
                            position={[0, 2, 10]}
                            rotation={[0, Math.PI, 0]}
                            scale={[18, 10, 1]}
                        />
                        <Lightformer
                            form="rect"
                            intensity={1.9}
                            color="#7DD3FC"
                            position={[-8, 2, 0]}
                            rotation={[0, Math.PI / 2, 0]}
                            scale={[12, 6, 1]}
                        />
                    </Environment>

                    <SolarRig {...props} />

                    <ContactShadows
                        frames={1}
                        resolution={256}
                        position={[0.25, -1.12, 0]}
                        opacity={props.isDark ? 0.5 : 0.24}
                        scale={12}
                        blur={2.2}
                        far={4}
                    />

                    <OrbitControls
                        enablePan={false}
                        minDistance={5}
                        maxDistance={12}
                        minPolarAngle={0.35}
                        maxPolarAngle={Math.PI / 2.15}
                    />
                </Canvas>
            </div>
        </SceneViewport>
    );
}
