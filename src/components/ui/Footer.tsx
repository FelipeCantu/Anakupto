"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUp, ArrowUpRight, MoveRight } from "lucide-react";
import { useAnimationFrame, useInView } from "framer-motion";
import { useReduced } from "@/lib/useReduced";
import { useLenis } from "lenis/react";
import { useUI } from "@/context/UIContext";
import { Facets } from "@/components/ui/Facets";

/**
 * Footer: "See the Sound", one last time.
 *
 * The wordmark is a row of level meters. Each letter fills from the bottom like a channel on a
 * mixing desk, with an accent line riding the top of the level. The levels breathe slowly at
 * rest and rise toward the pointer. One driver (time + pointer) writes a single CSS variable
 * per letter; everything visual reads from that variable.
 */

const WORD = "ANAKUPTO".split("");
const ACCENT = "#e59500";
// Levels shown when motion is reduced: a frozen waveform, still readable as a meter.
const STILL = [0.62, 0.38, 0.78, 0.5, 0.9, 0.44, 0.7, 0.32];

const SITE_LINKS = [
    { label: "Work", href: "/work" },
    { label: "Services", href: "/#services" },
    { label: "Pricing", href: "/#pricing" },
    { label: "About", href: "/about" },
];

export function Footer() {
    const year = new Date().getFullYear();
    const { openContact } = useUI();
    const lenis = useLenis();

    return (
        <footer className="relative z-20 w-full overflow-hidden bg-[#050506] text-white">
            {/* Top seam: a hairline that fades in from the edges */}
            <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
            />

            {/* Call to action + links */}
            <div className="relative z-10 mx-auto grid max-w-7xl gap-16 px-6 pt-24 md:grid-cols-12 md:px-8 md:pt-32">
                <div className="md:col-span-7">
                    <p className="mb-6 font-mono text-xs uppercase tracking-[0.3em] text-[#e59500]">
                        Next release
                    </p>
                    <h2 className="text-[clamp(2.5rem,6vw,5.25rem)] font-bold leading-[0.95] tracking-[-0.035em]">
                        Got a record
                        <br />
                        <span className="text-zinc-500">coming out?</span>
                    </h2>
                    <p className="mt-6 max-w-md text-lg leading-relaxed text-zinc-400">
                        Tell us the release date. We will plan the site backwards from it, so it is live
                        before the first single drops.
                    </p>
                    <div className="mt-10 flex flex-wrap gap-4">
                        <Link
                            href="/start"
                            className="group inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-lg font-bold text-black transition-[transform,background-color] duration-300 hover:bg-zinc-200 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e59500]"
                        >
                            Start a project
                            <MoveRight className="transition-transform duration-300 group-hover:translate-x-1.5 group-focus-visible:translate-x-1.5" />
                        </Link>
                        <button
                            type="button"
                            onClick={openContact}
                            className="group inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-4 text-lg font-medium text-white transition-[transform,background-color,border-color] duration-300 hover:border-white/40 hover:bg-white/10 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e59500]"
                        >
                            Book a free call
                            <ArrowUpRight
                                size={20}
                                className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-focus-visible:-translate-y-1 group-focus-visible:translate-x-1"
                            />
                        </button>
                    </div>
                </div>

                <nav aria-label="Footer" className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:col-span-5 md:pt-14">
                    <div>
                        <h3 className="mb-5 font-mono text-xs uppercase tracking-[0.25em] text-zinc-400">Site</h3>
                        <ul className="space-y-3">
                            {SITE_LINKS.map((l) => (
                                <li key={l.label}>
                                    <Link href={l.href} className="footer-draw text-lg text-zinc-300 hover:text-white focus-visible:text-white">
                                        {l.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h3 className="mb-5 font-mono text-xs uppercase tracking-[0.25em] text-zinc-400">Contact</h3>
                        <ul className="space-y-3">
                            <li>
                                <a href="mailto:hello@anakupto.com" className="footer-draw text-lg text-zinc-300 hover:text-white focus-visible:text-white">
                                    hello@anakupto.com
                                </a>
                            </li>
                            <li>
                                <button type="button" onClick={openContact} className="footer-draw text-lg text-zinc-300 hover:text-white focus-visible:text-white">
                                    Send a message
                                </button>
                            </li>
                            <li className="pt-2 text-sm leading-relaxed text-zinc-400">
                                Oklahoma City, Oklahoma
                                <br />
                                Working with bands anywhere
                            </li>
                        </ul>
                    </div>
                </nav>
            </div>

            {/* Signature: the wordmark as level meters */}
            <div className="relative mt-20 md:mt-28">
                <Facets variant="band" accent="#e59500" tone="soft" />
                <LevelMeter />
            </div>

            {/* Small print */}
            <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6 border-t border-white/5 px-6 py-8 text-sm text-zinc-400 md:flex-row md:items-center md:justify-between md:px-8">
                <p>&copy; {year} Anakupto. Websites for bands and musicians.</p>
                <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                    <Link href="/privacy" className="footer-draw inline-block py-1.5 transition-colors hover:text-white focus-visible:text-white">
                        Privacy
                    </Link>
                    <Link href="/terms" className="footer-draw inline-block py-1.5 transition-colors hover:text-white focus-visible:text-white">
                        Terms
                    </Link>
                    <button
                        type="button"
                        onClick={() => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" }))}
                        className="group inline-flex items-center gap-2 py-1.5 transition-colors hover:text-white focus-visible:text-white"
                    >
                        Back to top
                        <ArrowUp size={16} className="transition-transform duration-300 group-hover:-translate-y-1 group-focus-visible:-translate-y-1" />
                    </button>
                </div>
            </div>
        </footer>
    );
}

function LevelMeter() {
    const wrapRef = useRef<HTMLDivElement>(null);
    const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const levels = useRef<number[]>([...STILL]);
    const pointer = useRef<{ x: number; active: boolean }>({ x: 0.5, active: false });
    const reduce = useReduced();
    const inView = useInView(wrapRef, { margin: "100px" });

    useAnimationFrame((t) => {
        if (reduce || !inView) return;
        const time = t / 1000;
        const n = WORD.length;
        letterRefs.current.forEach((el, i) => {
            if (!el) return;
            const pos = (i + 0.5) / n;
            // Idle: a slow, uneven breath across the channels.
            const idle = 0.42 + 0.14 * Math.sin(time * 0.9 + i * 0.85) + 0.07 * Math.sin(time * 2.1 + i * 2.3);
            // Pointer: channels near the cursor run hot.
            const d = pointer.current.active ? (pos - pointer.current.x) / 0.16 : 9;
            const boost = 0.5 * Math.exp(-d * d);
            const target = Math.min(0.97, Math.max(0.1, idle + boost));
            levels.current[i] += (target - levels.current[i]) * 0.08;
            el.style.setProperty("--lvl", levels.current[i].toFixed(4));
        });
    });

    const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        pointer.current = { x: (e.clientX - r.left) / r.width, active: true };
    };

    return (
        <div
            ref={wrapRef}
            aria-hidden="true"
            onPointerMove={onMove}
            onPointerLeave={() => (pointer.current.active = false)}
            className="relative z-10 mx-auto flex max-w-[100rem] select-none justify-between px-4 pb-6 md:px-8"
        >
            {WORD.map((ch, i) => (
                <span
                    key={i}
                    ref={(el) => {
                        letterRefs.current[i] = el;
                    }}
                    className="meter-letter relative block font-bold leading-[0.82] tracking-[-0.04em]"
                    style={{ ["--lvl" as string]: STILL[i], ["--cap" as string]: ACCENT }}
                >
                    <span className="meter-outline">{ch}</span>
                    <span className="meter-fill absolute inset-0">{ch}</span>
                    <span className="meter-cap absolute inset-0">{ch}</span>
                </span>
            ))}
        </div>
    );
}
