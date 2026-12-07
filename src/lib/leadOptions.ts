// Answers for the Start form. Shared by the form (browser) and /api/lead (server).
// NEEDS must match MUSIC_NEEDS in felipecantujr.com (lib/portal/intake.ts), which
// keeps only answers it knows.

export const PROBLEMS = [
    "We don't have a real website",
    "Our site looks dated",
    "A release or tour is coming up",
    "Bookers and press need a press kit",
    "We want to sell merch",
    "Fans can't find our music in one place",
];

export const NEEDS = [
    "New band / artist website",
    "Redesign my current site",
    "Release or album page",
    "3D world for a record",
    "Merch store",
    "Press kit (EPK)",
    "Monthly care plan",
    "Not sure yet",
];

/** The free band site check: sent to the portal as this need (portal type "audit"). Not shown in the needs list. */
export const SITE_CHECK = "Free band site check";
/** Picking one of these suggests their current pages are the problem, so the form offers the free check. */
export const CHECK_PROBLEMS = ["Our site looks dated", "Fans can't find our music in one place", "Bookers and press need a press kit"];

export const CONTACT_METHODS = ["Email", "Text", "Phone call"];
export const TIMELINES = ["ASAP", "1–2 months", "3+ months", "Flexible"];
export const BUDGETS = ["Under $2k", "$2k – $5k", "$5k – $10k", "$10k+", "Not sure yet"];

const digits = (v: string) => v.replace(/\D/g, "");
export const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const isValidPhone = (v: string) => digits(v).length >= 10 && digits(v).length <= 15;
export const needsPhone = (method: string) => method === "Text" || method === "Phone call";

/** The closest portal project type (sets milestones and the client checklist when Felipe converts the lead). */
export function projectTypeFor(needs: string[]) {
    if (needs.includes(SITE_CHECK)) return "audit";
    if (needs.includes("New band / artist website")) return "website";
    if (needs.includes("Redesign my current site")) return "rebuild";
    if (needs.includes("Merch store")) return "ecommerce";
    if (needs.length && needs.every((n) => n === "Monthly care plan")) return "care";
    return needs.some((n) => n !== "Not sure yet") ? "website" : "other";
}

export interface StartAnswers {
    problem: string;
    name: string;
    email: string;
    phone: string;
    contactMethod: string;
    band: string;
    needs: string[];
    timeline: string;
    eventDate: string;
    eventWhat: string;
    budget: string;
    musicLink: string;
    notes: string;
    /** True for the free band site check (a shorter form). */
    check: boolean;
}

export const EMPTY_ANSWERS: StartAnswers = {
    problem: "", name: "", email: "", phone: "", contactMethod: "Email", band: "",
    needs: [], timeline: "", eventDate: "", eventWhat: "", budget: "", musicLink: "", notes: "", check: false,
};
