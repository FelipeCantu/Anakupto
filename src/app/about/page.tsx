"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReduced } from "@/lib/useReduced";
import { MoveRight } from "lucide-react";
import { Facets } from "@/components/ui/Facets";
import { LevelStrip } from "@/components/ui/LevelStrip";
import { SessionConsole } from "@/components/about/SessionConsole";
import { approach, closing, credits, desk, intro, name } from "@/data/about";

const EASE = [0.16, 1, 0.3, 1] as const;

/** A line of display type that rises out of its own mask. */
function Line({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
    const reduce = useReduced();
    return (
        <span className="ab-line">
            <motion.span
                className={`ab-line__inner reveal ${className}`}
                initial={reduce ? false : { y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1.1, ease: EASE, delay }}
            >
                {children}
            </motion.span>
        </span>
    );
}

export default function AboutPage() {
    const reduce = useReduced();

    return (
        <main className="relative z-20 w-full overflow-x-clip text-white">
            {/* 1. Credits: who made it */}
            <section className="ab-hero" aria-labelledby="about-title">
                <Facets variant="corner" accent="#e59500" />
                <div className="ab-wrap ab-hero__grid">
                    <div className="ab-hero__main">
                        <motion.p
                            className="ab-label reveal"
                            initial={reduce ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.8, delay: 0.1 }}
                        >
                            Side B &middot; The credits
                        </motion.p>
                        <h1 id="about-title" className="ab-h1">
                            <Line>The studio</Line>
                            <Line delay={0.08}>behind</Line>
                            <Line delay={0.16} className="text-zinc-500">
                                the sound
                            </Line>
                        </h1>
                        <p className="ab-hero__intro">{intro}</p>
                    </div>

                    <motion.dl
                        className="ab-credits reveal"
                        initial={reduce ? false : { opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, ease: EASE, delay: 0.65 }}
                    >
                        {credits.map((c) => (
                            <div key={c.k} className="ab-credits__row">
                                <dt>{c.k}</dt>
                                <span className="ab-credits__dots" aria-hidden="true" />
                                <dd>{c.v}</dd>
                            </div>
                        ))}
                    </motion.dl>
                </div>
                <div className="ab-wrap ab-hero__wave">
                    <LevelStrip seed={11} active={false} bars={96} />
                </div>
            </section>

            {/* 2. The name: the word comes up to the surface */}
            <NameSection />

            {/* 3. Approach: pinned heading, prose beside it */}
            <section className="ab-approach ab-wrap" aria-labelledby="approach-title">
                <div className="ab-approach__head">
                    <h2 id="approach-title" className="ab-h2">
                        {approach.title}
                    </h2>
                </div>
                <div className="ab-approach__body">
                    {approach.paragraphs.map((t, i) => (
                        <motion.p
                            key={i}
                            className="reveal"
                            initial={reduce ? false : { opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-15%" }}
                            transition={{ duration: 0.9, ease: EASE }}
                        >
                            {t}
                        </motion.p>
                    ))}
                    <motion.blockquote
                        className="ab-quote reveal"
                        initial={reduce ? false : { opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-15%" }}
                        transition={{ duration: 1, ease: EASE }}
                    >
                        <p>{approach.quote}</p>
                    </motion.blockquote>
                </div>
            </section>

            {/* 4. The session: process as a mixing desk */}
            <SessionConsole />

            {/* 5. On the desk: the tools and what each one is for */}
            <section className="ab-desk-list ab-wrap" aria-labelledby="desk-title">
                <div className="ab-desk-list__head">
                    <h2 id="desk-title" className="ab-h2">
                        On the desk
                    </h2>
                    <p className="ab-desk-list__note">The tools behind every site, and the job each one does.</p>
                </div>
                <ul className="ab-tools">
                    {desk.map((d, i) => (
                        <motion.li
                            key={d.tool}
                            className="ab-tools__row reveal"
                            initial={reduce ? false : { opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-5%" }}
                            transition={{ duration: 0.7, ease: EASE, delay: i * 0.04 }}
                        >
                            <span className="ab-tools__name">{d.tool}</span>
                            <span className="ab-tools__use">{d.use}</span>
                        </motion.li>
                    ))}
                </ul>
            </section>

            {/* 6. Close */}
            <section className="ab-close" aria-labelledby="close-title">
                <Facets variant="band" accent="#e59500" tone="soft" />
                <div className="ab-wrap ab-close__grid">
                    <h2 id="close-title" className="ab-close__title">
                        {closing.title}
                    </h2>
                    <div className="ab-close__side">
                        <p>{closing.text}</p>
                        <div className="mt-8">
                            <Link href="/work" className="ab-btn ab-btn--solid group">
                                Play Side A
                                <MoveRight size={20} className="ab-btn__arrow" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}

function NameSection() {
    const ref = useRef<HTMLElement>(null);
    const reduce = useReduced();
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
    // The word rises from under the surface line as the section arrives.
    const rise = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["62%", "0%"]);
    const glow = useTransform(scrollYProgress, [0.6, 1], [0, 1]);

    return (
        <section ref={ref} className="ab-name" aria-labelledby="name-title">
            <div className="ab-wrap">
                <h2 id="name-title" className="ab-label">
                    The name
                </h2>
                <div className="ab-name__stage" aria-hidden="true">
                    <motion.span className="ab-name__word" style={{ y: rise }}>
                        {name.latin}
                    </motion.span>
                    <motion.span className="ab-name__surface" style={{ opacity: glow }} />
                </div>
                <div className="ab-name__grid">
                    <p className="ab-name__def">
                        <span lang="el" className="ab-name__greek">
                            {name.greek}
                        </span>{" "}
                        <span className="text-zinc-400">({name.latin}), Greek:</span> {name.gloss}.
                    </p>
                    <p className="ab-name__text">{name.text}</p>
                </div>
            </div>
        </section>
    );
}
