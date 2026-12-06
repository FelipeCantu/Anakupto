import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "About",
    description:
        "Anakupto is a small studio run by Felipe Cantu Jr, building websites for bands and musicians. How a project runs and the tools behind it.",
    alternates: { canonical: "/about" },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
    return children;
}
