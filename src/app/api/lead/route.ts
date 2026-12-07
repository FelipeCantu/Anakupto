import { Resend } from "resend";
import { NextResponse } from "next/server";
import {
    CONTACT_METHODS, NEEDS, SITE_CHECK, isValidEmail, isValidPhone, needsPhone, projectTypeFor, type StartAnswers,
} from "@/lib/leadOptions";

/**
 * The Start form sends its answers here. They go to Felipe's client portal
 * (felipecantujr.com/portal/admin/requests), tagged "Anakupto":
 *   stage "partial": right after the contact step, so a band that stops halfway isn't lost
 *   stage "final":   the finished form (completes the same request)
 * If the portal can't be reached, the answers are emailed instead, so nothing is dropped.
 *
 * Env: LEADS_API_KEY (same value as on felipecantujr.com), PORTAL_LEADS_URL (optional),
 * RESEND_API_KEY + CONTACT_EMAIL + RESEND_FROM for the email fallback.
 */
const PORTAL_LEADS_URL = process.env.PORTAL_LEADS_URL || "https://felipecantujr.com/api/portal/leads";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function clean(raw: Record<string, unknown>): StartAnswers {
    const check = raw.check === true;
    // The site check is its own request; project needs only apply to the full form
    const needs = check ? [SITE_CHECK] : Array.isArray(raw.needs) ? raw.needs.filter((n): n is string => typeof n === "string" && NEEDS.includes(n)) : [];
    const method = str(raw.contactMethod, 20);
    return {
        check,
        problem: str(raw.problem, 4000),
        name: str(raw.name, 120),
        email: str(raw.email, 200),
        phone: str(raw.phone, 40),
        contactMethod: CONTACT_METHODS.includes(method) ? method : "Email",
        band: str(raw.band, 160),
        needs,
        timeline: str(raw.timeline, 40),
        eventDate: /^\d{4}-\d{2}-\d{2}$/.test(str(raw.eventDate, 10)) ? str(raw.eventDate, 10) : "",
        eventWhat: str(raw.eventWhat, 300),
        budget: str(raw.budget, 40),
        musicLink: str(raw.musicLink, 300),
        notes: str(raw.notes, 2000),
    };
}

function problemWith(a: StartAnswers, partial: boolean) {
    if (a.problem.length < 3) return "Tell us a little about what you need help with.";
    if (!a.name) return "Please enter your name.";
    if (!isValidEmail(a.email)) return "Please check your email address.";
    if (a.phone && !isValidPhone(a.phone)) return "Please include the area code in your phone number.";
    if (needsPhone(a.contactMethod) && !a.phone) return "Add a phone number so we can text or call you.";
    if (a.check && !partial && !a.musicLink) return "Add a link to your site or page so we know where to look.";
    return null;
}

/** The portal's Get Started format. */
function toPortal(a: StartAnswers) {
    return {
        source: "anakupto",
        name: a.name,
        email: a.email,
        phone: a.phone,
        contactMethod: a.contactMethod,
        company: a.band,
        problem: a.problem,
        musicNeeds: a.needs,
        // Unfinished requests may not have picked anything yet
        projectType: a.needs.length ? projectTypeFor(a.needs) : "",
        timeline: a.timeline,
        deadline: a.eventDate,
        deadlineReason: a.eventWhat,
        budget: a.budget,
        currentWebsite: a.musicLink,
        additionalNotes: a.notes,
    };
}

const esc = (v: unknown) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

/** Backup route: email the answers straight to Felipe. */
async function emailFallback(a: StartAnswers, partial: boolean) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return false;
    const rows: [string, string][] = [
        ["Trying to solve", a.problem],
        ["Name", a.name],
        ["Email", a.email],
        ["Phone", a.phone],
        ["Best way to reach", a.contactMethod],
        ["Band / artist", a.band],
        ["Needs", a.needs.join(", ")],
        ["Check these pages", a.check ? a.musicLink : ""],
        ["Timeline", a.timeline],
        ["Date", [a.eventDate, a.eventWhat].filter(Boolean).join(" · ")],
        ["Budget", a.budget],
        ["Music / site", a.musicLink],
        ["Notes", a.notes],
    ];
    const html = `<h2>${partial ? "Unfinished" : "New"} Start form request</h2>
        <p>${partial ? "They gave their contact details but haven't finished the form yet." : ""} The portal couldn't be reached, so this came by email instead. Add it to the portal by hand if you follow up.</p>
        ${rows.filter(([, v]) => v).map(([k, v]) => `<p><strong>${esc(k)}:</strong> ${esc(v).replace(/\n/g, "<br>")}</p>`).join("")}`;
    const { error } = await new Resend(apiKey).emails.send({
        from: process.env.RESEND_FROM || "Anakupto <onboarding@resend.dev>",
        to: process.env.CONTACT_EMAIL || "hello@anakupto.com",
        replyTo: a.email,
        subject: `${partial ? "[Unfinished] " : ""}Anakupto ${a.check ? "band site check" : "request"} from ${a.name}${a.band ? ` (${a.band})` : ""}`,
        html,
    });
    if (error) console.error("[lead] fallback email failed", error);
    return !error;
}

export async function POST(request: Request) {
    let raw: Record<string, unknown>;
    try {
        raw = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    // Spam trap: the hidden "website" field is empty for people. Pretend success so bots move on.
    if (raw.website) return NextResponse.json({ ok: true });

    const partial = raw.stage === "partial";
    const answers = clean(raw);
    const problem = problemWith(answers, partial);
    if (problem) return NextResponse.json({ error: problem }, { status: 400 });

    const key = process.env.LEADS_API_KEY?.trim();
    if (key) {
        try {
            const res = await fetch(PORTAL_LEADS_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-leads-key": key,
                    "x-client-ip": request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "",
                },
                body: JSON.stringify({
                    ...toPortal(answers),
                    stage: partial ? "partial" : "final",
                    leadId: str(raw.leadId, 40) || undefined,
                    editKey: str(raw.editKey, 80) || undefined,
                }),
                signal: AbortSignal.timeout(8000),
            });
            const json = await res.json().catch(() => ({}));
            if (res.ok) return NextResponse.json({ ok: true, leadId: json.leadId, editKey: json.editKey });
            // The visitor can fix these; anything else falls through to email
            if (res.status === 400 || res.status === 429) return NextResponse.json({ error: json.error ?? "Please check your answers." }, { status: res.status });
            console.error("[lead] portal rejected", res.status, json);
        } catch (err) {
            console.error("[lead] portal unreachable", err);
        }
    } else {
        console.warn("[lead] LEADS_API_KEY is not set; emailing instead of saving to the portal");
    }

    if (await emailFallback(answers, partial)) return NextResponse.json({ ok: true });
    // An unfinished save that fails shouldn't stop the visitor; the final send tries again
    if (partial) return NextResponse.json({ ok: false });
    return NextResponse.json({ error: "Couldn't send right now. Please email hello@anakupto.com." }, { status: 502 });
}
