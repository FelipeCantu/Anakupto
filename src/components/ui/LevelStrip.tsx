"use client";

import { useEffect, useRef } from "react";
import { useAnimationFrame, useInView } from "framer-motion";
import { useReduced } from "@/lib/useReduced";

/**
 * A strip of level bars, the site's "See the Sound" instrument (same idea as the footer
 * wordmark). Each strip has its own fixed waveform from `seed`. It breathes low at rest,
 * plays while `active`, and gives one burst the first time it scrolls into view, so touch
 * screens see it too. Runs on framer-motion's frame loop and pauses off screen.
 */

function seeded(n: number, seed: number) {
    let s = seed * 9301 + 49297;
    return Array.from({ length: n }, () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    });
}

interface LevelStripProps {
    seed: number;
    active: boolean;
    bars?: number;
    className?: string;
}

export function LevelStrip({ seed, active, bars = 44, className = "" }: LevelStripProps) {
    const ref = useRef<HTMLSpanElement>(null);
    const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const shape = useRef(seeded(bars, seed));
    const levels = useRef<number[]>(Array(bars).fill(0.1));
    const activeRef = useRef(active);
    const kicked = useRef(0);
    const reduce = useReduced();
    const onScreen = useInView(ref, { margin: "120px" });
    const arrived = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });

    useEffect(() => {
        activeRef.current = active;
    }, [active]);

    useEffect(() => {
        if (arrived) kicked.current = performance.now();
    }, [arrived]);

    useAnimationFrame((t) => {
        if (reduce || !onScreen) return;
        const time = t / 1000;
        const burst = kicked.current ? Math.max(0, 1 - (performance.now() - kicked.current) / 1600) : 0;
        const play = activeRef.current ? 1 : burst;
        for (let b = 0; b < bars; b++) {
            const el = barRefs.current[b];
            if (!el) continue;
            const s = shape.current[b];
            const idle = 0.1 + 0.22 * s * (0.6 + 0.4 * Math.sin(time * 1.1 + b * 0.45 + seed));
            const live = 0.25 + 0.7 * s * (0.55 + 0.45 * Math.sin(time * (5 + s * 4) + b * 1.7));
            const target = idle + (live - idle) * play;
            levels.current[b] += (target - levels.current[b]) * (play ? 0.22 : 0.06);
            el.style.setProperty("--l", levels.current[b].toFixed(3));
        }
    });

    return (
        <span ref={ref} className={`level-strip ${active ? "is-active" : ""} ${className}`} aria-hidden="true">
            {shape.current.map((s, b) => (
                <span
                    key={b}
                    ref={(el) => {
                        barRefs.current[b] = el;
                    }}
                    className="work-bar"
                    style={{ ["--l" as string]: reduce ? 0.12 + s * 0.5 : 0.1 }}
                >
                    <span className="work-bar__fill" />
                    <span className="work-bar__cap" />
                </span>
            ))}
        </span>
    );
}
