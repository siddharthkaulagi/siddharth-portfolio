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
                color: i % 2 === 0 ? "#8AB4F8" : "#F4F4F5",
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

    const obsidian = isDark ? "#27272A" : "#18181B";
    const titanium = isDark ? "#E4E4E7" : "#D4D4D8";
    const cobalt = isDark ? "#8AB4F8" : "#1A73E8";
    const monoAccent = isDark ? "#FAFAFA" : "#09090B";
    const silver = isDark ? "#A1A1AA" : "#71717A";

    return (
        <Float speed={paused ? 0 : 1.0} rotationIntensity={paused ? 0 : 0.06} floatIntensity={paused ? 0 : 0.2}>
            <group ref={assemblyRef} position={[0, 0.1, 0]}>
                <mesh castShadow receiveShadow>
                    <dodecahedronGeometry args={[0.92, 0]} />
                    <meshStandardMaterial color={obsidian} metalness={0.72} roughness={0.28} />
                </mesh>

                <mesh ref={coreRef}>
                    <octahedronGeometry args={[0.56, 0]} />
                    <meshStandardMaterial
                        color={cobalt}
                        emissive={cobalt}
                        emissiveIntensity={isDark ? 1.4 : 0.75}
                        metalness={0.3}
                        roughness={0.2}
                    />
                </mesh>

                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[1.08, 0.045, 20, 64]} />
                    <meshStandardMaterial color={silver} metalness={0.86} roughness={0.22} />
                </mesh>

                <mesh ref={outerRingRef} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[1.72, 0.024, 16, 96]} />
                    <meshStandardMaterial color={titanium} metalness={0.84} roughness={0.22} />
                </mesh>

                <mesh ref={innerRingRef}>
                    <torusGeometry args={[1.42, 0.02, 16, 80]} />
                    <meshStandardMaterial color={monoAccent} metalness={0.78} roughness={0.26} />
                </mesh>

                <mesh geometry={fiberRingGeo}>
                    <meshPhysicalMaterial
                        color={silver}
                        emissive={cobalt}
                        emissiveIntensity={isDark ? 0.22 : 0.08}
                        metalness={0.35}
                        roughness={0.2}
                        transparent
                        opacity={0.75}
                    />
                </mesh>

                {nodes.map((node, i) => (
                    <group key={i}>
                        <mesh geometry={tubeGeos[i]}>
                            <meshStandardMaterial
                                color={i % 2 === 0 ? cobalt : titanium}
                                metalness={0.7}
                                roughness={0.24}
                                emissive={i % 2 === 0 ? cobalt : silver}
                                emissiveIntensity={i % 2 === 0 ? (isDark ? 0.35 : 0.12) : 0.06}
                            />
                        </mesh>

                        <RadialSpoke
                            from={[0, 0, 0]}
                            to={[node.pos.x, node.pos.y, node.pos.z]}
                            color={silver}
                            isDark={isDark}
                        />

                        <mesh
                            ref={(el) => {
                                pulseRefs.current[i] = el;
                            }}
                        >
                            <sphereGeometry args={[0.072, 14, 14]} />
                            <meshStandardMaterial
                                color="#FFFFFF"
                                emissive={i % 2 === 0 ? cobalt : "#FFFFFF"}
                                emissiveIntensity={1.9}
                                roughness={0.1}
                            />
                        </mesh>

                        <group position={node.pos}>
                            <mesh castShadow receiveShadow>
                                <cylinderGeometry args={[0.26, 0.3, 0.34, 24]} />
                                <meshStandardMaterial color={titanium} metalness={0.76} roughness={0.24} />
                            </mesh>
                            <mesh position={[0, 0.19, 0]}>
                                <cylinderGeometry args={[0.17, 0.17, 0.08, 24]} />
                                <meshStandardMaterial color={obsidian} metalness={0.72} roughness={0.3} />
                            </mesh>
                            <mesh rotation={[Math.PI / 2, 0, 0]}>
                                <torusGeometry args={[0.29, 0.02, 12, 32]} />
                                <meshStandardMaterial
                                    color={i % 2 === 0 ? cobalt : monoAccent}
                                    emissive={i % 2 === 0 ? cobalt : "#A1A1AA"}
                                    emissiveIntensity={i % 2 === 0 ? (isDark ? 0.75 : 0.35) : 0.1}
                                    metalness={0.55}
                                    roughness={0.2}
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
                emissiveIntensity={isDark ? 0.18 : 0.06}
                transparent
                opacity={0.5}
                roughness={0.25}
            />
        </mesh>
    );
}

export function HeroNetworkScene({ isDark, paused }: HeroSceneProps) {
    return (
        <SceneViewport
            fallbackSrc="/redesign/hero-supply-twin.jpg"
            fallbackAlt="3D Supply Chain Digital Twin sculpture"
        >
            <div className="w-full h-full">
                <Canvas
                    shadows
                    dpr={[1, 1.5]}
                    camera={{ position: [0, 4.1, 9.6], fov: 33 }}
                    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
                >
                    <ambientLight intensity={isDark ? 0.6 : 0.9} />
                    <hemisphereLight args={["#FFFFFF", isDark ? "#27272A" : "#E4E4E7", 0.95]} />
                    <directionalLight
                        position={[7, 10, 6]}
                        intensity={isDark ? 2.6 : 2.3}
                        color="#FFFFFF"
                        castShadow
                        shadow-mapSize={[512, 512]}
                    />
                    <directionalLight position={[-7, 4, -5]} intensity={1.35} color={isDark ? "#8AB4F8" : "#D2E3FC"} />
                    <pointLight position={[0, -2, 4]} intensity={0.9} color="#FFFFFF" />

                    <Environment resolution={256} frames={1}>
                        <Lightformer form="ring" intensity={2.8} color="#FFFFFF" position={[0, 8, 0]} rotation={[Math.PI / 2, 0, 0]} scale={20} />
                        <Lightformer form="rect" intensity={2.5} color="#FFFFFF" position={[0, 2, 10]} rotation={[0, Math.PI, 0]} scale={[22, 12, 1]} />
                        <Lightformer form="rect" intensity={2.2} color="#E4E4E7" position={[-10, 3, 0]} rotation={[0, Math.PI / 2, 0]} scale={[16, 10, 1]} />
                        <Lightformer form="rect" intensity={2.0} color="#D2E3FC" position={[10, 2, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[16, 10, 1]} />
                        <Lightformer form="rect" intensity={1.6} color="#F4F4F5" position={[0, -6, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[24, 24, 1]} />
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
