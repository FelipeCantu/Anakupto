"use client";

import { motion } from "framer-motion";
import { Music, Box, Ticket, Headphones, ShoppingBag, Newspaper } from "lucide-react";

const services = [
    {
        icon: <Music size={32} />,
        title: "Band & Artist Websites",
        description: "A home base you own: bio, photos, music, shows, merch and contact, designed around your sound instead of a template."
    },
    {
        icon: <Box size={32} />,
        title: "Release Worlds in 3D",
        description: "Album art turned into a scene fans can scroll through, built in Three.js and Blender, light enough for a phone."
    },
    {
        icon: <Ticket size={32} />,
        title: "Shows & Tour Dates",
        description: "A tour page that is easy to keep current, with ticket links on every date, so fans go from your post to a ticket in two taps."
    },
    {
        icon: <Headphones size={32} />,
        title: "Music & Video",
        description: "Spotify, Apple Music, Bandcamp and YouTube in one place, with players that load only when someone presses play."
    },
    {
        icon: <ShoppingBag size={32} />,
        title: "Merch Store",
        description: "Shirts, vinyl and bundles with secure checkout, on your own site instead of someone else's marketplace."
    },
    {
        icon: <Newspaper size={32} />,
        title: "Press Kit & Mailing List",
        description: "An electronic press kit for promoters, venues and blogs, plus a sign-up so the fans you reach are fans you keep."
    }
];

export function ServicesGrid() {
    return (
        <div id="services" className="max-w-7xl mx-auto px-4 md:px-8 py-24 relative z-20">
            <div className="text-center mb-16">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-4xl md:text-5xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-500"
                >
                    Everything a Band Needs
                </motion.h2>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                    className="text-xl text-zinc-400 max-w-2xl mx-auto"
                >
                    One site you own, built around your music. Take one piece or all six.
                </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {services.map((service, index) => (
                    <ServiceCard key={index} service={service} index={index} />
                ))}
            </div>
        </div>
    );
}

function ServiceCard({ service, index }: { service: (typeof services)[number], index: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -5 }}
            className="group relative p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/50 transition-colors backdrop-blur-sm overflow-hidden"
        >
            {/* Hover Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="relative z-10">
                <div className="mb-6 text-zinc-400 group-hover:text-blue-400 transition-colors">
                    {service.icon}
                </div>
                <h3 className="text-xl font-bold mb-4 text-white group-hover:text-blue-100 transition-colors">
                    {service.title}
                </h3>
                <p className="text-zinc-400 leading-relaxed group-hover:text-zinc-300 transition-colors">
                    {service.description}
                </p>
            </div>
        </motion.div>
    );
}
