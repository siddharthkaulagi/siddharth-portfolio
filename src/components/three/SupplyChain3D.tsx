"use client";

import React, { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { SceneViewport } from "./SceneErrorBoundary";

export interface ScmNodeData {
    id: string;
    name: string;
    region: string;
    otd: string;
    orders: number;
}

interface SupplyChain3DProps {
    nodes: ScmNodeData[];
    selectedNode: number;
    onSelectNode: (index: number) => void;
    demandShock: number;
    leadTimeTenths: number;
    safetyPolicy: 1 | 2 | 3;
    reorderPointUnits: number;
    safetyStockUnits: number;
    isDark: boolean;
    paused: boolean;
}

const BASELINE_DEMAND = [28, 31, 29, 34, 32, 36, 35, 39, 37, 41, 38, 42];

function LogisticsTable({
    nodes,
    selectedNode,
    onSelectNode,
    demandShock,
    leadTimeTenths,
    safetyPolicy,
    reorderPointUnits,
    isDark,
    paused,
}: Omit<SupplyChain3DProps, "safetyStockUnits">) {
    const [hovered, setHovered] = useState<number | null>(null);
    const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
    const tmpVec = useMemo(() => new THREE.Vector3(), []);

    const { positions, curves, tubeGeos } = useMemo(() => {
        const posArr: THREE.Vector3[] = [];
        const curveArr: THREE.CatmullRomCurve3[] = [];
        const geoArr: THREE.TubeGeometry[] = [];
        nodes.forEach((_, idx) => {
            const angle = (idx / nodes.length) * Math.PI * 2 - Math.PI / 2;
            const r = 3.05;
            const pos = new THREE.Vector3(Math.cos(angle) * r, 0, Math.sin(angle) * r);
            posArr.push(pos);
            const mid = pos.clone().multiplyScalar(0.5);
            mid.y = 1.05 + (idx % 2) * 0.28;
            const curve = new THREE.CatmullRomCurve3([pos.clone().setY(0.45), mid, new THREE.Vector3(0, 0.9, 0)]);
            curveArr.push(curve);
            geoArr.push(new THREE.TubeGeometry(curve, 32, 0.024, 8, false));
        });
        return { positions: posArr, curves: curveArr, tubeGeos: geoArr };
    }, [nodes]);

    useFrame((state) => {
        if (paused) return;
        const t = state.clock.getElapsedTime();
        const speed = THREE.MathUtils.clamp(1.25 / (leadTimeTenths / 20), 0.16, 0.72);
        for (let i = 0; i < nodes.length; i++) {
            const mesh = pulseRefs.current[i];
            if (!mesh) continue;
            const u = (t * speed + i * 0.14) % 1;
            curves[i].getPointAt(u, tmpVec);
            mesh.position.copy(tmpVec);
        }
    });

    const plinthColor = isDark ? "#0E131D" : "#E5ECF6";
    const plinthRim = isDark ? "#232D3F" : "#C4D1E3";
    const sageColor = isDark ? "#38BDF8" : "#0071E3";
    const copperColor = isDark ? "#F8FAFC" : "#0F172A";
    const brassColor = isDark ? "#7DD3FC" : "#0EA5E9";

    const hubHeight = THREE.MathUtils.clamp(0.75 + reorderPointUnits / 360, 0.75, 1.9);

    return (
        <group position={[0, -0.35, 0]}>
            {/* Architectural Slate Plinth */}
            <mesh position={[0, -0.22, 0]} receiveShadow>
                <boxGeometry args={[8.4, 0.36, 8.4]} />
                <meshStandardMaterial color={plinthColor} roughness={0.62} metalness={0.28} />
            </mesh>
            <mesh position={[0, -0.44, 0]}>
                <boxGeometry args={[8.65, 0.1, 8.65]} />
                <meshStandardMaterial color={plinthRim} roughness={0.35} metalness={0.78} />
            </mesh>

            {/* Concentric Calibration Rings on Plinth */}
            {[1.6, 3.05].map((radius) => (
                <mesh key={radius} position={[0, -0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[radius - 0.025, radius + 0.025, 96]} />
                    <meshStandardMaterial
                        color={sageColor}
                        transparent
                        opacity={isDark ? 0.38 : 0.32}
                        roughness={0.4}
                    />
                </mesh>
            ))}

            {/* Central DC Hub Tower (height scales with ROP) */}
            <group position={[0, 0, 0]}>
                <mesh position={[0, hubHeight / 2, 0]} castShadow receiveShadow>
                    <boxGeometry args={[1.18, hubHeight, 1.18]} />
                    <meshStandardMaterial
                        color={isDark ? "#202824" : "#25302A"}
                        metalness={0.78}
                        roughness={0.28}
                    />
                </mesh>
                <mesh position={[0, hubHeight + 0.04, 0]}>
                    <boxGeometry args={[1.26, 0.08, 1.26]} />
                    <meshStandardMaterial
                        color={sageColor}
                        emissive={sageColor}
                        emissiveIntensity={isDark ? 0.95 : 0.35}
                        metalness={0.5}
                        roughness={0.2}
                    />
                </mesh>
                {/* Safety stock collar */}
                <mesh position={[0, 0.1 + safetyPolicy * 0.12, 0]}>
                    <boxGeometry args={[1.38, 0.08, 1.38]} />
                    <meshStandardMaterial color={brassColor} metalness={0.9} roughness={0.22} />
                </mesh>
            </group>

            {/* 8 Clickable Vendor Node Towers & Animated Freight Arcs */}
            {nodes.map((node, idx) => {
                const pos = positions[idx];
                const isSelected = selectedNode === idx;
                const isHovered = hovered === idx;
                const nodeHeight =
                    0.35 + (node.orders / 60) * 0.95 * (demandShock / 100);

                return (
                    <group key={node.id}>
                        {/* Curved Route Tube */}
                        <mesh geometry={tubeGeos[idx]}>
                            <meshStandardMaterial
                                color={isSelected ? copperColor : sageColor}
                                emissive={isSelected ? copperColor : sageColor}
                                emissiveIntensity={isSelected ? 0.95 : isDark ? 0.3 : 0.1}
                                transparent
                                opacity={isSelected ? 1 : 0.55}
                                roughness={0.25}
                                metalness={0.65}
                            />
                        </mesh>

                        {/* Moving Cargo Pulse */}
                        <mesh
                            ref={(el) => {
                                pulseRefs.current[idx] = el;
                            }}
                        >
                            <sphereGeometry args={[isSelected ? 0.1 : 0.07, 14, 14]} />
                            <meshStandardMaterial
                                color="#FFF3D6"
                                emissive={isSelected ? copperColor : sageColor}
                                emissiveIntensity={2.2}
                            />
                        </mesh>

                        {/* Vendor Tower */}
                        <group
                            position={[pos.x, isHovered ? 0.1 : 0, pos.z]}
                            onClick={(e) => {
                                e.stopPropagation();
                                onSelectNode(idx);
                            }}
                            onPointerOver={(e) => {
                                e.stopPropagation();
                                setHovered(idx);
                                document.body.style.cursor = "pointer";
                            }}
                            onPointerOut={() => {
                                setHovered(null);
                                document.body.style.cursor = "auto";
                            }}
                        >
                            <mesh position={[0, nodeHeight / 2, 0]} castShadow receiveShadow>
                                <cylinderGeometry args={[0.32, 0.38, nodeHeight, 6]} />
                                <meshStandardMaterial
                                    color={isSelected ? copperColor : isDark ? "#A9B2AC" : "#6D7670"}
                                    metalness={0.82}
                                    roughness={0.25}
                                />
                            </mesh>
                            {/* Selection Beacon Ring */}
                            {(isSelected || isHovered) && (
                                <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                                    <ringGeometry args={[0.48, 0.58, 32]} />
                                    <meshStandardMaterial
                                        color={copperColor}
                                        emissive={copperColor}
                                        emissiveIntensity={1.2}
                                    />
                                </mesh>
                            )}
                            {/* Cap */}
                            <mesh position={[0, nodeHeight + 0.04, 0]}>
                                <cylinderGeometry args={[0.26, 0.26, 0.06, 6]} />
                                <meshStandardMaterial
                                    color={isSelected ? "#FDE7D7" : sageColor}
                                    emissive={isSelected ? copperColor : sageColor}
                                    emissiveIntensity={isSelected ? 0.9 : 0.4}
                                    metalness={0.4}
                                    roughness={0.25}
                                />
                            </mesh>
                        </group>
                    </group>
                );
            })}

            {/* Rear 12-Period 3D Demand vs. Supply Bar Skyline */}
            <group position={[-2.9, 0, -3.75]}>
                {BASELINE_DEMAND.map((val, i) => {
                    const actualH = THREE.MathUtils.clamp((val * (demandShock / 100)) / 36, 0.25, 1.8);
                    const planH = THREE.MathUtils.clamp(actualH * 0.92 + safetyPolicy * 0.14, 0.25, 1.9);
                    return (
                        <group key={i} position={[i * 0.52, 0, 0]}>
                            <mesh position={[-0.1, actualH / 2, 0]} castShadow>
                                <boxGeometry args={[0.15, actualH, 0.15]} />
                                <meshStandardMaterial color={copperColor} metalness={0.55} roughness={0.32} />
                            </mesh>
                            <mesh position={[0.1, planH / 2, 0]} castShadow>
                                <boxGeometry args={[0.15, planH, 0.15]} />
                                <meshStandardMaterial color={sageColor} metalness={0.55} roughness={0.32} />
                            </mesh>
                        </group>
                    );
                })}
            </group>
        </group>
    );
}

export function SupplyChain3D(props: SupplyChain3DProps) {
    return (
        <SceneViewport
            fallbackSrc="/redesign/scm-network-studio.jpg"
            fallbackAlt="3D Supply Chain Logistics Hub Diorama with 8 vendor nodes"
        >
            <div className="w-full h-full">
                <Canvas
                    shadows
                    dpr={[1, 1.5]}
                    camera={{ position: [7.6, 6.2, 8.6], fov: 35 }}
                    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
                >
                    <ambientLight intensity={props.isDark ? 0.58 : 0.85} />
                    <hemisphereLight args={["#F5F7F5", "#242A27", 0.85]} />
                    <directionalLight
                        position={[7, 11, 6]}
                        intensity={props.isDark ? 2.4 : 2.1}
                        castShadow
                        shadow-mapSize={[512, 512]}
                    />
                    <directionalLight position={[-6, 4, -6]} intensity={1.4} color="#38BDF8" />

                    <Environment resolution={256} frames={1}>
                        <Lightformer
                            form="rect"
                            intensity={2.5}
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
                            intensity={2.0}
                            color="#7DD3FC"
                            position={[-8, 3, 0]}
                            rotation={[0, Math.PI / 2, 0]}
                            scale={[12, 6, 1]}
                        />
                        <Lightformer
                            form="rect"
                            intensity={1.8}
                            color="#E2E8F0"
                            position={[8, 2, 0]}
                            rotation={[0, -Math.PI / 2, 0]}
                            scale={[12, 6, 1]}
                        />
                    </Environment>

                    <LogisticsTable {...props} />

                    <ContactShadows
                        frames={1}
                        resolution={256}
                        position={[0, -0.86, 0]}
                        opacity={props.isDark ? 0.5 : 0.24}
                        scale={14}
                        blur={2.2}
                        far={4}
                    />

                    <OrbitControls
                        enablePan={false}
                        enableZoom={true}
                        minDistance={6.5}
                        maxDistance={15}
                        minPolarAngle={0.35}
                        maxPolarAngle={Math.PI / 2.2}
                        autoRotate={!props.paused}
                        autoRotateSpeed={0.35}
                    />
                </Canvas>
            </div>
        </SceneViewport>
    );
}
