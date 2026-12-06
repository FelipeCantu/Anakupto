"use client";

import { useRef, useState } from "react";
import {
    AnimatePresence,
    motion,
    useAnimationFrame,
    useInView,
    useMotionValueEvent,
    useScroll,
    useTransform,
    type MotionValue,
} from "framer-motion";
import { session } from "@/data/about";
import { useReduced } from "@/lib/useReduced";

/**
 * "The session": the studio's process as a mixing desk.
 *
 * One driver: the scroll progress through this section. It pushes each channel's fader up in
 * turn, picks the step whose text is shown, and lights the active channel's meter. The meters
 * breathe at rest on the same frame loop. Phones and reduced motion get the steps as a plain
 * list with full faders and still meters.
 */

const SEGMENTS = 18;
const EASE = [0.16, 1, 0.3, 1] as const;

export function SessionConsole() {
    const reduce = useReduced();
    return (
        <section aria-labelledby="session-title" className="ab-session">
            <div className="ab-session__desktop" hidden={!!reduce} aria-hidden="true">
                {!reduce && <PinnedDesk />}
            </div>
            <div className={`ab-session__list ${reduce ? "is-forced" : ""}`}>
                <StaticSteps reduce={!!reduce} />
            </div>
        </section>
    );
}

function Heading({ id }: { id?: string }) {
    return (
        <div className="ab-session__head">
            <p className="ab-label">How a project runs</p>
            <h2 id={id} className="ab-h2">
                The session
            </h2>
        </div>
    );
}

function PinnedDesk() {
    const ref = useRef<HTMLDivElement>(null);
    const meterRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const levels = useRef<number[]>(session.map(() => 0.15));
    const [step, setStep] = useState(0);
    const onScreen = useInView(ref, { margin: "100px" });

    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
    const n = session.length;

    useMotionValueEvent(scrollYProgress, "change", (p) => {
        setStep(Math.min(n - 1, Math.max(0, Math.floor(p * n * 0.999))));
    });

    // Meters: the active channel plays, the others breathe.
    useAnimationFrame((t) => {
        if (!onScreen) return;
        const time = t / 1000;
        meterRefs.current.forEach((el, i) => {
            if (!el) return;
            const live = i === step;
            const target = live
                ? 0.55 + 0.3 * Math.sin(time * 6.3 + i) * Math.sin(time * 2.1 + i * 2) + 0.12 * Math.sin(time * 13 + i)
                : 0.12 + 0.06 * Math.sin(time * 1.2 + i * 1.3);
            levels.current[i] += (target - levels.current[i]) * (live ? 0.25 : 0.06);
            const lit = Math.round(Math.min(1, Math.max(0, levels.current[i])) * SEGMENTS);
            el.style.setProperty("--lit", String(lit));
        });
    });

    return (
        <div ref={ref} className="ab-desk" style={{ height: `${n * 85 + 60}vh` }}>
            <div className="ab-desk__stage">
                <div className="ab-desk__grid">
                    <div className="ab-desk__copy">
                        <Heading />
                        <div className="ab-desk__step">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={step}
                                    initial={{ opacity: 0, y: 28 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.5, ease: EASE }}
                                >
                                    <p className="ab-desk__n">
                                        Channel {step + 1} of {n} &middot; {session[step].detail}
                                    </p>
                                    <h3 className="ab-desk__title">{session[step].title}</h3>
                                    <p className="ab-desk__text">{session[step].text}</p>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    <div className="ab-board" aria-hidden="true">
                        {session.map((s, i) => (
                            <Channel
                                key={s.title}
                                index={i}
                                count={n}
                                label={s.title}
                                active={i === step}
                                progress={scrollYProgress}
                                meterRef={(el) => {
                                    meterRefs.current[i] = el;
                                }}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function Channel({
    index,
    count,
    label,
    active,
    progress,
    meterRef,
}: {
    index: number;
    count: number;
    label: string;
    active: boolean;
    progress: MotionValue<number>;
    meterRef: (el: HTMLSpanElement | null) => void;
}) {
    // Each fader travels from the bottom of its track to the top during its own stretch of scroll.
    const start = index / count;
    const end = (index + 0.8) / count;
    const travel = useTransform(progress, [start, end], ["0%", "-100%"], { clamp: true });

    return (
        <div className={`ab-ch ${active ? "is-active" : ""}`}>
            <span className="ab-ch__n">{String(index + 1).padStart(2, "0")}</span>
            <div className="ab-ch__body">
                <div className="ab-ch__track">
                    <span className="ab-ch__ticks" />
                    <motion.span className="ab-ch__rail" style={{ y: travel }}>
                        <span className="ab-ch__cap" />
                    </motion.span>
                </div>
                <span ref={meterRef} className="ab-ch__meter" style={{ ["--lit" as string]: 2 }}>
                    {Array.from({ length: SEGMENTS }, (_, s) => (
                        <span key={s} style={{ ["--s" as string]: s }} />
                    ))}
                </span>
            </div>
            <span className="ab-ch__label">{label}</span>
        </div>
    );
}

function StaticSteps({ reduce }: { reduce: boolean }) {
    return (
        <div className="mx-auto max-w-7xl px-6 md:px-8">
            <Heading id="session-title" />
            <ol className="ab-steps">
                {session.map((s, i) => (
                    <motion.li
                        key={s.title}
                        initial={reduce ? false : { opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-10%" }}
                        transition={{ duration: 0.8, ease: EASE, delay: 0.05 }}
                        className="ab-steps__item reveal"
                    >
                        <span className="ab-steps__n">{String(i + 1).padStart(2, "0")}</span>
                        <div>
                            <h3 className="ab-steps__title">{s.title}</h3>
                            <p className="ab-steps__detail">{s.detail}</p>
                            <p className="ab-steps__text">{s.text}</p>
                        </div>
                        <span className="ab-steps__fader" aria-hidden="true">
                            <span style={{ width: `${((i + 1) / session.length) * 100}%` }} />
                        </span>
                    </motion.li>
                ))}
            </ol>
        </div>
    );
}
