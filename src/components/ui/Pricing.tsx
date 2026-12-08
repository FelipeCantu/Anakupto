"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Phone, FileText, RefreshCw, MoveRight } from "lucide-react";

// Same model as felipecantujr.com: no public price list. A free call, a clear written quote,
// then one simple monthly price for care.
const steps = [
    {
        icon: <Phone size={32} />,
        title: "Free Call",
        description: "Thirty minutes about your music, your fans and what the site has to do. No obligation.",
    },
    {
        icon: <FileText size={32} />,
        title: "Clear Quote",
        description: "A written price and timeline for the build. Nothing starts until you say yes.",
    },
    {
        icon: <RefreshCw size={32} />,
        title: "Monthly Care",
        description: "One simple monthly price for updates, backups, monitoring and small changes (new shows, a new single, new merch), plus your site's stats in your own portal: who's listening, where they're from, what they click.",
    },
];

export function Pricing() {
    return (
        <div id="pricing" className="max-w-7xl mx-auto w-full px-4 md:px-8 py-24 relative z-20">
            <div className="text-center mb-16">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-4xl md:text-5xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-500"
                >
                    What It Costs
                </motion.h2>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                    className="text-xl text-zinc-400 max-w-2xl mx-auto"
                >
                    Every band needs something different, so there is no price list. We start with a free call
                    to go over what you need, what it takes and what it costs.
                </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {steps.map((step, index) => (
                    <motion.div
                        key={step.title}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ y: -5 }}
                        className="group relative p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-[#e59500]/50 transition-colors backdrop-blur-sm overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-[#e59500]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-6">
                                <span className="text-zinc-400 group-hover:text-[#e59500] transition-colors">{step.icon}</span>
                                <span className="text-sm font-mono text-zinc-600">0{index + 1}</span>
                            </div>
                            <h3 className="text-xl font-bold mb-4 text-white">{step.title}</h3>
                            <p className="text-zinc-400 leading-relaxed group-hover:text-zinc-300 transition-colors">
                                {step.description}
                            </p>
                        </div>
                    </motion.div>
                ))}
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="flex flex-col sm:flex-row justify-center gap-4 mt-14"
            >
                <a
                    href="https://cal.com/j.r.-cantu-aoun4r"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group px-8 py-4 bg-white text-black rounded-full font-bold text-lg flex items-center justify-center gap-3 hover:bg-zinc-200 transition-all hover:scale-105 shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                >
                    Book a Free Call <MoveRight className="group-hover:translate-x-1 transition-transform" />
                </a>
                <Link
                    href="/start"
                    className="px-8 py-4 bg-transparent border border-white/20 text-white rounded-full font-medium text-lg flex items-center justify-center hover:bg-white/10 transition-all backdrop-blur-sm"
                >
                    Send a Project Brief
                </Link>
            </motion.div>
        </div>
    );
}
