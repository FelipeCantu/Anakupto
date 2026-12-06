"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { useReduced } from "@/lib/useReduced";
import { ArrowUpRight, MoveRight } from "lucide-react";
import type { Project } from "@/lib/firestore";
import { listProjects } from "@/lib/projects";
import { Facets } from "@/components/ui/Facets";
import { LevelStrip } from "@/components/ui/LevelStrip";
import { CoverFrame, splitCategory } from "@/components/ui/SelectedWork";

/**
 * Work index, "Side A" in full: every project as a track. The page is split down the middle.
 * Left: the project's details, pinned while you scroll. Right: its cover, level strip and
 * gallery. The track in the middle of the screen is the one playing.
 */

export default function WorkPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const reduce = useReduced();

  useEffect(() => {
    listProjects()
      .then(setProjects)
      .catch((error) => console.error("Error fetching projects:", error))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="relative z-20 min-h-screen overflow-x-clip pb-24 pt-32">
      <Facets variant="corner" accent="#e59500" tone="soft" className="absolute inset-x-0 top-0 h-[80vh]" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-8">
        {/* Header: title left, intro and track list right */}
        <header className="wi-head">
          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="wi-head__title"
          >
            Our
            <br />
            <span className="text-zinc-500">work</span>
          </motion.h1>

          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.25 }}
            className="wi-head__side"
          >
            <p className="mb-5 font-mono text-xs uppercase tracking-[0.3em] text-[#e59500]">
              Side A &middot; {loading ? "…" : `${projects.length} projects`}
            </p>
            <p className="text-lg leading-relaxed text-zinc-400 md:text-xl">
              Work for musicians first, a band website and a music player, then our own 3D concept studies:
              what a site can feel like when the music becomes a world.
            </p>

            {!loading && projects.length > 0 && (
              <nav aria-label="Projects on this page" className="mt-10">
                <ol className="wi-list">
                  {projects.map((p, i) => (
                    <li key={p.slug}>
                      <a href={`#${p.slug}`} className="wi-list__link group">
                        <span className="wi-list__n">A{i + 1}</span>
                        <span className="wi-list__title">{p.title}</span>
                        <span className="wi-list__sector">{splitCategory(p.category).sector}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </motion.div>
        </header>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#e59500] border-t-transparent" />
          </div>
        ) : projects.length === 0 ? (
          <p className="py-24 text-center text-lg text-zinc-400">No projects found.</p>
        ) : (
          <ol className="wi-rows" aria-label="Projects">
            {projects.map((p, i) => (
              <Track key={p.slug} project={p} index={i} />
            ))}
          </ol>
        )}
      </div>
    </main>
  );
}

function Track({ project: p, index: i }: { project: Project; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const [hover, setHover] = useState(false);
  // The track crossing the middle of the screen is the one playing.
  const centered = useInView(ref, { margin: "-45% 0px -45% 0px" });
  const active = hover || centered;
  const { kind, sector } = splitCategory(p.category);
  const gallery = p.gallery.slice(0, 2);
  const caseHref = `/work/${p.slug}`;

  return (
    <li ref={ref} id={p.slug} className={`wi-row ${active ? "is-active" : ""}`}>
      {/* Left half: metadata, pinned while the right half scrolls */}
      <div className="wi-meta">
        <div className="wi-meta__inner">
          <div className="mb-6 flex items-center gap-4">
            <span className="wi-meta__n">A{i + 1}</span>
            {kind && <span className="wi-meta__kind">{kind}</span>}
          </div>

          <h2 className="wi-meta__title">
            <Link href={caseHref} className="work-roll wi-roll" onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
              <span>{p.title}</span>
              <span aria-hidden="true" className="text-[#e59500]">
                {p.title}
              </span>
            </Link>
          </h2>

          <p className="mt-6 max-w-md text-lg leading-relaxed text-zinc-300">{p.description}</p>

          <dl className="wi-facts">
            <div>
              <dt>Sector</dt>
              <dd>{sector}</dd>
            </div>
            {p.type && (
              <div>
                <dt>Format</dt>
                <dd>{p.type}</dd>
              </div>
            )}
            {p.technologies.length > 0 && (
              <div className="wi-facts__wide">
                <dt>Built with</dt>
                <dd>{p.technologies.join(", ")}</dd>
              </div>
            )}
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href={caseHref} className="wi-cta group">
              Case study
              <MoveRight size={18} className="transition-transform duration-300 group-hover:translate-x-1.5 group-focus-visible:translate-x-1.5" />
            </Link>
            {p.link && (
              <a href={p.link} target="_blank" rel="noopener noreferrer" className="footer-draw group inline-flex items-center gap-1.5 text-zinc-300 hover:text-white focus-visible:text-white">
                Live site
                <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Right half: the work */}
      <div className="wi-media">
        <Link
          href={caseHref}
          className="work-card group block"
          tabIndex={-1}
          aria-hidden="true"
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
        >
          <div className="wi-cover">
            <CoverFrame project={p} priority={i === 0} sizes="(max-width: 767px) 100vw, 46vw" />
          </div>
        </Link>
        <LevelStrip seed={i + 3} active={active} className="mt-3" />

        {gallery.length > 0 && (
          <div className="wi-gallery">
            {gallery.map((src, g) => (
              <figure key={src} className="wi-gallery__item">
                <Image src={src} alt={`${p.title}, view ${g + 2}`} fill sizes="(max-width: 767px) 100vw, 46vw" className="object-cover" />
              </figure>
            ))}
          </div>
        )}
      </div>
    </li>
  );
}
