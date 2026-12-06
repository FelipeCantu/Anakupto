"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Reduced-motion preference that is safe to use during render: it is false on the server and on
 * the first client render (so hydration matches), then follows the visitor's setting.
 * MotionConfig reducedMotion="user" in SmoothScroll covers motion that already started.
 */
export function useReduced(): boolean {
    const pref = useReducedMotion();
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    return mounted ? !!pref : false;
}
