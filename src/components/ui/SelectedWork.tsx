"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { useReduced } from "@/lib/useReduced";
import { MoveRight } from "lucide-react";
import type { Project } from "@/lib/firestore";
import { listProjects } from "@/lib/projects";
import { fallbackProjects } from "@/data/projects";
import { Facets } from "@/components/ui/Facets";
import { LevelStrip } from "@/components/ui/LevelStrip";

/**
 * Selected work, "Side A".
 *
 * The wall reads like the track list of a record: four projects in order (A1 to A4), each
 * cut to a different frame. Under every frame runs a strip of level bars, the same instrument
 * as the footer wordmark. The bars breathe low at rest and play when a project is in focus
 * (pointer, keyboard, or, on touch, when the card scrolls into view).
 */

const COUNT = 4;

export function splitCategory(category: string) {
    const [a, b] = category.split("•").map((s) => s.trim());
    return b ? { kind: a, sector: b } : { kind: "", sector: a };
}

export function SelectedWork() {
    const [projects, setProjects] = useState<Project[]>(fallbackProjects.slice(0, COUNT));
    const reduce = useReduced();

    useEffect(() => {
        listProjects(COUNT)
            .then((data) => data.length > 0 && setProjects(data))
            .catch(() => {});
    }, []);

    return (
        <div className="relative overflow-hidden">
            <Facets variant="corner" accent="#e59500" tone="soft" className="absolute inset-x-0 top-0 h-[85vh]" />

            <section id="work" aria-labelledby="work-title" className="relative z-20 w-full py-24 md:py-40">
                <div className="mx-auto max-w-7xl px-6 md:px-8">
                    <header className="work-head mb-20 md:mb-32">
                        <motion.h2
                            id="work-title"
                            initial={reduce ? false : { opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                            className="work-head__title"
                        >
                            Selected
                            <br />
                            <span className="text-zinc-500">work</span>
                        </motion.h2>
                        <motion.div
                            initial={reduce ? false : { opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, delay: 0.25 }}
                            className="work-head__side"
                        >
                            <p className="mb-5 font-mono text-xs uppercase tracking-[0.3em] text-[#e59500]">
                                Side A &middot; {projects.length} projects
                            </p>
                            <p className="text-lg leading-relaxed text-zinc-400 md:text-xl">
                                Client work for bands first, then the studio&rsquo;s own 3D studies in what a scene can do on a screen.
                            </p>
                        </motion.div>
                    </header>

                    <ol className="work-wall" aria-label="Selected projects">
                        {projects.map((p, i) => (
                            <WorkCard key={p.slug} project={p} index={i} />
                        ))}
                    </ol>

                    <div className="mt-20 flex justify-end md:mt-32">
                        <Link
                            href="/work"
                            className="group inline-flex items-center gap-3 rounded-full border border-white/20 px-7 py-4 text-lg font-medium text-white transition-[transform,background-color,border-color] duration-300 hover:border-white/40 hover:bg-white/10 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e59500]"
                        >
                            All work
                            <MoveRight className="transition-transform duration-300 group-hover:translate-x-1.5 group-focus-visible:translate-x-1.5" />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}

/** The cover frame shared by the home wall and the work page: clip reveal, drift, settle on hover. */
export function CoverFrame({ project: p, sizes, priority = false }: { project: Project; sizes: string; priority?: boolean }) {
    const ref = useRef<HTMLElement>(null);
    const reduce = useReduced();
    const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
    const shown = reduce || inView;
    const { kind } = splitCategory(p.category);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
    const drift = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-5%", "5%"]);

    return (
        <motion.figure
            ref={ref}
            className="work-card__media"
            initial={false}
            animate={{ clipPath: shown ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)" }}
            transition={{ duration: reduce ? 0 : 1.2, ease: [0.16, 1, 0.3, 1] }}
            style={{ clipPath: "inset(100% 0% 0% 0%)" }}
        >
            <motion.div className="work-card__pan" style={{ y: drift }}>
                <Image src={p.image} alt={`${p.title}: ${p.description}`} fill loading="eager" priority={priority} sizes={sizes} />
            </motion.div>
            {kind && <span className="work-card__kind">{kind}</span>}
        </motion.figure>
    );
}

function WorkCard({ project: p, index: i }: { project: Project; index: number }) {
    const [hot, setHot] = useState(false);
    const { sector } = splitCategory(p.category);

    return (
        <li className="work-item">
            <Link
                href={`/work/${p.slug}`}
                className="work-card group"
                onPointerEnter={() => setHot(true)}
                onPointerLeave={() => setHot(false)}
                onFocus={() => setHot(true)}
                onBlur={() => setHot(false)}
            >
                <CoverFrame project={p} sizes={i % 2 ? "(max-width: 767px) 85vw, 34vw" : "(max-width: 767px) 100vw, 58vw"} />
                <LevelStrip seed={i + 3} active={hot} className="work-card__levels" />
                <span className="work-card__cap">
                    <span className="work-card__n">A{i + 1}</span>
                    <span className="work-roll">
                        <h3 className="work-card__title">{p.title}</h3>
                        <span aria-hidden="true" className="work-card__title text-[#e59500]">
                            {p.title}
                        </span>
                    </span>
                    <span className="work-card__sector">{sector}</span>
                </span>
            </Link>
        </li>
    );
}
