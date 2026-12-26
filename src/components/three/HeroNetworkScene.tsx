"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { SceneViewport } from "./SceneErrorBoundary";

interface HeroSceneProps {
    isDark: boolean;
    paused: boolean;
}

const NODE_COUNT = 8;

function SupplyTwinSculpture({ isDark, paused }: HeroSceneProps) {
    const assemblyRef = useRef<THREE.Group>(null);
    const outerRingRef = useRef<THREE.Mesh>(null);
    const innerRingRef = useRef<THREE.Mesh>(null);
    const coreRef = useRef<THREE.Mesh>(null);
    const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);

    const { nodes, curves, tubeGeos } = useMemo(() => {
        const nodeList: { pos: THREE.Vector3; phase: number; color: string }[] = [];
        const curveList: THREE.CatmullRomCurve3[] = [];
        const geoList: THREE.TubeGeometry[] = [];

        for (let i = 0; i < NODE_COUNT; i++) {
            const angle = (i / NODE_COUNT) * Math.PI * 2;
            const radius = 3.05;
            const elev = Math.sin(angle * 2) * 0.42;
            const pos = new THREE.Vector3(
                Math.cos(angle) * radius,
                elev,
                Math.sin(angle) * radius
            );
            nodeList.push({
                pos,
                phase: i / NODE_COUNT,
                color: i % 2 === 0 ? "#6BD4A2" : "#E27A54",
            });

            const mid = pos.clone().multiplyScalar(0.5);
            mid.y += i % 2 === 0 ? 1.15 : 0.72;
            const curve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(0, 0.12, 0),
                mid,
                pos,
            ]);
            curveList.push(curve);
            geoList.push(new THREE.TubeGeometry(curve, 36, 0.022, 10, false));
        }
        return { nodes: nodeList, curves: curveList, tubeGeos: geoList };
    }, []);

    const fiberRingGeo = useMemo(() => {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 64; i++) {
            const angle = (i / 64) * Math.PI * 2;
            pts.push(
                new THREE.Vector3(
                    Math.cos(angle) * 3.05,
                    Math.sin(angle * 2) * 0.42,
                    Math.sin(angle) * 3.05
                )
            );
        }
        const curve = new THREE.CatmullRomCurve3(pts, true);
        return new THREE.TubeGeometry(curve, 128, 0.018, 10, true);
    }, []);

    const tmpVec = useMemo(() => new THREE.Vector3(), []);

    useFrame((state, rawDelta) => {
        const delta = Math.min(rawDelta, 0.05);
        const t = state.clock.getElapsedTime();

        if (assemblyRef.current) {
            const targetRotX = 0.28 + state.pointer.y * 0.18;
            const targetRotZ = -state.pointer.x * 0.1;
            assemblyRef.current.rotation.x = THREE.MathUtils.lerp(
                assemblyRef.current.rotation.x,
                targetRotX,
                0.06
            );
            assemblyRef.current.rotation.z = THREE.MathUtils.lerp(
                assemblyRef.current.rotation.z,
                targetRotZ,
                0.06
            );
            if (!paused) {
                assemblyRef.current.rotation.y += delta * 0.16;
            }
        }

        if (!paused) {
            if (outerRingRef.current) {
                outerRingRef.current.rotation.z += delta * 0.22;
                outerRingRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.4) * 0.15;
            }
            if (innerRingRef.current) {
                innerRingRef.current.rotation.y -= delta * 0.32;
                innerRingRef.current.rotation.x = Math.cos(t * 0.35) * 0.4 + 0.6;
            }
            if (coreRef.current) {
                coreRef.current.rotation.y -= delta * 0.28;
                coreRef.current.rotation.x += delta * 0.14;
            }

            for (let i = 0; i < NODE_COUNT; i++) {
                const mesh = pulseRefs.current[i];
                if (!mesh) continue;
                const u = 1 - ((t * 0.34 + nodes[i].phase) % 1);
                curves[i].getPointAt(u, tmpVec);
                mesh.position.copy(tmpVec);
                const pulseScale = 0.8 + Math.sin(t * 5 + i) * 0.25;
                mesh.scale.setScalar(pulseScale);
            }
        }
    });

    const titaniumColor = isDark ? "#3B433E" : "#434B46";
    const aluminumColor = isDark ? "#D7DDD9" : "#BCC4BF";
    const sageColor = isDark ? "#6BD4A2" : "#1F5B42";
    const copperColor = isDark ? "#E27A54" : "#B84C27";
    const brassColor = isDark ? "#E5C178" : "#A67C33";

    return (
        <Float speed={paused ? 0 : 1.0} rotationIntensity={paused ? 0 : 0.06} floatIntensity={paused ? 0 : 0.2}>
            <group ref={assemblyRef} position={[0, 0.1, 0]}>
                {/* Central CNC Obsidian Titanium Geodesic Hub */}
                <mesh castShadow receiveShadow>
                    <dodecahedronGeometry args={[0.92, 0]} />
                    <meshStandardMaterial
                        color={titaniumColor}
                        metalness={0.72}
                        roughness={0.3}
                    />
                </mesh>

                {/* Inner Precision Core */}
                <mesh ref={coreRef}>
                    <octahedronGeometry args={[0.56, 0]} />
                    <meshStandardMaterial
                        color={sageColor}
                        emissive={sageColor}
                        emissiveIntensity={isDark ? 1.5 : 0.85}
                        metalness={0.32}
                        roughness={0.22}
                    />
                </mesh>

                {/* Equatorial Machined Collar */}
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[1.08, 0.045, 20, 64]} />
                    <meshStandardMaterial color={brassColor} metalness={0.82} roughness={0.26} />
                </mesh>

                {/* Counter-rotating Gyroscope Rings */}
                <mesh ref={outerRingRef} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[1.72, 0.024, 16, 96]} />
                    <meshStandardMaterial color={aluminumColor} metalness={0.78} roughness={0.28} />
                </mesh>

                <mesh ref={innerRingRef}>
                    <torusGeometry args={[1.42, 0.02, 16, 80]} />
                    <meshStandardMaterial color={copperColor} metalness={0.76} roughness={0.28} />
                </mesh>

                {/* Outer Orbital Fiber Ring */}
                <mesh geometry={fiberRingGeo}>
                    <meshPhysicalMaterial
                        color={sageColor}
                        emissive={sageColor}
                        emissiveIntensity={isDark ? 0.55 : 0.25}
                        metalness={0.2}
                        roughness={0.2}
                        transparent
                        opacity={0.75}
                    />
                </mesh>

                {/* 8 Orbiting Vendor Nodes & Curved Fiber Routing Arcs */}
                {nodes.map((node, i) => (
                    <group key={i}>
                        <mesh geometry={tubeGeos[i]}>
                            <meshStandardMaterial
                                color={i % 2 === 0 ? copperColor : sageColor}
                                metalness={0.72}
                                roughness={0.26}
                                emissive={i % 2 === 0 ? copperColor : sageColor}
                                emissiveIntensity={isDark ? 0.35 : 0.14}
                            />
                        </mesh>

                        <RadialSpoke
                            from={[0, 0, 0]}
                            to={[node.pos.x, node.pos.y, node.pos.z]}
                            color={sageColor}
                            isDark={isDark}
                        />

                        <mesh
                            ref={(el) => {
                                pulseRefs.current[i] = el;
                            }}
                        >
                            <sphereGeometry args={[0.072, 14, 14]} />
                            <meshStandardMaterial
                                color={i % 2 === 0 ? "#F7E1AD" : "#B8F5D8"}
                                emissive={i % 2 === 0 ? copperColor : sageColor}
                                emissiveIntensity={2.0}
                                roughness={0.12}
                            />
                        </mesh>

                        <group position={node.pos}>
                            <mesh castShadow receiveShadow>
                                <cylinderGeometry args={[0.26, 0.3, 0.34, 24]} />
                                <meshStandardMaterial
                                    color={aluminumColor}
                                    metalness={0.72}
                                    roughness={0.28}
                                />
                            </mesh>
                            <mesh position={[0, 0.19, 0]}>
                                <cylinderGeometry args={[0.17, 0.17, 0.08, 24]} />
                                <meshStandardMaterial
                                    color={titaniumColor}
                                    metalness={0.68}
                                    roughness={0.34}
                                />
                            </mesh>
                            <mesh rotation={[Math.PI / 2, 0, 0]}>
                                <torusGeometry args={[0.29, 0.02, 12, 32]} />
                                <meshStandardMaterial
                                    color={i % 2 === 0 ? sageColor : copperColor}
                                    emissive={i % 2 === 0 ? sageColor : copperColor}
                                    emissiveIntensity={isDark ? 0.85 : 0.4}
                                    metalness={0.55}
                                    roughness={0.24}
                                />
                            </mesh>
                        </group>
                    </group>
                ))}
            </group>
        </Float>
    );
}

function RadialSpoke({
    from,
    to,
    color,
    isDark,
}: {
    from: [number, number, number];
    to: [number, number, number];
    color: string;
    isDark: boolean;
}) {
    const { position, quaternion, length } = useMemo(() => {
        const start = new THREE.Vector3(...from);
        const end = new THREE.Vector3(...to);
        const dir = end.clone().sub(start);
        const len = dir.length();
        const mid = start.clone().addScaledVector(dir, 0.5);
        const q = new THREE.Quaternion().setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            dir.clone().normalize()
        );
        return { position: mid, quaternion: q, length: len };
    }, [from, to]);

    return (
        <mesh position={position} quaternion={quaternion}>
            <cylinderGeometry args={[0.012, 0.012, length, 8]} />
            <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={isDark ? 0.45 : 0.15}
                transparent
                opacity={0.55}
                roughness={0.25}
            />
        </mesh>
    );
}

export function HeroNetworkScene({ isDark, paused }: HeroSceneProps) {
    return (
        <SceneViewport
            fallbackSrc="/redesign/hero-supply-twin.jpg"
            fallbackAlt="3D Supply Chain Digital Twin sculpture with titanium central hub and 8 orbiting nodes"
        >
            <div className="w-full h-full">
                <Canvas
                    shadows
                    dpr={[1, 1.5]}
                    camera={{ position: [0, 4.1, 9.6], fov: 33 }}
                    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
                >
                    <ambientLight intensity={isDark ? 0.55 : 0.85} />
                    <hemisphereLight
                        args={[isDark ? "#E6ECE8" : "#FFFFFF", isDark ? "#232925" : "#C9C3B5", isDark ? 0.85 : 1.1]}
                    />
                    <directionalLight
                        position={[7, 10, 6]}
                        intensity={isDark ? 2.6 : 2.3}
                        color="#FFF5E4"
                        castShadow
                        shadow-mapSize={[512, 512]}
                    />
                    <directionalLight
                        position={[-7, 4, -5]}
                        intensity={isDark ? 1.5 : 1.1}
                        color={isDark ? "#6BD4A2" : "#7CB89B"}
                    />
                    <pointLight
                        position={[0, -2, 4]}
                        intensity={isDark ? 1.2 : 0.6}
                        color="#E27A54"
                    />

                    {/* Full 360-degree studio softbox dome for authentic metallic PBR reflections */}
                    <Environment resolution={256} frames={1}>
                        <Lightformer
                            form="ring"
                            intensity={2.6}
                            color="#FFF8EC"
                            position={[0, 8, 0]}
                            rotation={[Math.PI / 2, 0, 0]}
                            scale={20}
                        />
                        <Lightformer
                            form="rect"
                            intensity={2.4}
                            color="#FFFFFF"
                            position={[0, 2, 10]}
                            rotation={[0, Math.PI, 0]}
                            scale={[22, 12, 1]}
                        />
                        <Lightformer
                            form="rect"
                            intensity={2.2}
                            color="#A5E5C6"
                            position={[-10, 3, 0]}
                            rotation={[0, Math.PI / 2, 0]}
                            scale={[16, 10, 1]}
                        />
                        <Lightformer
                            form="rect"
                            intensity={2.0}
                            color="#F4B293"
                            position={[10, 2, -2]}
                            rotation={[0, -Math.PI / 2, 0]}
                            scale={[16, 10, 1]}
                        />
                        <Lightformer
                            form="rect"
                            intensity={1.5}
                            color="#E4E0D5"
                            position={[0, -6, 0]}
                            rotation={[-Math.PI / 2, 0, 0]}
                            scale={[24, 24, 1]}
                        />
                    </Environment>

                    <SupplyTwinSculpture isDark={isDark} paused={paused} />

                    <ContactShadows
                        frames={1}
                        resolution={256}
                        position={[0, -1.6, 0]}
                        opacity={isDark ? 0.5 : 0.24}
                        scale={11}
                        blur={2.4}
                        far={4.5}
                    />
                </Canvas>
            </div>
        </SceneViewport>
    );
}
