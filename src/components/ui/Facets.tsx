"use client";

import { useId, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReduced } from "@/lib/useReduced";

/**
 * Facets: the site's angled gray glass background.
 *
 * Each variant is a small composition rather than a single triangle:
 *  - a main glass plane with a kinked (two-segment) edge,
 *  - a lighter facet inside it, so the plane reads as folded glass,
 *  - a thin sliver that floats just off the edge and moves at its own speed,
 *  - a hairline along the cut edge, drawn in with the section's accent color,
 *  - a faint diagonal grain on the plane.
 *
 * Points are percentages of the container ([x, y], 0 to 100).
 */

type Pt = [number, number];

interface Shape {
    main: Pt[];
    facet: Pt[];
    sliver: Pt[];
    edges: Pt[][];
}

const SHAPES: Record<"left" | "band" | "corner", Shape> = {
    // Panel anchored on the left, edge cutting down toward the bottom-left.
    left: {
        main: [[0, 0], [70, 0], [50, 40], [30, 100], [0, 100]],
        facet: [[0, 0], [70, 0], [50, 40], [0, 64]],
        sliver: [[74, 0], [80, 0], [56, 44], [53.5, 41]],
        edges: [[[70, 0], [50, 40], [30, 100]]],
    },
    // A slanted band across the full width.
    band: {
        main: [[0, 16], [100, 2], [100, 86], [0, 100]],
        facet: [[0, 16], [100, 2], [100, 34], [0, 58]],
        sliver: [[0, 9], [100, -5], [100, -3], [0, 11.5]],
        edges: [[[0, 16], [100, 2]], [[0, 100], [100, 86]]],
    },
    // A shard in the top-right corner, for page headers.
    corner: {
        main: [[46, 0], [100, 0], [100, 100], [60, 42]],
        facet: [[46, 0], [100, 0], [100, 28], [60, 42]],
        sliver: [[40, 0], [43, 0], [56.5, 44], [55, 47]],
        edges: [[[46, 0], [60, 42], [100, 100]]],
    },
};

const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [100 - x, y]);
const toClip = (pts: Pt[]) => `polygon(${pts.map(([x, y]) => `${x}% ${y}%`).join(", ")})`;
const toPath = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

interface FacetsProps {
    variant?: "left" | "right" | "band" | "corner" | "corner-left";
    /** Color of the hairline along the cut edge. */
    accent?: string;
    /** "strong" for feature sections, "soft" for supporting backgrounds. */
    tone?: "strong" | "soft";
    /** Positioning and size; defaults to filling the parent. */
    className?: string;
}

export function Facets({
    variant = "left",
    accent = "#e59500",
    tone = "strong",
    className = "absolute inset-0",
}: FacetsProps) {
    const ref = useRef<HTMLDivElement>(null);
    const reduce = useReduced();

    const base = variant === "right" ? "left" : variant === "corner-left" ? "corner" : variant;
    const flip = variant === "right" || variant === "corner-left";
    const s = SHAPES[base];
    const f = (pts: Pt[]) => (flip ? mirror(pts) : pts);

    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
    const planeY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [40, -40]);
    const sliverY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [110, -110]);

    const enterX = reduce ? 0 : flip ? 60 : -60;
    const gradId = `facet-edge-${useId().replace(/:/g, "")}`;

    return (
        <div
            ref={ref}
            aria-hidden="true"
            className={`pointer-events-none select-none z-0 ${className}`}
            style={{ opacity: tone === "soft" ? 0.55 : 1 }}
        >
            {/* Main plane */}
            <motion.div
                initial={{ opacity: 0, x: enterX }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                style={{ y: planeY }}
                className="absolute inset-0"
            >
                <div
                    className="absolute inset-0 backdrop-blur-sm"
                    style={{
                        clipPath: toClip(f(s.main)),
                        background: `linear-gradient(${flip ? 200 : 160}deg, rgba(63,63,70,0.85) 0%, rgba(39,39,42,0.82) 55%, rgba(24,24,27,0.78) 100%)`,
                    }}
                />
                {/* Grain */}
                <div
                    className="absolute inset-0"
                    style={{
                        clipPath: toClip(f(s.main)),
                        backgroundImage: `repeating-linear-gradient(${flip ? 65 : 115}deg, rgba(255,255,255,0.028) 0 1px, transparent 1px 9px)`,
                        maskImage: `linear-gradient(${flip ? 225 : 135}deg, black 0%, transparent 75%)`,
                        WebkitMaskImage: `linear-gradient(${flip ? 225 : 135}deg, black 0%, transparent 75%)`,
                    }}
                />
                {/* Lighter fold */}
                <div
                    className="absolute inset-0"
                    style={{
                        clipPath: toClip(f(s.facet)),
                        background: `linear-gradient(${flip ? 210 : 150}deg, rgba(255,255,255,0.06), rgba(255,255,255,0.01) 70%)`,
                    }}
                />

                {/* Hairlines along the cut */}
                <svg
                    className="absolute inset-0 w-full h-full overflow-visible"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                >
                    <defs>
                        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={accent} stopOpacity="0.9" />
                            <stop offset="60%" stopColor={accent} stopOpacity="0.25" />
                            <stop offset="100%" stopColor={accent} stopOpacity="0" />
                        </linearGradient>
                    </defs>
                    {s.edges.map((edge, i) => (
                        <g key={i}>
                            <path
                                d={toPath(f(edge))}
                                fill="none"
                                stroke="rgba(255,255,255,0.12)"
                                strokeWidth="1"
                                vectorEffect="non-scaling-stroke"
                            />
                            <motion.path
                                d={toPath(f(edge))}
                                fill="none"
                                stroke={`url(#${gradId})`}
                                strokeWidth="1.5"
                                vectorEffect="non-scaling-stroke"
                                initial={{ pathLength: reduce ? 1 : 0 }}
                                whileInView={{ pathLength: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 1.6, delay: 0.4 + i * 0.2, ease: [0.65, 0, 0.35, 1] }}
                            />
                        </g>
                    ))}
                </svg>

                {/* Small mark where the edge bends */}
                {s.edges[0].length > 2 && (
                    <motion.span
                        className="absolute w-1.5 h-1.5 -ml-[3px] -mt-[3px] rounded-full"
                        style={{
                            left: `${f(s.edges[0])[1][0]}%`,
                            top: `${f(s.edges[0])[1][1]}%`,
                            background: accent,
                            boxShadow: `0 0 10px ${accent}`,
                        }}
                        initial={{ opacity: 0, scale: 0 }}
                        whileInView={{ opacity: 0.9, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 1.4, duration: 0.6 }}
                    />
                )}
            </motion.div>

            {/* Floating sliver */}
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, delay: 0.5 }}
                style={{ y: sliverY }}
                className="absolute inset-0"
            >
                <div
                    className="absolute inset-0"
                    style={{
                        clipPath: toClip(f(s.sliver)),
                        background: "linear-gradient(180deg, rgba(161,161,170,0.22), rgba(161,161,170,0.04))",
                    }}
                />
            </motion.div>
        </div>
    );
}
