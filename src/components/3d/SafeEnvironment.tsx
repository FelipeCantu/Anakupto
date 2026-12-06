"use client";

import { Component, Suspense, type ReactNode } from "react";
import { Environment } from "@react-three/drei";

// drei's "city" preset downloads its HDR lighting file from an outside CDN at runtime. If that
// download fails (blocked network, flaky venue Wi-Fi, CDN outage) the error used to crash the whole
// page. This keeps the failure inside the 3D scene: the model just renders with the scene's own
// directional and ambient lights instead of the reflections.
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() {
        return { failed: true };
    }
    componentDidCatch(error: unknown) {
        console.warn("Environment lighting failed to load; using plain lights.", error);
    }
    render() {
        return this.state.failed ? null : this.props.children;
    }
}

export function SafeEnvironment() {
    return (
        <Boundary>
            <Suspense fallback={null}>
                <Environment preset="city" />
            </Suspense>
        </Boundary>
    );
}
