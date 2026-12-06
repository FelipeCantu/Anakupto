import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { listProjects } from "@/lib/projects";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const pages = [
        { path: "", priority: 1 },
        { path: "/work", priority: 0.9 },
        { path: "/about", priority: 0.8 },
        { path: "/start", priority: 0.8 },
        { path: "/privacy", priority: 0.2 },
        { path: "/terms", priority: 0.2 },
    ];
    const projects = await listProjects();
    return [
        ...pages.map((p) => ({ url: `${SITE_URL}${p.path}`, changeFrequency: "monthly" as const, priority: p.priority })),
        ...projects.map((p) => ({ url: `${SITE_URL}/work/${p.slug}`, changeFrequency: "yearly" as const, priority: 0.7 })),
    ];
}
