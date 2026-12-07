"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Check, Loader2 } from "lucide-react";
import Link from "next/link";
import { Facets } from "@/components/ui/Facets";
import {
    BUDGETS, CHECK_PROBLEMS, CONTACT_METHODS, EMPTY_ANSWERS, NEEDS, PROBLEMS, TIMELINES,
    isValidEmail, isValidPhone, needsPhone, type StartAnswers,
} from "@/lib/leadOptions";

type StepId = "goal" | "contact" | "needs" | "timing" | "last" | "where";
const PROJECT_STEPS: StepId[] = ["goal", "contact", "needs", "timing", "last"];
/** The free band site check: what's wrong, how to reach you, where to look */
const CHECK_STEPS: StepId[] = ["goal", "contact", "where"];
/** Progress is kept in this browser so a refresh or a closed tab doesn't lose it. */
const STORAGE_KEY = "anakupto-start-v1";
const STORAGE_DAYS = 14;

function contactErrors(a: StartAnswers) {
    return {
        name: !a.name.trim(),
        email: !isValidEmail(a.email),
        phone: (a.phone.trim() !== "" && !isValidPhone(a.phone)) || (needsPhone(a.contactMethod) && !a.phone.trim()),
    };
}

export default function StartProject() {
    const [step, setStep] = useState(1);
    const [answers, setAnswers] = useState<StartAnswers>(EMPTY_ANSWERS);
    const [trap, setTrap] = useState(""); // spam trap, see below
    const [showErrors, setShowErrors] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [restored, setRestored] = useState(false);
    const [done, setDone] = useState(false);
    const lead = useRef<{ leadId?: string; editKey?: string }>({});
    // The early save after the contact step; the final send waits for it so both end up as one request
    const pendingSave = useRef<Promise<void> | null>(null);
    const loaded = useRef(false);

    // Pick up where they left off in this browser
    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
            if (saved.savedAt && Date.now() - saved.savedAt < STORAGE_DAYS * 86400000 && saved.answers) {
                setAnswers({ ...EMPTY_ANSWERS, ...saved.answers });
                if (saved.step > 1 && saved.step <= (saved.answers.check ? CHECK_STEPS : PROJECT_STEPS).length) setStep(saved.step);
                lead.current = { leadId: saved.leadId, editKey: saved.editKey };
                setRestored(Boolean(saved.answers.problem || saved.answers.name));
            }
        } catch { /* storage blocked or corrupt: start fresh */ }
        // /start?check=1 (for outreach links) opens the free band site check
        if (new URLSearchParams(window.location.search).get("check") === "1") setAnswers((prev) => ({ ...prev, check: true }));
        loaded.current = true;
    }, []);

    useEffect(() => {
        if (!loaded.current || done) return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ answers, step, ...lead.current, savedAt: Date.now() }));
        } catch { /* private mode: the form still works */ }
    }, [answers, step, done]);

    // Each new step starts at the top (on phones the Next button is far down the page)
    const firstStep = useRef(true);
    useEffect(() => {
        if (firstStep.current) {
            firstStep.current = false;
            return;
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [step, done]);

    const set = <K extends keyof StartAnswers>(key: K, value: StartAnswers[K]) => setAnswers((prev) => ({ ...prev, [key]: value }));

    const toggleNeed = (need: string) =>
        setAnswers((prev) => {
            // "Not sure yet" and specific needs don't mix
            const rest = prev.needs.filter((n) => n !== need && (need === "Not sure yet" ? false : n !== "Not sure yet"));
            return { ...prev, needs: prev.needs.includes(need) ? prev.needs.filter((n) => n !== need) : [...rest, need] };
        });

    const addProblem = (text: string) => {
        if (answers.problem.includes(text)) return;
        set("problem", answers.problem.trim() ? `${answers.problem.trim()}. ${text}` : text);
    };

    const steps = answers.check ? CHECK_STEPS : PROJECT_STEPS;
    const totalSteps = steps.length;
    const current = steps[step - 1];

    const stepValid = (id: StepId | undefined) => {
        if (id === "goal") return answers.problem.trim().length >= 3;
        if (id === "contact") return !Object.values(contactErrors(answers)).some(Boolean);
        if (id === "needs") return answers.needs.length > 0;
        if (id === "where") return answers.musicLink.trim().length > 3;
        return true;
    };

    /** Switch between the full project form and the free site check, keeping everything typed so far. */
    const setCheck = (check: boolean) => {
        setShowErrors(false);
        set("check", check);
        // Past the contact step, the next step is "where" (check) or "needs" (project)
        if (step > 3) setStep(3);
    };
    const offerCheck = !answers.check && CHECK_PROBLEMS.some((p) => answers.problem.includes(p));

    const send = (stage: "partial" | "final") =>
        fetch("/api/lead", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...answers, stage, ...lead.current, website: trap }),
        });

    /** Saves the request so far. Never blocks the visitor; the final send covers any failure. */
    const savePartial = async () => {
        try {
            const res = await send("partial");
            const json = await res.json().catch(() => ({}));
            if (res.ok && json.leadId) {
                lead.current = { leadId: json.leadId, editKey: json.editKey ?? lead.current.editKey };
                // Store the keys right away, so finishing after a reload completes this same request
                const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
                localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...saved, ...lead.current, savedAt: Date.now() }));
            }
        } catch { /* offline: nothing lost */ }
    };

    const nextStep = () => {
        if (!stepValid(current)) {
            setShowErrors(true);
            return;
        }
        if (current === "contact") pendingSave.current = savePartial();
        setShowErrors(false);
        setStep((s) => s + 1);
    };
    const prevStep = () => {
        setShowErrors(false);
        setStep((s) => s - 1);
    };

    const startOver = () => {
        try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
        lead.current = {};
        setAnswers(EMPTY_ANSWERS);
        setStep(1);
        setRestored(false);
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        setError("");
        try {
            await pendingSave.current;
            const res = await send("final");
            const json = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(json.error || "Something went wrong.");
            try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
            setDone(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const errs = contactErrors(answers);
    const firstName = answers.name.trim().split(" ")[0] || "there";
    const replyBy = answers.contactMethod === "Text" ? "text you" : answers.contactMethod === "Phone call" ? "call you" : "email you";

    return (
        <main className="min-h-screen w-full bg-zinc-950 text-white flex flex-col relative overflow-hidden">
            <Facets variant="corner" accent="#3b82f6" tone="soft" className="fixed inset-0" />
            <header className="p-8 flex justify-between items-center bg-black/50 backdrop-blur-sm border-b border-white/5 sticky top-0 z-50">
                <Link href="/" className="text-xl font-bold tracking-tight">Anakupto</Link>
                {!done && <div className="text-sm text-zinc-500">{answers.check ? "Free site check · " : ""}Step {step} of {totalSteps}</div>}
            </header>

            <div className="flex-grow flex flex-col items-center justify-center p-4 md:p-8 relative z-10">
                <div className="w-full max-w-2xl">
                    {restored && !done && (
                        <p className="mb-8 text-sm text-zinc-400" role="status">
                            Welcome back, we kept your answers.{" "}
                            <button onClick={startOver} className="text-white underline underline-offset-4 hover:text-blue-400">Start over</button>
                        </p>
                    )}

                    {/* Spam trap: hidden from people, filled in by bots. The API drops any request that has it. */}
                    <div aria-hidden="true" className="absolute -left-[10000px] w-px h-px overflow-hidden">
                        <label htmlFor="website">Website</label>
                        <input id="website" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
                    </div>

                    <AnimatePresence mode="wait">
                        {!done && current === "goal" && (
                            <StepWrapper key="goal">
                                <h1 className="text-4xl md:text-5xl font-bold mb-6">What are you trying to solve?</h1>
                                <p className="text-xl text-zinc-400 mb-10">In your own words. A sentence or two is plenty.</p>
                                <p className="text-sm font-medium text-zinc-400 mb-3">Sound familiar? Tap any that fit.</p>
                                <div className="flex flex-wrap gap-2 mb-8">
                                    {PROBLEMS.map((p) => (
                                        <Chip key={p} label={p} selected={answers.problem.includes(p)} onClick={() => addProblem(p)} />
                                    ))}
                                </div>
                                <label htmlFor="problem" className="block text-sm font-medium text-zinc-400 mb-3">Tell us about it</label>
                                <textarea
                                    id="problem"
                                    value={answers.problem}
                                    onChange={(e) => set("problem", e.target.value)}
                                    rows={4}
                                    aria-invalid={showErrors && !stepValid("goal")}
                                    className="w-full bg-zinc-900/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-colors resize-none"
                                    placeholder="e.g. Our album drops in March and right now fans only have an Instagram link."
                                />
                                {showErrors && !stepValid("goal") && <FieldError>Tell us a little about what you need help with.</FieldError>}
                                {offerCheck && <CheckOffer onYes={() => setCheck(true)} />}
                                {answers.check && (
                                    <p className="mt-6 text-sm text-zinc-400">
                                        You&apos;re asking for a <span className="text-white">free band site check</span>: three quick steps.{" "}
                                        <button onClick={() => setCheck(false)} className="text-white underline underline-offset-4 hover:text-blue-400">Start a project instead</button>
                                    </p>
                                )}
                                <div className="mt-12 flex justify-end">
                                    <NextButton onClick={nextStep} />
                                </div>
                            </StepWrapper>
                        )}

                        {!done && current === "contact" && (
                            <StepWrapper key="contact">
                                <h1 className="text-4xl md:text-5xl font-bold mb-6">How do we reach you?</h1>
                                <p className="text-xl text-zinc-400 mb-10">So we can get back to you, even if you don&apos;t finish the rest. We never share your details.</p>
                                <div className="space-y-8">
                                    <InputGroup id="name" label="Your Name" value={answers.name} onChange={(v) => set("name", v)} placeholder="John Doe" autoComplete="name"
                                        error={showErrors && errs.name ? "Please enter your name." : ""} />
                                    <InputGroup id="email" label="Email you check most" type="email" value={answers.email} onChange={(v) => set("email", v)} placeholder="john@yourband.com" autoComplete="email"
                                        error={showErrors && errs.email ? (answers.email.trim() ? "That email looks incomplete. Please double-check it." : "Please enter your email.") : ""} />
                                    <div>
                                        <p className="text-sm font-medium text-zinc-400 ml-1 mb-3">Best way to reach you</p>
                                        <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Best way to reach you">
                                            {CONTACT_METHODS.map((m) => (
                                                <SelectableCard key={m} label={m} selected={answers.contactMethod === m} onClick={() => set("contactMethod", m)} compact role="radio" />
                                            ))}
                                        </div>
                                    </div>
                                    <InputGroup id="phone" label={needsPhone(answers.contactMethod) ? "Phone" : "Phone (Optional)"} type="tel" value={answers.phone} onChange={(v) => set("phone", v)} placeholder="(214) 555-0123" autoComplete="tel"
                                        error={showErrors && errs.phone ? (answers.phone.trim() ? "Please include the area code." : `Add a number so we can ${answers.contactMethod === "Text" ? "text" : "call"} you.`) : ""} />
                                    <InputGroup id="band" label="Band or Artist Name (Optional)" value={answers.band} onChange={(v) => set("band", v)} placeholder="The Midnight Tides" autoComplete="organization" />
                                </div>
                                <div className="mt-12 flex justify-between items-center">
                                    <BackButton onClick={prevStep} />
                                    <NextButton onClick={nextStep} />
                                </div>
                            </StepWrapper>
                        )}

                        {!done && current === "needs" && (
                            <StepWrapper key="needs">
                                <h1 className="text-4xl md:text-5xl font-bold mb-6">What do you need?</h1>
                                <p className="text-xl text-zinc-400 mb-10">Select all that apply. Not sure is a fine answer.</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4" role="group" aria-label="What you need">
                                    {NEEDS.map((need) => (
                                        <SelectableCard key={need} label={need} selected={answers.needs.includes(need)} onClick={() => toggleNeed(need)} role="checkbox" />
                                    ))}
                                </div>
                                {showErrors && !stepValid("needs") && <FieldError>Pick at least one, or &ldquo;Not sure yet&rdquo;.</FieldError>}
                                <p className="mt-8 text-sm text-zinc-400">
                                    Not ready for a new site?{" "}
                                    <button onClick={() => setCheck(true)} className="text-white underline underline-offset-4 hover:text-blue-400">Get a free band site check</button>
                                </p>
                                <div className="mt-12 flex justify-between items-center">
                                    <BackButton onClick={prevStep} />
                                    <NextButton onClick={nextStep} />
                                </div>
                            </StepWrapper>
                        )}

                        {!done && current === "timing" && (
                            <StepWrapper key="timing">
                                <h1 className="text-4xl md:text-5xl font-bold mb-6">Timing &amp; budget</h1>
                                <p className="text-xl text-zinc-400 mb-10">Rough answers are fine. The exact price comes after a free call.</p>
                                <div className="space-y-8">
                                    <div>
                                        <p className="block text-sm font-medium text-zinc-400 mb-3">When do you need it?</p>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3" role="radiogroup" aria-label="Timeline">
                                            {TIMELINES.map((t) => (
                                                <SelectableCard key={t} label={t} selected={answers.timeline === t} onClick={() => set("timeline", answers.timeline === t ? "" : t)} compact role="radio" />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                                        <div>
                                            <label htmlFor="eventDate" className="block text-sm font-medium text-zinc-400 mb-3">Release or show date? (Optional)</label>
                                            <input id="eventDate" type="date" value={answers.eventDate} onChange={(e) => set("eventDate", e.target.value)}
                                                className="w-full bg-zinc-900/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 [color-scheme:dark]" />
                                        </div>
                                        <div>
                                            <label htmlFor="eventWhat" className="block text-sm font-medium text-zinc-400 mb-3">What&apos;s happening then?</label>
                                            <input id="eventWhat" value={answers.eventWhat} onChange={(e) => set("eventWhat", e.target.value)} placeholder="e.g. Album release, tour kickoff"
                                                className="w-full bg-zinc-900/50 border border-white/10 rounded-xl p-4 text-white placeholder-zinc-600 focus:outline-none focus:border-blue-500" />
                                        </div>
                                    </div>
                                    <div>
                                        <p className="block text-sm font-medium text-zinc-400 mb-3">Rough Budget (USD)</p>
                                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 [&>*:last-child:nth-child(odd)]:col-span-2 md:[&>*:last-child:nth-child(odd)]:col-span-1" role="radiogroup" aria-label="Budget">
                                            {BUDGETS.map((b) => (
                                                <SelectableCard key={b} label={b} selected={answers.budget === b} onClick={() => set("budget", answers.budget === b ? "" : b)} compact role="radio" />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-12 flex justify-between items-center">
                                    <BackButton onClick={prevStep} />
                                    <NextButton onClick={nextStep} />
                                </div>
                            </StepWrapper>
                        )}

                        {!done && current === "where" && (
                            <StepWrapper key="where">
                                <h1 className="text-4xl md:text-5xl font-bold mb-6">Where should we look?</h1>
                                <p className="text-xl text-zinc-400 mb-10">
                                    We&apos;ll go through it and record a short video with the 3 fixes that matter most. You&apos;ll watch it in your own client portal, usually within 2 business days. Free, no strings.
                                </p>
                                <div className="space-y-8">
                                    <InputGroup id="musicLink" label="Your site, Linktree, EPK or Spotify page" type="url" value={answers.musicLink} onChange={(v) => set("musicLink", v)} placeholder="https://"
                                        error={showErrors && !stepValid("where") ? "Add a link so we know where to look." : ""} />
                                    <div>
                                        <label htmlFor="notes" className="block text-sm font-medium text-zinc-400 mb-3">Other pages to include? (Optional)</label>
                                        <textarea id="notes" value={answers.notes} onChange={(e) => set("notes", e.target.value)} rows={3}
                                            className="w-full bg-zinc-900/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-colors resize-none"
                                            placeholder="Instagram, Bandcamp, your EPK, one link per line" />
                                    </div>
                                </div>
                                {error && <p className="text-red-400 mt-8" role="alert">{error}</p>}
                                <p className="mt-8 text-sm text-zinc-400">
                                    Ready for a new site instead?{" "}
                                    <button onClick={() => setCheck(false)} className="text-white underline underline-offset-4 hover:text-blue-400">Switch to a project request</button>
                                </p>
                                <div className="mt-12 flex justify-between items-center">
                                    <BackButton onClick={prevStep} disabled={isSubmitting} />
                                    <SendButton onClick={() => (stepValid("where") ? handleSubmit() : setShowErrors(true))} sending={isSubmitting} label="Get my free check" />
                                </div>
                            </StepWrapper>
                        )}

                        {!done && current === "last" && (
                            <StepWrapper key="last">
                                <h1 className="text-4xl md:text-5xl font-bold mb-6">Last thing</h1>
                                <p className="text-xl text-zinc-400 mb-10">Both optional. Then send it and we&apos;ll {replyBy} within one business day.</p>
                                <div className="space-y-8">
                                    <InputGroup id="musicLink" label="Where can we hear your music?" type="url" value={answers.musicLink} onChange={(v) => set("musicLink", v)} placeholder="Spotify, Bandcamp, YouTube or your current site" />
                                    <div>
                                        <label htmlFor="notes" className="block text-sm font-medium text-zinc-400 mb-3">Anything else?</label>
                                        <textarea id="notes" value={answers.notes} onChange={(e) => set("notes", e.target.value)} rows={3}
                                            className="w-full bg-zinc-900/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-colors resize-none"
                                            placeholder="Artist sites you like, your genre, questions for us" />
                                    </div>
                                </div>
                                {error && <p className="text-red-400 mt-8" role="alert">{error}</p>}
                                <div className="mt-12 flex justify-between items-center">
                                    <BackButton onClick={prevStep} disabled={isSubmitting} />
                                    <SendButton onClick={handleSubmit} sending={isSubmitting} label="Send it" />
                                </div>
                            </StepWrapper>
                        )}

                        {done && (
                            <StepWrapper key="done">
                                <div className="text-center" role="status">
                                    <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-8 text-green-500">
                                        <Check size={40} />
                                    </div>
                                    <h1 className="text-4xl md:text-5xl font-bold mb-6">Got it, {firstName}!</h1>
                                    <p className="text-xl text-zinc-400 mb-4 max-w-md mx-auto">
                                        {answers.check
                                            ? "We'll record your band site check and email you a link to watch it, usually within 2 business days."
                                            : `We'll ${replyBy} within one business day to set up your free call.`}
                                    </p>
                                    <p className="text-zinc-500 mb-10 max-w-md mx-auto">Keep an eye on {answers.email} (and your spam folder, just in case).</p>
                                    <Link href="/" className="inline-block bg-white text-black font-bold py-4 px-8 rounded-full hover:bg-zinc-200 transition-all hover:scale-105">
                                        Back to Home
                                    </Link>
                                </div>
                            </StepWrapper>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </main>
    );
}

// Helper Components

function StepWrapper({ children }: { children: React.ReactNode }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 20, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: -20, filter: "blur(10px)" }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-full"
        >
            {children}
        </motion.div>
    );
}

function CheckOffer({ onYes }: { onYes: () => void }) {
    return (
        <div className="mt-8 rounded-xl border border-blue-500/30 bg-blue-500/10 p-5" role="status">
            <p className="text-white font-medium">Want a free band site check first?</p>
            <p className="mt-1 text-sm text-zinc-400">We&apos;ll look at your site, Linktree, EPK or Spotify and record a short video with the 3 fixes that matter most. Three quick steps.</p>
            <button onClick={onYes} className="mt-3 text-sm font-medium text-white underline underline-offset-4 hover:text-blue-400">Yes, check our pages</button>
        </div>
    );
}

function SendButton({ onClick, sending, label }: { onClick: () => void; sending: boolean; label: string }) {
    return (
        <button
            className="flex items-center gap-2 px-8 py-3 rounded-full font-bold bg-white text-black hover:bg-zinc-200 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={onClick}
            disabled={sending}
        >
            {sending ? (<><Loader2 size={18} className="animate-spin" /> Sending...</>) : (<>{label} <ArrowRight size={18} /></>)}
        </button>
    );
}

function FieldError({ children }: { children: React.ReactNode }) {
    return <p className="mt-3 text-sm text-red-400" role="alert">{children}</p>;
}

interface InputGroupProps {
    id: string;
    label: string;
    type?: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    autoComplete?: string;
    error?: string;
}

function InputGroup({ id, label, type = "text", value, onChange, placeholder, autoComplete, error }: InputGroupProps) {
    return (
        <div className="space-y-2">
            <label htmlFor={id} className="text-sm font-medium text-zinc-400 ml-1">{label}</label>
            <input
                id={id}
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                autoComplete={autoComplete}
                aria-invalid={error ? true : undefined}
                className={`w-full bg-transparent border-b py-3 px-1 text-2xl md:text-3xl font-light text-white placeholder-zinc-700 focus:outline-none transition-colors ${error ? "border-red-400" : "border-zinc-700 focus:border-white"}`}
            />
            {error && <FieldError>{error}</FieldError>}
        </div>
    );
}

function Chip({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
    return (
        <button
            type="button"
            aria-pressed={selected}
            onClick={onClick}
            className={`rounded-full border px-4 py-2 text-sm transition-all ${selected ? "bg-white text-black border-white" : "border-zinc-700 text-zinc-300 hover:border-zinc-500 hover:bg-zinc-900/50"}`}
        >
            {label}
        </button>
    );
}

interface SelectableCardProps {
    label: string;
    selected: boolean;
    onClick: () => void;
    compact?: boolean;
    role?: "radio" | "checkbox";
}

function SelectableCard({ label, selected, onClick, compact, role = "checkbox" }: SelectableCardProps) {
    return (
        <button
            type="button"
            role={role}
            aria-checked={selected}
            onClick={onClick}
            className={`cursor-pointer border rounded-xl flex items-center text-left transition-all duration-300 ${selected
                ? "bg-white text-black border-white"
                : "bg-transparent text-zinc-400 border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900/50"
                } ${compact ? "p-4 justify-center text-center text-sm font-medium" : "p-6 justify-between"}`}
        >
            <span className={compact ? "" : "text-lg font-medium"}>{label}</span>
            {!compact && selected && <Check size={20} />}
        </button>
    );
}

function NextButton({ onClick }: { onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className="flex items-center gap-2 px-8 py-3 rounded-full font-medium transition-all bg-blue-600 text-white hover:bg-blue-500 hover:pr-10"
        >
            Next <ArrowRight size={18} />
        </button>
    );
}

function BackButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className="flex items-center gap-2 px-6 py-3 text-zinc-500 hover:text-white transition-colors disabled:opacity-50"
        >
            <ArrowLeft size={18} /> Back
        </button>
    );
}
