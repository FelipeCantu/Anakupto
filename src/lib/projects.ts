// One place the public pages get projects from. Reads Firestore (managed in /admin) and falls back
// to src/data/projects.ts when Firebase is not configured, empty or unreachable. New Meridian and
// Dizc always lead the list (built-in versions win over Firestore copies with the same slug).
import { getProjects, type Project } from "@/lib/firestore";
import { dizc, fallbackProjects, newMeridian } from "@/data/projects";

// Real work that always leads the list, even if it has not been added in /admin yet.
const pinned = [newMeridian, dizc];

export async function listProjects(limitCount?: number): Promise<Project[]> {
    let list: Project[] = [];
    try {
        list = await getProjects();
    } catch (error) {
        console.warn("Projects: Firestore unavailable, using the built-in list.", error);
    }
    if (list.length === 0) list = fallbackProjects;
    else list = [...pinned, ...list.filter((p) => !pinned.some((x) => x.slug === p.slug))];
    return limitCount ? list.slice(0, limitCount) : list;
}

export async function findProject(slug: string) {
    const all = await listProjects();
    return { project: all.find((p) => p.slug === slug) ?? null, all };
}
