import type { Metadata } from "next";
import { listProjects } from "@/lib/projects";
import { fallbackProjects } from "@/data/projects";
import { ProjectView } from "./ProjectView";

type Params = { params: Promise<{ slug: string }> };

// Built-in projects are prerendered; projects added later in /admin render on demand.
export function generateStaticParams() {
  return fallbackProjects.map((p) => ({ slug: p.slug }));
}

async function load(slug: string) {
  const all = await listProjects();
  return { project: all.find((p) => p.slug === slug) ?? null, all };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { project } = await load(slug);
  if (!project) return { title: "Project", alternates: { canonical: `/work/${slug}` } };
  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: `${project.title} | Anakupto`,
      description: project.description,
      url: `/work/${project.slug}`,
      images: [{ url: project.image, alt: project.title }],
    },
    twitter: { card: "summary_large_image", images: [project.image] },
  };
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const { project, all } = await load(slug);
  return <ProjectView slug={slug} initialProject={project} initialAll={all} />;
}
