import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Work",
    description: "Band websites, a music player and 3D concept studies by Anakupto, each with what it was built to do and how.",
    alternates: { canonical: "/work" },
};

export default function WorkLayout({ children }: { children: React.ReactNode }) {
    return children;
}
