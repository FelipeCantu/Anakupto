import type { Project } from "@/lib/firestore";

// The project list the site shows when Firestore is not configured or empty.
// New Meridian (client band site) and Dizc (music player app) are always shown first, in that
// order (see src/lib/projects.ts), even when Firestore has projects. The rest are the studio's own 3D concept studies and stay labelled "Concept".

const sanity = (id: string, w: number) =>
    `https://cdn.sanity.io/images/pnm3puk3/production/${id}-1568x698.jpg?w=${w}&auto=format&q=80`;

export const newMeridian: Project = {
    id: "new-meridian",
    slug: "new-meridian",
    title: "New Meridian",
    category: "Client • Band Website",
    type: "3D band website",
    image: sanity("f2137af8ca71a157bbfe4cd72419aab32d9fc289", 1600),
    description: "A scroll-driven 3D website for a progressive post-hardcore band, built as one underwater scene.",
    color: "#2dd4bf",
    longDescription:
        "Instead of a standard band page, New Meridian is one continuous 3D scene. Scrolling carries the camera down through the abyss, and each part of the site (the band, the new record, tour dates, links) is a stop along the way.\n\nThe look comes from surreal underwater art: a cracked porcelain head crowned with blossoms, a swinging ship lantern, fireflies and reef fish, all modelled in Blender and tuned against that reference. Every model is Draco-compressed, so the head went from 11 MB to 1.45 MB and the scene still opens on a phone.",
    features: [
        "Scroll-driven camera through six scenes, with deep links like /#tour",
        "Cracked porcelain head, reef fish, lotus flowers and boulders modelled in Blender",
        "Fish that swim with a shader body wave, fireflies and a swinging lantern",
        "Tour dates, music and links as stops along the dive",
        "Phone layout with a full-screen menu",
    ],
    technologies: ["Next.js", "Three.js", "WebGL", "Blender", "TypeScript", "Vercel"],
    gallery: [
        sanity("de2fe31019e7a5193effda323b8c2a486d7dbbf9", 1400),
        sanity("41299ec7903d3f5624fe6bcbdd676f5a2df9dbfd", 1400),
        sanity("dc00b19a80320e566851230969e743e581be25ed", 1400),
    ],
    link: "https://new-meridian-cyan.vercel.app",
    order: 0,
    published: true,
};

export const dizc: Project = {
    id: "dizc",
    slug: "dizc",
    title: "Dizc",
    category: "Product • Music Player",
    type: "Desktop music player",
    image: "https://cdn.sanity.io/images/pnm3puk3/production/334e1568b507ceab777a0e4333acf0b90276de43-1909x901.png?w=1600&auto=format&q=80",
    description: "A desktop music player for people who take their local music library seriously.",
    color: "#a78bfa",
    longDescription:
        "Dizc is a desktop music player for people who want to own and manage their local music files, built to make a local library feel as premium as the music in it.\n\nMost local music players haven't changed in years: they're crowded with features nobody uses, run on dated interfaces, or miss the small details that make an app feel finished. Dizc is the opposite, a clean, focused player that stays out of the way. The dark palette is easy on the eyes in long sessions, the type is chosen to read at a glance, and the controls sit where your hand already is, with nothing hidden in a menu unless it has to be.",
    features: [
        "Playback for common audio formats",
        "Dark interface made for low-light listening",
        "Library organized by artist, album and genre",
        "Smooth seek bar and volume controls",
        "Album artwork in a clean, immersive layout",
        "Windows download and a web player",
    ],
    technologies: [],
    gallery: [],
    link: "https://ghost-audio.vercel.app/",
    order: 1,
    published: true,
};

const concept = (p: Omit<Project, "published" | "longDescription" | "features" | "technologies" | "gallery"> & Partial<Project>): Project => ({
    longDescription: "",
    features: [],
    technologies: [],
    gallery: [],
    published: true,
    ...p,
});

export const fallbackProjects: Project[] = [
    newMeridian,
    dizc,
    concept({
        id: "luminous-forms",
        slug: "luminous-forms",
        title: "Luminous Forms",
        category: "Concept • Virtual Gallery",
        type: "Web Experience",
        image: "/projects/gallery.png",
        description: "Digital art exhibition space featuring procedurally generated sculptures.",
        color: "#ff0055",
        technologies: ["Three.js", "React", "GLSL shaders", "WebGL 2"],
        order: 2,
    }),
    concept({
        id: "neo-tokyo-net",
        slug: "neo-tokyo-net",
        title: "Neo-Tokyo Net",
        category: "Concept • Immersive Cityscape",
        type: "Web Experience",
        image: "/projects/cyberpunk.png",
        description: "A fully explorable 3D city interface for a decentralized network.",
        color: "#00f0ff",
        technologies: ["Three.js", "React Three Fiber", "Blender"],
        order: 3,
    }),
    concept({
        id: "aura-x-configurator",
        slug: "aura-x-configurator",
        title: "Aura X Configurator",
        category: "Concept • E-Commerce",
        type: "Web Experience",
        image: "/projects/ecommerce.png",
        description: "Real-time 3D product customization with physics-based materials.",
        color: "#ffffff",
        technologies: ["Three.js", "React Three Fiber", "glTF"],
        order: 4,
    }),
    concept({
        id: "gaia-visualizer",
        slug: "gaia-visualizer",
        title: "Gaia Visualizer",
        category: "Concept • Data Visualization",
        type: "Web Experience",
        image: "/projects/globe.png",
        description: "Global climate data visualized in an interactive WebGL globe.",
        color: "#00ff88",
        technologies: ["Three.js", "D3.js", "WebGL"],
        order: 5,
    }),
    concept({
        id: "archviz-studio",
        slug: "archviz-studio",
        title: "Archviz Studio",
        category: "Concept • Real Estate",
        type: "Web Experience",
        image: "/projects/archviz.png",
        description: "Photorealistic architectural walkthroughs directly in the browser.",
        color: "#fbbf24",
        technologies: ["Three.js", "React Three Fiber", "WebXR"],
        order: 6,
    }),
    concept({
        id: "luxe-motorsports",
        slug: "luxe-motorsports",
        title: "Luxe Motorsports",
        category: "Concept • Automotive",
        type: "Web Experience",
        image: "/projects/automotive.png",
        description: "High-fidelity car configurator with cinematic studio lighting.",
        color: "#94a3b8",
        technologies: ["Three.js", "React Three Fiber", "PBR materials"],
        order: 7,
    }),
];
