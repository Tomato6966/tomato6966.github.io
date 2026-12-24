"use client";

/* Generative strips between sections, drawn in the current theme's colours. */
import { palette } from "./theme";
import { type Draw, useCanvas } from "./useCanvas";

/** Dotted streamlines bending around two eddies. */
const flow: Draw = (ctx, w, h, t) => {
    const eyes = [
        { x: w * 0.28, y: h * 0.55, turn: 2.4 },
        { x: w * 0.76, y: h * 0.42, turn: -3.1 },
    ];
    ctx.fillStyle = palette.accent;
    for (let row = -4; row <= h / 11 + 4; row++) {
        for (let px = (row % 2) * 4; px < w; px += 8) {
            let x = px;
            let y = row * 11;
            let near = 0;
            for (const eye of eyes) {
                const dx = x - eye.x;
                const dy = y - eye.y;
                const pull = Math.exp(-Math.hypot(dx, dy) / 110);
                const angle = pull * (eye.turn + Math.sin(t * 0.4) * 0.5);
                x = eye.x + dx * Math.cos(angle) - dy * Math.sin(angle);
                y = eye.y + dx * Math.sin(angle) + dy * Math.cos(angle);
                near = Math.max(near, pull);
            }
            y += Math.sin(px / 90 + row * 0.35 + t * 0.6) * 3;
            ctx.globalAlpha = 0.35 + near * 0.65;
            ctx.fillRect(x, y, 1.5, 1.5);
        }
    }
    ctx.globalAlpha = 1;
};

/** A track playing: the played part lights up as the playhead moves across. */
const wave: Draw = (ctx, w, h, t) => {
    const head = ((t * 0.045 + 0.38) % 1) * w;
    ctx.fillStyle = palette.accent;
    for (let x = 3; x < w; x += 6) {
        const song = Math.abs(Math.sin(x * 0.021) * 0.55 + Math.sin(x * 0.057 + 1.7) * 0.3 + Math.sin(x * 0.19) * 0.15);
        const beat = x <= head ? 1 + Math.sin(t * 7 + x * 0.09) * 0.16 : 1;
        const size = Math.max(2, song * h * 0.78 * beat);
        ctx.globalAlpha = x <= head ? 0.9 : 0.24;
        ctx.fillRect(x, (h - size) / 2, 3, size);
    }
    ctx.globalAlpha = 0.8;
    ctx.fillRect(head, 6, 1, h - 12);
    ctx.globalAlpha = 1;
};

/** Squares settling on a grid, dense on one side and thinning out. */
const scatter: Draw = (ctx, w, h, t) => {
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.12;
    ctx.beginPath();
    for (let x = 0.5; x < w; x += 22) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
    }
    for (let y = 0.5; y < h; y += 22) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
    }
    ctx.stroke();
    const count = Math.round(w / 3);
    for (let i = 0; i < count; i++) {
        const spread = ((i * 0.618034) % 1) ** 1.8;
        const x = (spread * w + Math.sin(t * 0.5 + i) * 4) | 0;
        const y = ((i * 0.754877) % 1) * (h - 8) + Math.cos(t * 0.7 + i * 1.3) * 2;
        ctx.globalAlpha = 0.85 - spread * 0.6;
        ctx.strokeRect(x + 0.5, y + 0.5, 5, 5);
    }
    ctx.globalAlpha = 1;
};

const art = { flow, wave, scatter };

export default function Band({ variant, className = "h-32 sm:h-40" }: { variant: keyof typeof art; className?: string }) {
    const ref = useCanvas(art[variant]);
    return <canvas ref={ref} aria-hidden="true" className={`block w-full ${className}`} />;
}
