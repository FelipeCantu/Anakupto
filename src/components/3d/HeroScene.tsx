"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MeshTransmissionMaterial, Float } from "@react-three/drei";
import { useRef, useMemo, useState, useEffect, useLayoutEffect } from "react";
import * as THREE from "three";
import { SafeEnvironment } from "@/components/3d/SafeEnvironment";
import { useScroll } from "framer-motion";
import { Preloader } from "@/components/ui/Preloader";
import { InteractiveStars } from "@/components/3d/InteractiveStars";

// Define the parameters for our morphable TorusKnot
type KnotParams = {
    p: number;
    q: number;
    radius: number;
    tube: number;
};

type SceneState = {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: number;
    color: string;
    knot: KnotParams;
};

// One pose per part of the homepage. The model rests in each pose while that section is centred
// on screen and glides between poses in the gaps. The sections mark themselves with
// data-scene="1" / "2" / "3" in src/app/page.tsx; pose 0 is the hero at the top of the page.
const SCENE_STATES: SceneState[] = [
    // 0: Hero, centred
    {
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        scale: 1.6,
        color: "#1e293b",
        knot: { p: 2, q: 3, radius: 1, tube: 0.22 }
    },
    // 1: "Made to Be Heard": model on the right, text on the left
    {
        position: [3.5, 0, 0],
        rotation: [0, -Math.PI / 4, 0],
        scale: 1.3,
        color: "#38bdf8",
        knot: { p: 6, q: 3, radius: 0.8, tube: 0.35 }
    },
    // 2: "Made for The Phone": model on the left, text on the right
    {
        position: [-3.5, 0, 0],
        rotation: [Math.PI / 8, Math.PI / 4, 0],
        scale: 1.4,
        color: "#6366f1",
        knot: { p: 3, q: 2, radius: 0.9, tube: 0.25 }
    },
    // 3: Services onwards: centred and pushed back, so it sits behind the cards instead of over them
    {
        position: [0, -0.3, -2.5],
        rotation: [Math.PI / 2, 0, Math.PI],
        scale: 1.3,
        color: "#f8fafc",
        knot: { p: 1, q: 2, radius: 1.1, tube: 0.12 }
    },
];

// Configuration for vertex identity
const TUBULAR_SEGMENTS = 200;
const RADIAL_SEGMENTS = 40;

// Smooth 0..1 curve with a flat start and end (zero speed and acceleration at both ends).
const smootherstep = (t: number) => {
    const x = Math.min(1, Math.max(0, t));
    return x * x * x * (x * (x * 6 - 15) + 10);
};

// How much of each gap between poses the model holds still at either end (0.18 = 18% each side).
const HOLD = 0.18;

/**
 * Scroll positions (in px) at which each pose is fully reached: the top of the page for the hero,
 * then the scroll position that centres each data-scene section in the viewport.
 */
function useSceneAnchors() {
    const anchors = useRef<number[]>([0, 1, 2, 3]);
    useEffect(() => {
        const measure = () => {
            const vh = window.innerHeight;
            const next = [0];
            for (let i = 1; i < SCENE_STATES.length; i++) {
                const el = document.querySelector<HTMLElement>(`[data-scene="${i}"]`);
                const prev = next[i - 1];
                if (!el) {
                    next.push(prev + vh); // fallback: one screen per pose
                    continue;
                }
                const r = el.getBoundingClientRect();
                const centre = r.top + window.scrollY + r.height / 2 - vh / 2;
                next.push(Math.max(prev + 1, centre));
            }
            anchors.current = next;
        };
        measure();
        // Re-measure when the layout changes height (fonts, images, the carousel loading projects).
        const ro = new ResizeObserver(measure);
        ro.observe(document.body);
        window.addEventListener("resize", measure);
        return () => {
            ro.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, []);
    return anchors;
}

/** Converts the scroll position into a pose index with holds: 0, 1, 2, 3 and eased values between. */
function scrollToPose(scrollY: number, anchors: number[]) {
    const last = anchors.length - 1;
    if (scrollY <= anchors[0]) return 0;
    if (scrollY >= anchors[last]) return last;
    let i = 0;
    while (i < last - 1 && scrollY > anchors[i + 1]) i++;
    const t = (scrollY - anchors[i]) / (anchors[i + 1] - anchors[i]);
    return i + smootherstep((t - HOLD) / (1 - 2 * HOLD));
}

function usePrefersReducedMotion() {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        const update = () => setReduced(mq.matches);
        update();
        mq.addEventListener("change", update);
        return () => mq.removeEventListener("change", update);
    }, []);
    return reduced;
}

const STATE_COLORS = SCENE_STATES.map((s) => new THREE.Color(s.color));
const GLASS_BACKGROUND = new THREE.Color("#02040f");

function Model() {
    const meshRef = useRef<THREE.Mesh>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const materialRef = useRef<any>(null);
    const anchors = useSceneAnchors();
    const reducedMotion = usePrefersReducedMotion();
    const { viewport, size } = useThree();
    const isSmall = size.width < 768;

    // Pre-generate geometries and use their positions AND normals as morph targets. Morphing the
    // normals too keeps the glass lit correctly mid-transition instead of shading the old shape.
    const baseGeometry = useMemo(() => {
        const dummy = new THREE.BoxGeometry(0.01, 0.01, 0.01);
        try {
            const geos = SCENE_STATES.map(s =>
                new THREE.TorusKnotGeometry(
                    s.knot.radius,
                    s.knot.tube,
                    TUBULAR_SEGMENTS,
                    RADIAL_SEGMENTS,
                    s.knot.p,
                    s.knot.q
                )
            );

            const base = geos[0];
            if (!base) return dummy;

            base.morphAttributes = {
                position: geos.map(g => g.attributes.position),
                normal: geos.map(g => g.attributes.normal),
            };
            // Shapes swing wide mid-morph; a generous bound stops the knot being culled at the edges.
            base.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);

            return base;
        } catch (e) {
            console.error("Geometry Init Error:", e);
            return dummy;
        }
    }, []);

    const [ready, setReady] = useState(false);

    // CRITICAL: Force morph target initialization before the first render
    useLayoutEffect(() => {
        if (meshRef.current) {
            meshRef.current.updateMorphTargets();
            // Ensure morphTargetInfluences is an array so MeshTransmissionMaterial's background
            // render can't crash on the first frame.
            if (!meshRef.current.morphTargetInfluences || meshRef.current.morphTargetInfluences.length === 0) {
                meshRef.current.morphTargetInfluences = new Array(SCENE_STATES.length).fill(0);
            }
            setReady(true);
        }
    }, [baseGeometry]);

    const currentColor = useMemo(() => new THREE.Color(), []);

    // Smoothed values, all advanced with frame-rate independent damping so the motion feels the
    // same on a 60 Hz laptop, a 120 Hz phone or a slow frame.
    const progressRef = useRef(0);
    const velocityRef = useRef(0);
    const spinRef = useRef(0);
    const mouseRef = useRef({ x: 0, y: 0 });

    useFrame((state, rawDelta) => {
        const mesh = meshRef.current;
        const material = materialRef.current;
        const influences = mesh?.morphTargetInfluences;
        if (!ready || !mesh || !material || !influences) return;

        // A long frame (tab switch, GC pause) shouldn't make the model jump.
        const delta = Math.min(rawDelta, 1 / 20);
        const damp = THREE.MathUtils.damp;
        const totalStates = SCENE_STATES.length - 1;

        // Scroll → pose, eased so the model rests while a section is centred.
        const target = scrollToPose(window.scrollY, anchors.current);
        const before = progressRef.current;
        progressRef.current = damp(before, target, 3.2, delta);
        const raw = Math.min(totalStates, Math.max(0, progressRef.current));

        // Gentle tilt from how fast the pose is changing, smoothed and capped so a fast scroll or a
        // nav jump can't snap the rotation.
        const speed = (progressRef.current - before) / Math.max(delta, 1e-4);
        velocityRef.current = damp(velocityRef.current, THREE.MathUtils.clamp(speed, -1.5, 1.5), 4, delta);

        // Mouse: the model leans towards the pointer (none on touch screens).
        const pointerOn = !isSmall && !reducedMotion;
        mouseRef.current.x = damp(mouseRef.current.x, pointerOn ? state.pointer.x * 0.4 : 0, 3, delta);
        mouseRef.current.y = damp(mouseRef.current.y, pointerOn ? state.pointer.y * 0.4 : 0, 3, delta);

        // Slow continuous turn; it eases down (not off) while a transition is in progress so the
        // shape change reads clearly.
        const index = Math.min(Math.floor(raw), totalStates - 1);
        const percent = raw - index;
        const transition = Math.sin(percent * Math.PI); // 0 at rest, 1 mid-transition
        if (!reducedMotion) spinRef.current += delta * 0.18 * (1 - 0.6 * transition);

        // Shape: blend only the two neighbouring shapes.
        for (let i = 0; i < influences.length; i++) {
            influences[i] = i === index ? 1 - percent : i === index + 1 ? percent : 0;
        }

        const current = SCENE_STATES[index];
        const next = SCENE_STATES[index + 1];
        const lerp = THREE.MathUtils.lerp;

        // Side poses come in towards the centre on narrow screens so the model stays in view, and
        // the model shrinks a little on phones where the text sits on top of it.
        const sideReach = isSmall ? 0 : Math.min(1, (viewport.width / 2 - 1.6) / 3.5);
        const fit = isSmall ? 0.62 : Math.min(1, viewport.width / 10);
        const xOf = (st: SceneState) => st.position[0] * sideReach;

        mesh.position.set(
            lerp(xOf(current), xOf(next), percent),
            lerp(current.position[1], next.position[1], percent) + (isSmall ? 0.6 : 0),
            lerp(current.position[2], next.position[2], percent) + (isSmall ? -1.5 : 0)
        );

        const vel = velocityRef.current;
        mesh.rotation.set(
            lerp(current.rotation[0], next.rotation[0], percent) + spinRef.current + vel * 0.15 - mouseRef.current.y,
            lerp(current.rotation[1], next.rotation[1], percent) + spinRef.current * 1.25 + vel * 0.15 + mouseRef.current.x,
            lerp(current.rotation[2], next.rotation[2], percent)
        );

        // A small "breath" mid-transition: the knot draws in slightly while it untangles, which
        // hides where the tube passes through itself.
        const scale = lerp(current.scale, next.scale, percent) * fit * (1 - 0.1 * transition);
        mesh.scale.setScalar(scale);

        currentColor.copy(STATE_COLORS[index]).lerpHSL(STATE_COLORS[index + 1], percent);
        material.color.copy(currentColor);

        // Glass gets a little livelier during a transition, without the heavy warping and colour
        // fringing that made the old shape changes look glitchy.
        material.distortion = 0.12 + transition * 0.45;
        material.distortionScale = 0.4 + transition * 0.4;
        material.ior = 1.25 + transition * 0.25;
        material.chromaticAberration = 0.12 + transition * 0.25;
    });

    return (
        <Float speed={reducedMotion ? 0 : 1.4} rotationIntensity={0.3} floatIntensity={0.4}>
            <mesh ref={meshRef} geometry={baseGeometry}>
                {ready && (
                    <MeshTransmissionMaterial
                        ref={materialRef}
                        backside
                        backsideThickness={5}
                        thickness={1.5}
                        roughness={0.02}
                        anisotropy={0.5}
                        transmission={1}
                        temporalDistortion={reducedMotion ? 0 : 0.06}
                        // The glass renders the scene behind it into a texture every frame. A lower
                        // resolution and fewer samples keep it smooth; the blur hides the difference.
                        resolution={isSmall ? 256 : 512}
                        backsideResolution={isSmall ? 256 : 512}
                        samples={isSmall ? 4 : 6}
                        background={GLASS_BACKGROUND}
                    />
                )}
            </mesh>
        </Float>
    );
}

// A mesh that spans width and looks like a triangulated network
function GeometricField() {
    const groupRef = useRef<THREE.Group>(null);
    const { scrollYProgress } = useScroll();

    // Create a grid of points
    const geometry = useMemo(() => {
        // Wide plane to cover full screen: width, height, widthSegments, heightSegments
        // 60 width is plenty for desktop
        const geo = new THREE.PlaneGeometry(60, 40, 40, 25);

        // Randomize vertices slightly to get that "organic" triangulation look
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            // x, y, z processing
            // We keep z flat-ish but noisy
            pos.setZ(i, (Math.random() - 0.5) * 2);

            // Slight x/y jitter to break the perfect grid
            pos.setX(i, pos.getX(i) + (Math.random() - 0.5) * 0.5);
            pos.setY(i, pos.getY(i) + (Math.random() - 0.5) * 0.5);
        }
        geo.computeVertexNormals();
        return geo;
    }, []);

    // Smoothing for parallax
    const scrollRef = useRef(0);

    useFrame((state, delta) => {
        if (groupRef.current) {
            const target = scrollYProgress?.get() ?? 0;
            // Smooth damping
            scrollRef.current = THREE.MathUtils.lerp(scrollRef.current, target, 1 - Math.exp(-3 * delta));
            const p = scrollRef.current;

            // Parallax movement - moves up/farther
            groupRef.current.position.y = p * 8 - 5;
            groupRef.current.position.z = -15 + p * 2;
            groupRef.current.rotation.x = -Math.PI / 4 + p * 0.1;

            // Subtle constant wave motion
            groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.1) * 0.05;
        }
    });

    return (
        <group ref={groupRef} position={[0, -10, -15]} rotation={[-Math.PI / 4, 0, 0]}>
            {/* The "Triangle Lines" - Wireframe */}
            <lineSegments>
                <wireframeGeometry args={[geometry]} />
                <lineBasicMaterial color="#002642" opacity={0.35} transparent />
            </lineSegments>

            {/* The "Dots" - Vertices */}
            <points geometry={geometry}>
                <pointsMaterial
                    size={0.15}
                    color="#e5dada"
                    opacity={0.8}
                    transparent
                    sizeAttenuation
                />
            </points>
        </group>
    );
}

// BackgroundParallax removed in favor of InteractiveStars


export default function HeroScene() {
    return (
        <>
            <Preloader />
            {/* Global Background - Deepest Layer */}
            <div className="fixed top-0 left-0 w-full h-screen -z-50 bg-black" />

            {/* 3D Scene - Mid-Foreground (On top of background elements, behind text) */}
            <div className="fixed top-0 left-0 w-full h-screen z-10 pointer-events-none">
                <Canvas
                    camera={{ position: [0, 0, 8], fov: 45 }}
                    // Rendering at the full pixel ratio of a phone or retina screen (3x) costs far more
                    // than it shows; 1.5x keeps the glass crisp and the frame rate steady.
                    dpr={[1, 1.5]}
                    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
                    eventSource={typeof window !== "undefined" ? document.body : undefined}
                    eventPrefix="client"
                    style={{
                        position: "relative",
                        width: "100%",
                        height: "100%",
                        overflow: "hidden",
                        pointerEvents: "none",
                    }}
                >
                    <directionalLight position={[10, 10, 5]} intensity={2} />
                    <ambientLight intensity={0.5} />
                    <SafeEnvironment />

                    <Model />
                    <GeometricField />
                    <InteractiveStars />

                    {/* Fog for depth */}
                    <fog attach="fog" args={['#000', 5, 25]} />
                </Canvas>
            </div>
        </>
    );
}
