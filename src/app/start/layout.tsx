import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Start a project",
    description: "Tell Anakupto about your band, your release and your budget. You get a written quote and timeline before anything starts.",
    alternates: { canonical: "/start" },
};

export default function StartLayout({ children }: { children: React.ReactNode }) {
    return children;
}
