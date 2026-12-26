"use client";

import React, { Component, useSyncExternalStore } from "react";
import Image from "next/image";

interface FallbackProps {
    fallbackSrc: string;
    fallbackAlt: string;
    className?: string;
}

class CanvasErrorBoundary extends Component<
    { children: React.ReactNode; fallback: React.ReactNode },
    { hasError: boolean }
> {
    constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback;
        }
        return this.props.children;
    }
}

let cachedWebGLSupport: boolean | null = null;
function getWebGLSnapshot(): boolean {
    if (cachedWebGLSupport !== null) return cachedWebGLSupport;
    try {
        const canvas = document.createElement("canvas");
        const gl =
            canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
            canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
        cachedWebGLSupport = Boolean(gl);
    } catch {
        cachedWebGLSupport = false;
    }
    return cachedWebGLSupport;
}

const subscribeNoop = () => () => {};

export function SceneViewport({
    children,
    fallbackSrc,
    fallbackAlt,
    className = "",
}: FallbackProps & { children: React.ReactNode }) {
    const canRender3D = useSyncExternalStore(
        subscribeNoop,
        getWebGLSnapshot,
        () => false
    );

    const fallback = (
        <div className={`relative w-full h-full overflow-hidden ${className}`}>
            <Image
                src={fallbackSrc}
                alt={fallbackAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
                priority
            />
        </div>
    );

    if (!canRender3D) {
        return fallback;
    }

    return <CanvasErrorBoundary fallback={fallback}>{children}</CanvasErrorBoundary>;
}
