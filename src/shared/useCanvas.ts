"use client";

import { useEffect, useRef } from "react";

import { subscribeTheme } from "./theme";

export type Draw = (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => void;

export const reducedMotion = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const motionAllowed = () => !reducedMotion() && document.documentElement.dataset.animation !== "off";

/**
 * Animated canvas that only burns CPU while it is on screen: ~30 fps, DPR capped at 2.
 * With motion switched off it paints a single frame, and again when the theme changes.
 */
export function useCanvas(draw: Draw) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        let width = 0;
        let height = 0;
        let frame = 0;
        let last = 0;
        let time = 0;
        let visible = false;

        const paint = () => {
            ctx.clearRect(0, 0, width, height);
            draw(ctx, width, height, time);
        };
        const loop = (now: number) => {
            frame = requestAnimationFrame(loop);
            if (now - last < 32) return;
            time += Math.min(now - last, 64) / 1000;
            last = now;
            paint();
        };
        const start = () => {
            cancelAnimationFrame(frame);
            if (!width) return;
            paint();
            if (visible && motionAllowed()) frame = requestAnimationFrame(loop);
        };

        const resize = new ResizeObserver(() => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = canvas.clientWidth;
            height = canvas.clientHeight;
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            start();
        });
        const seen = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            start();
        });
        resize.observe(canvas);
        seen.observe(canvas);
        const unsubscribe = subscribeTheme(start);

        return () => {
            cancelAnimationFrame(frame);
            resize.disconnect();
            seen.disconnect();
            unsubscribe();
        };
    }, [draw]);

    return ref;
}
