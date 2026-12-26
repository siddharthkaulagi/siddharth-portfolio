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
    isDark: boolean;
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
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.025,
        bevelThickness: 0.025,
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
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.028,
        bevelThickness: 0.028,
    });
}

function KnuckleAssembly({ explode, angleDeg, wireframe, isDark }: KnuckleJoint3DProps) {
    const eyePivotRef = useRef<THREE.Group>(null);
    const pinGroupRef = useRef<THREE.Group>(null);
    const collarGroupRef = useRef<THREE.Group>(null);
    const lockPinRef = useRef<THREE.Mesh>(null);
    const forkGroupRef = useRef<THREE.Group>(null);

    const forkEarGeo = useMemo(() => createForkEarGeometry(), []);
    const eyeGeo = useMemo(() => createEyeGeometry(), []);

    useFrame((_, rawDelta) => {
        const delta = Math.min(rawDelta, 0.05);
        const lerpF = Math.min(1, delta * 9);

        if (forkGroupRef.current) {
            forkGroupRef.current.position.x = THREE.MathUtils.lerp(
                forkGroupRef.current.position.x,
                -explode * 0.95,
                lerpF
            );
        }
        if (eyePivotRef.current) {
            eyePivotRef.current.position.x = THREE.MathUtils.lerp(
                eyePivotRef.current.position.x,
                explode * 1.05,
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
                explode * 1.35,
                lerpF
            );
        }
        if (collarGroupRef.current) {
            collarGroupRef.current.position.y = THREE.MathUtils.lerp(
                collarGroupRef.current.position.y,
                -0.66 - explode * 0.9,
                lerpF
            );
        }
        if (lockPinRef.current) {
            lockPinRef.current.position.z = THREE.MathUtils.lerp(
                lockPinRef.current.position.z,
                0.38 + explode * 0.95,
                lerpF
            );
            lockPinRef.current.position.y = THREE.MathUtils.lerp(
                lockPinRef.current.position.y,
                -0.78 - explode * 0.9,
                lerpF
            );
        }
    });

    const titaniumColor = isDark ? "#B8C0BC" : "#8E9792";
    const copperColor = isDark ? "#BA6E50" : "#9E5136";
    const steelColor = isDark ? "#DFE4E2" : "#C5CBC8";
    const collarColor = isDark ? "#DFBB74" : "#A68239";

    return (
        <group rotation={[0.18, -0.35, 0]} position={[0, 0.05, 0]}>
            {/* FORK END (Brushed Titanium Clevis Yoke) */}
            <group ref={forkGroupRef}>
                {/* Upper Fork Ear */}
                <mesh
                    geometry={forkEarGeo}
                    rotation={[Math.PI / 2, 0, 0]}
                    position={[0, 0.62, 0]}
                    castShadow
                    receiveShadow
                >
                    <meshStandardMaterial
                        color={titaniumColor}
                        metalness={0.88}
                        roughness={0.28}
                        wireframe={wireframe}
                    />
                </mesh>
                {/* Lower Fork Ear */}
                <mesh
                    geometry={forkEarGeo}
                    rotation={[Math.PI / 2, 0, 0]}
                    position={[0, -0.36, 0]}
                    castShadow
                    receiveShadow
                >
                    <meshStandardMaterial
                        color={titaniumColor}
                        metalness={0.88}
                        roughness={0.28}
                        wireframe={wireframe}
                    />
                </mesh>
                {/* Bridge / Back Web */}
                <mesh position={[-1.08, 0, 0]} castShadow receiveShadow>
                    <boxGeometry args={[0.42, 1.24, 1.18]} />
                    <meshStandardMaterial
                        color={titaniumColor}
                        metalness={0.88}
                        roughness={0.3}
                        wireframe={wireframe}
                    />
                </mesh>
                {/* Octagonal Collar Neck */}
                <mesh position={[-1.68, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.44, 0.48, 0.85, 8]} />
                    <meshStandardMaterial
                        color={titaniumColor}
                        metalness={0.88}
                        roughness={0.26}
                        wireframe={wireframe}
                    />
                </mesh>
                {/* Cylindrical Shank */}
                <mesh position={[-2.35, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.34, 0.34, 0.65, 32]} />
                    <meshStandardMaterial
                        color={titaniumColor}
                        metalness={0.9}
                        roughness={0.22}
                        wireframe={wireframe}
                    />
                </mesh>
            </group>

            {/* EYE END (Anodized Dark Copper / Bronze Tongue + Threaded Shaft) */}
            <group ref={eyePivotRef}>
                <mesh
                    geometry={eyeGeo}
                    rotation={[Math.PI / 2, 0, 0]}
                    position={[0, 0.31, 0]}
                    castShadow
                    receiveShadow
                >
                    <meshStandardMaterial
                        color={copperColor}
                        metalness={0.82}
                        roughness={0.3}
                        wireframe={wireframe}
                    />
                </mesh>
                {/* Machined Shoulder */}
                <mesh position={[1.48, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.46, 0.5, 0.62, 8]} />
                    <meshStandardMaterial
                        color={copperColor}
                        metalness={0.82}
                        roughness={0.28}
                        wireframe={wireframe}
                    />
                </mesh>
                {/* Threaded Rod End */}
                <mesh position={[2.16, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.33, 0.33, 0.85, 32]} />
                    <meshStandardMaterial
                        color={copperColor}
                        metalness={0.84}
                        roughness={0.26}
                        wireframe={wireframe}
                    />
                </mesh>
                {/* Thread Ridges */}
                {Array.from({ length: 8 }, (_, i) => (
                    <mesh
                        key={i}
                        position={[1.9 + i * 0.085, 0, 0]}
                        rotation={[0, Math.PI / 2, 0]}
                    >
                        <torusGeometry args={[0.335, 0.018, 8, 32]} />
                        <meshStandardMaterial
                            color={copperColor}
                            metalness={0.86}
                            roughness={0.22}
                            wireframe={wireframe}
                        />
                    </mesh>
                ))}
            </group>

            {/* CENTRAL KNUCKLE PIN (Mirror Stainless Steel) */}
            <group ref={pinGroupRef}>
                <mesh position={[0, -0.02, 0]} castShadow>
                    <cylinderGeometry args={[0.242, 0.242, 1.56, 36]} />
                    <meshStandardMaterial
                        color={steelColor}
                        metalness={0.96}
                        roughness={0.14}
                        wireframe={wireframe}
                    />
                </mesh>
                {/* Flanged Pin Head */}
                <mesh position={[0, 0.78, 0]} castShadow>
                    <cylinderGeometry args={[0.42, 0.42, 0.2, 36]} />
                    <meshStandardMaterial
                        color={steelColor}
                        metalness={0.96}
                        roughness={0.12}
                        wireframe={wireframe}
                    />
                </mesh>
            </group>

            {/* RETAINING COLLAR (Brushed Brass) */}
            <group ref={collarGroupRef} position={[0, -0.66, 0]}>
                <mesh castShadow>
                    <cylinderGeometry args={[0.39, 0.39, 0.26, 32]} />
                    <meshStandardMaterial
                        color={collarColor}
                        metalness={0.9}
                        roughness={0.24}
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
                <cylinderGeometry args={[0.048, 0.038, 0.92, 16]} />
                <meshStandardMaterial
                    color={steelColor}
                    metalness={0.95}
                    roughness={0.18}
                    wireframe={wireframe}
                />
            </mesh>

            {/* Subtle CAD Axial Datum Line when exploded */}
            {explode > 0.05 && (
                <mesh position={[0, 0.05, 0]}>
                    <cylinderGeometry args={[0.008, 0.008, 4.4, 8]} />
                    <meshBasicMaterial color="#6BD4A2" transparent opacity={0.45} />
                </mesh>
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
                    shadows
                    dpr={[1, 1.5]}
                    camera={{ position: [0.4, 2.5, 6.8], fov: 35 }}
                    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
                >
                    <ambientLight intensity={props.isDark ? 0.58 : 0.85} />
                    <hemisphereLight args={["#F5F7F5", "#242A27", 0.85]} />
                    <directionalLight position={[6, 8, 5]} intensity={2.5} color="#FFF4DF" castShadow shadow-mapSize={[512, 512]} />
                    <directionalLight position={[-6, 3, -5]} intensity={1.3} color="#6BD4A2" />
                    <pointLight position={[0, -3, 4]} intensity={1.0} color="#E27A54" />

                    <Environment resolution={256} frames={1}>
                        <Lightformer
                            form="ring"
                            intensity={2.6}
                            color="#FFFFFF"
                            position={[0, 8, 2]}
                            rotation={[Math.PI / 2, 0, 0]}
                            scale={16}
                        />
                        <Lightformer
                            form="rect"
                            intensity={2.2}
                            color="#FFFFFF"
                            position={[0, 2, 10]}
                            rotation={[0, Math.PI, 0]}
                            scale={[18, 10, 1]}
                        />
                        <Lightformer
                            form="rect"
                            intensity={1.8}
                            color="#F4B293"
                            position={[8, 1, 2]}
                            rotation={[0, -Math.PI / 2, 0]}
                            scale={[12, 6, 1]}
                        />
                        <Lightformer
                            form="rect"
                            intensity={1.8}
                            color="#9FE2C0"
                            position={[-8, 2, -2]}
                            rotation={[0, Math.PI / 2, 0]}
                            scale={[12, 6, 1]}
                        />
                    </Environment>

                    <KnuckleAssembly {...props} />

                    <ContactShadows
                        frames={1}
                        resolution={256}
                        position={[0, -1.65, 0]}
                        opacity={props.isDark ? 0.5 : 0.24}
                        scale={10}
                        blur={2.4}
                        far={4.5}
                    />

                    <OrbitControls
                        enablePan={false}
                        minDistance={3.2}
                        maxDistance={10}
                    />
                </Canvas>
            </div>
        </SceneViewport>
    );
}
