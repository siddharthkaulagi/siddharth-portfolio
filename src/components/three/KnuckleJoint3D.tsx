"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { SceneViewport } from "./SceneErrorBoundary";

interface KnuckleJoint3DProps {
    explode: number; // 0..1
    angleDeg: number; // -35..35
    wireframe: boolean;
    autoCycle?: boolean;
    isDark: boolean;
}

function createBrushedMetalBump(): THREE.CanvasTexture | null {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
        const shade = 112 + Math.floor(Math.sin(y * 1.9) * 14 + ((y * 37) % 19));
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(0, y, 256, 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
}

function createForkEarGeometry(): THREE.ExtrudeGeometry {
    const shape = new THREE.Shape();
    shape.moveTo(-1.15, -0.58);
    shape.lineTo(0, -0.58);
    shape.absarc(0, 0, 0.58, -Math.PI / 2, Math.PI / 2, false);
    shape.lineTo(-1.15, 0.58);
    shape.lineTo(-1.15, -0.58);

    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.25, 0, Math.PI * 2, true);
    shape.holes.push(hole);

    return new THREE.ExtrudeGeometry(shape, {
        depth: 0.26,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.028,
        bevelThickness: 0.028,
    });
}

function createEyeGeometry(): THREE.ExtrudeGeometry {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.54);
    shape.lineTo(1.2, -0.54);
    shape.lineTo(1.2, 0.54);
    shape.lineTo(0, 0.54);
    shape.absarc(0, 0, 0.54, Math.PI / 2, -Math.PI / 2, false);

    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.25, 0, Math.PI * 2, true);
    shape.holes.push(hole);

    return new THREE.ExtrudeGeometry(shape, {
        depth: 0.62,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.032,
        bevelThickness: 0.032,
    });
}

function KnuckleAssembly({ explode, angleDeg, wireframe, autoCycle, isDark }: KnuckleJoint3DProps) {
    const rootRef = useRef<THREE.Group>(null);
    const eyePivotRef = useRef<THREE.Group>(null);
    const pinGroupRef = useRef<THREE.Group>(null);
    const collarGroupRef = useRef<THREE.Group>(null);
    const lockPinRef = useRef<THREE.Mesh>(null);
    const forkGroupRef = useRef<THREE.Group>(null);

    const forkEarGeo = useMemo(() => createForkEarGeometry(), []);
    const eyeGeo = useMemo(() => createEyeGeometry(), []);
    const metalBump = useMemo(() => createBrushedMetalBump(), []);

    useFrame((state, rawDelta) => {
        const delta = Math.min(rawDelta, 0.05);
        const lerpF = Math.min(1, delta * 7.5);

        // Smooth cinematic turntable spin while auto-cycle is running
        if (rootRef.current) {
            const targetY = autoCycle ? -0.35 + state.clock.getElapsedTime() * 0.42 : -0.35;
            rootRef.current.rotation.y = autoCycle
                ? targetY
                : THREE.MathUtils.lerp(rootRef.current.rotation.y, -0.35, lerpF * 0.5);
        }

        if (forkGroupRef.current) {
            forkGroupRef.current.position.x = THREE.MathUtils.lerp(
                forkGroupRef.current.position.x,
                -explode * 1.15,
                lerpF
            );
        }
        if (eyePivotRef.current) {
            eyePivotRef.current.position.x = THREE.MathUtils.lerp(
                eyePivotRef.current.position.x,
                explode * 1.25,
                lerpF
            );
            eyePivotRef.current.rotation.y = THREE.MathUtils.lerp(
                eyePivotRef.current.rotation.y,
                THREE.MathUtils.degToRad(angleDeg),
                lerpF
            );
        }
        if (pinGroupRef.current) {
            pinGroupRef.current.position.y = THREE.MathUtils.lerp(
                pinGroupRef.current.position.y,
                explode * 1.55,
                lerpF
            );
        }
        if (collarGroupRef.current) {
            collarGroupRef.current.position.y = THREE.MathUtils.lerp(
                collarGroupRef.current.position.y,
                -0.66 - explode * 1.02,
                lerpF
            );
        }
        if (lockPinRef.current) {
            lockPinRef.current.position.z = THREE.MathUtils.lerp(
                lockPinRef.current.position.z,
                0.38 + explode * 1.08,
                lerpF
            );
            lockPinRef.current.position.y = THREE.MathUtils.lerp(
                lockPinRef.current.position.y,
                -0.78 - explode * 1.02,
                lerpF
            );
        }
    });

    const titaniumColor = isDark ? "#D4D4D8" : "#A1A1AA";
    const cobaltColor = "#1A73E8";
    const steelColor = isDark ? "#FAFAFA" : "#E4E4E7";
    const collarColor = isDark ? "#27272A" : "#18181B";

    return (
        <group ref={rootRef} rotation={[0.18, -0.35, 0]} position={[0, 0.05, 0]}>
            {/* FORK END (Brushed Titanium Clevis Yoke) */}
            <group ref={forkGroupRef}>
                <mesh
                    geometry={forkEarGeo}
                    rotation={[Math.PI / 2, 0, 0]}
                    position={[0, 0.62, 0]}
                    castShadow
                    receiveShadow
                >
                    <meshStandardMaterial
                        color={titaniumColor}
                        metalness={0.9}
                        roughness={0.25}
                        bumpMap={metalBump ?? undefined}
                        bumpScale={0.012}
                        wireframe={wireframe}
                    />
                </mesh>
                <mesh
                    geometry={forkEarGeo}
                    rotation={[Math.PI / 2, 0, 0]}
                    position={[0, -0.36, 0]}
                    castShadow
                    receiveShadow
                >
                    <meshStandardMaterial
                        color={titaniumColor}
                        metalness={0.9}
                        roughness={0.25}
                        bumpMap={metalBump ?? undefined}
                        bumpScale={0.012}
                        wireframe={wireframe}
                    />
                </mesh>
                <mesh position={[-1.08, 0, 0]} castShadow receiveShadow>
                    <boxGeometry args={[0.42, 1.24, 1.18]} />
                    <meshStandardMaterial
                        color={titaniumColor}
                        metalness={0.9}
                        roughness={0.26}
                        bumpMap={metalBump ?? undefined}
                        bumpScale={0.012}
                        wireframe={wireframe}
                    />
                </mesh>
                <mesh position={[-1.68, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.44, 0.48, 0.85, 8]} />
                    <meshStandardMaterial
                        color={titaniumColor}
                        metalness={0.9}
                        roughness={0.22}
                        wireframe={wireframe}
                    />
                </mesh>
                <mesh position={[-2.35, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.34, 0.34, 0.65, 32]} />
                    <meshStandardMaterial
                        color={titaniumColor}
                        metalness={0.92}
                        roughness={0.18}
                        wireframe={wireframe}
                    />
                </mesh>
            </group>

            {/* EYE END (Anodized Cobalt Tongue + Threaded Rod) */}
            <group ref={eyePivotRef}>
                <mesh
                    geometry={eyeGeo}
                    rotation={[Math.PI / 2, 0, 0]}
                    position={[0, 0.31, 0]}
                    castShadow
                    receiveShadow
                >
                    <meshStandardMaterial
                        color={cobaltColor}
                        metalness={0.82}
                        roughness={0.26}
                        bumpMap={metalBump ?? undefined}
                        bumpScale={0.01}
                        wireframe={wireframe}
                    />
                </mesh>
                <mesh position={[1.48, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.46, 0.5, 0.62, 8]} />
                    <meshStandardMaterial
                        color={cobaltColor}
                        metalness={0.84}
                        roughness={0.24}
                        wireframe={wireframe}
                    />
                </mesh>
                <mesh position={[2.16, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.33, 0.33, 0.85, 32]} />
                    <meshStandardMaterial
                        color={cobaltColor}
                        metalness={0.85}
                        roughness={0.22}
                        wireframe={wireframe}
                    />
                </mesh>
                {Array.from({ length: 8 }, (_, i) => (
                    <mesh
                        key={i}
                        position={[1.9 + i * 0.085, 0, 0]}
                        rotation={[0, Math.PI / 2, 0]}
                    >
                        <torusGeometry args={[0.335, 0.019, 10, 32]} />
                        <meshStandardMaterial
                            color="#60A5FA"
                            metalness={0.88}
                            roughness={0.2}
                            wireframe={wireframe}
                        />
                    </mesh>
                ))}
            </group>

            {/* CENTRAL KNUCKLE PIN (Mirror Chrome Steel) */}
            <group ref={pinGroupRef}>
                <mesh position={[0, -0.02, 0]} castShadow>
                    <cylinderGeometry args={[0.242, 0.242, 1.56, 40]} />
                    <meshStandardMaterial
                        color={steelColor}
                        metalness={0.97}
                        roughness={0.11}
                        wireframe={wireframe}
                    />
                </mesh>
                <mesh position={[0, 0.78, 0]} castShadow>
                    <cylinderGeometry args={[0.42, 0.42, 0.2, 40]} />
                    <meshStandardMaterial
                        color={steelColor}
                        metalness={0.97}
                        roughness={0.1}
                        wireframe={wireframe}
                    />
                </mesh>
                {/* Chamfer cap ring */}
                <mesh position={[0, 0.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.38, 0.022, 10, 32]} />
                    <meshStandardMaterial
                        color="#E4E4E7"
                        metalness={0.98}
                        roughness={0.08}
                        wireframe={wireframe}
                    />
                </mesh>
            </group>

            {/* RETAINING COLLAR (Obsidian Alloy) */}
            <group ref={collarGroupRef} position={[0, -0.66, 0]}>
                <mesh castShadow>
                    <cylinderGeometry args={[0.39, 0.39, 0.26, 36]} />
                    <meshStandardMaterial
                        color={collarColor}
                        metalness={0.9}
                        roughness={0.22}
                        wireframe={wireframe}
                    />
                </mesh>
            </group>

            {/* TAPERED LOCK PIN */}
            <mesh
                ref={lockPinRef}
                position={[0, -0.78, 0.38]}
                rotation={[Math.PI / 2, 0, 0]}
                castShadow
            >
                <cylinderGeometry args={[0.048, 0.038, 0.92, 18]} />
                <meshStandardMaterial
                    color={steelColor}
                    metalness={0.96}
                    roughness={0.16}
                    wireframe={wireframe}
                />
            </mesh>

            {/* CAD Assembly Centerline Axes (shown during explode) */}
            {explode > 0.04 && (
                <>
                    <mesh position={[0, 0.05, 0]}>
                        <cylinderGeometry args={[0.008, 0.008, 5.2, 8]} />
                        <meshBasicMaterial color="#8AB4F8" transparent opacity={0.55} />
                    </mesh>
                    <mesh position={[0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.008, 0.008, 4.8, 8]} />
                        <meshBasicMaterial color="#E4E4E7" transparent opacity={0.38} />
                    </mesh>
                    <mesh position={[0, -0.78 - explode * 1.02, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.007, 0.007, 2.2, 8]} />
                        <meshBasicMaterial color="#8AB4F8" transparent opacity={0.4} />
                    </mesh>
                </>
            )}
        </group>
    );
}

export function KnuckleJoint3D(props: KnuckleJoint3DProps) {
    return (
        <SceneViewport
            fallbackSrc="/redesign/knuckle-joint-studio.jpg"
            fallbackAlt="CNC-machined mechanical knuckle joint assembly"
        >
            <div className="w-full h-full">
                <Canvas
                    shadows="percentage"
                    dpr={[1, 1.5]}
                    camera={{ position: [0.5, 2.55, 7.1], fov: 35 }}
                    gl={{
                        antialias: true,
                        alpha: true,
                        toneMapping: THREE.ACESFilmicToneMapping,
                        toneMappingExposure: 1.08,
                        powerPreference: "high-performance",
                    }}
                >
                    <ambientLight intensity={props.isDark ? 0.52 : 0.8} />
                    <hemisphereLight args={["#FFFFFF", "#27272A", 0.95]} />
                    <directionalLight position={[6, 8, 5]} intensity={2.8} color="#FFFFFF" castShadow shadow-mapSize={[1024, 1024]} />
                    <directionalLight position={[-6, 3, -5]} intensity={1.55} color="#8AB4F8" />
                    <directionalLight position={[0, -2, -6]} intensity={0.95} color="#FFD7A8" />
                    <pointLight position={[0, -3, 4]} intensity={0.9} color="#E4E4E7" />

                    {/* Studio Render Softbox HDRI */}
                    <Environment resolution={256} frames={1}>
                        <Lightformer form="ring" intensity={3.0} color="#FFFFFF" position={[0, 8, 2]} rotation={[Math.PI / 2, 0, 0]} scale={16} />
                        <Lightformer form="rect" intensity={2.4} color="#FFFFFF" position={[0, 2, 10]} rotation={[0, Math.PI, 0]} scale={[18, 10, 1]} />
                        <Lightformer form="rect" intensity={2.1} color="#E4E4E7" position={[8, 1, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[12, 6, 1]} />
                        <Lightformer form="rect" intensity={2.2} color="#BFDBFE" position={[-8, 2, -2]} rotation={[0, Math.PI / 2, 0]} scale={[12, 6, 1]} />
                        <Lightformer form="rect" intensity={1.2} color="#FED7AA" position={[4, -2, -6]} rotation={[0, 0, 0]} scale={[10, 4, 1]} />
                    </Environment>

                    <KnuckleAssembly {...props} />

                    <ContactShadows
                        frames={1}
                        resolution={256}
                        position={[0, -1.75, 0]}
                        opacity={props.isDark ? 0.56 : 0.28}
                        scale={11}
                        blur={2.4}
                        far={4.8}
                    />

                    <OrbitControls
                        enablePan={false}
                        minDistance={3.2}
                        maxDistance={11}
                    />
                </Canvas>
            </div>
        </SceneViewport>
    );
}
