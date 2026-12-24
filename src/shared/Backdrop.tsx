"use client";

/* A faint grid, drifting particles and a soft light under the pointer. */
import { useEffect } from "react";

import { palette } from "./theme";
import { type Draw, useCanvas } from "./useCanvas";

const dots = Array.from({ length: 110 }, (_, i) => ({
    x: (i * 0.618034) % 1,
    y: (i * 0.754877) % 1,
    vx: Math.sin(i * 12.9) * 0.006,
    vy: Math.cos(i * 7.3) * 0.006,
}));
const pointer = { x: -999, y: -999 };

const draw: Draw = (ctx, w, h, t) => {
    if (pointer.x > -999) {
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 170);
        glow.addColorStop(0, `${palette.accent}0b`);
        glow.addColorStop(1, `${palette.accent}00`);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
    }
    const points = dots.slice(0, Math.min(60, Math.round((w * h) / 30000))).map((d) => ({
        x: ((((d.x + d.vx * t) % 1) + 1) % 1) * w,
        y: ((((d.y + d.vy * t) % 1) + 1) % 1) * h,
    }));
    ctx.fillStyle = palette.accent;
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1;
    const link = (a: { x: number; y: number }, b: { x: number; y: number }, reach: number) => {
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance > reach) return;
        ctx.globalAlpha = (1 - distance / reach) * 0.13;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
    };
    points.forEach((a, i) => {
        ctx.globalAlpha = 0.3;
        ctx.fillRect(a.x - 1, a.y - 1, 2, 2);
        for (let j = i + 1; j < points.length; j++) link(a, points[j], 120);
        link(a, pointer, 130);
    });
    ctx.globalAlpha = 1;
};

export default function Backdrop() {
    const ref = useCanvas(draw);
    useEffect(() => {
        const move = (e: PointerEvent) => Object.assign(pointer, { x: e.clientX, y: e.clientY });
        window.addEventListener("pointermove", move, { passive: true });
        return () => window.removeEventListener("pointermove", move);
    }, []);
    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
            <div className="absolute inset-0 bg-[linear-gradient(var(--border-color)_1px,transparent_1px),linear-gradient(90deg,var(--border-color)_1px,transparent_1px)] bg-[size:44px_44px] opacity-40" />
            <canvas ref={ref} className="absolute inset-0 size-full" />
        </div>
    );
}
