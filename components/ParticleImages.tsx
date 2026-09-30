"use client";

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

type ParticleImageMode = "assemble" | "dissolve";

type ParticleImageHandle = {
  assemble: () => void;
  dissolve: () => void;
  setSpread: (value: number) => void;
  getMode: () => ParticleImageMode;
};

type ParticleImageProps = {
  src: string;
  /** Particle size in CSS pixels. Smaller = finer dust. */
  particleSize?: number;
  /** Tiles whose most opaque pixel is below this alpha (0-255) are dropped. */
  alphaThreshold?: number;
  /** How far (CSS px) particles drift when dissolved via the ref handle. */
  spread?: number;
  /** Cursor influence radius in CSS pixels. */
  repelRadius?: number;
  /** Strength of the cursor push. */
  repelForce?: number;
  initialMode?: ParticleImageMode;
  /** Gather the particles into the image each time it loads. */
  entrance?: boolean;
  maxWidth?: number;
  className?: string;
  style?: React.CSSProperties;
};

type Particle = {
  // home tile top-left, in canvas (device) pixels
  hx: number;
  hy: number;
  tw: number;
  th: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  // entrance start position and swirl
  sx: number;
  sy: number;
  delay: number;
  curve: number;
  // dissolve offset direction
  ox: number;
  oy: number;
  // per-particle variation so the scatter reads as dust, not a solid wave
  drag: number;
  mass: number;
  cj: number;
  sj: number;
  home: boolean;
};

const ENTRANCE_DURATION = 0.9; // seconds, per particle
const ENTRANCE_MAX_DELAY = 0.35; // seconds
const RETURN_EASE = 0.07; // fraction of remaining distance closed per 60fps frame

const ParticleImage = forwardRef<ParticleImageHandle, ParticleImageProps>(
  function ParticleImage(
    {
      src,
      particleSize = 2,
      alphaThreshold = 10,
      spread = 120,
      repelRadius = 55,
      repelForce = 2.5,
      initialMode = "assemble",
      entrance = true,
      maxWidth = 520,
      className,
      style,
    },
    ref,
  ) {
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const modeRef = useRef<ParticleImageMode>(initialMode);
    const spreadRef = useRef<number>(spread);
    const wakeRef = useRef<() => void>(() => {});
    const [aspect, setAspect] = useState<number | null>(null);
    const [ready, setReady] = useState(false);

    useImperativeHandle(
      ref,
      () => ({
        assemble: () => {
          modeRef.current = "assemble";
          wakeRef.current();
        },
        dissolve: () => {
          modeRef.current = "dissolve";
          wakeRef.current();
        },
        setSpread: (value: number) => {
          spreadRef.current = value;
          wakeRef.current();
        },
        getMode: () => modeRef.current,
      }),
      [],
    );

    useEffect(() => {
      const canvas = canvasRef.current;
      const wrapper = wrapperRef.current;
      if (!canvas || !wrapper) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      let disposed = false;
      let img: HTMLImageElement | null = null;
      let particles: Particle[] = [];
      let srcFrame: ImageData | null = null;
      let src32: Uint32Array | null = null;
      let frame: ImageData | null = null;
      let out32: Uint32Array | null = null;
      let bw = 0;
      let bh = 0;
      let dpr = 1;
      let raf = 0;
      let lastTime = 0;
      let entranceStart = -1;
      let entranceDone = !entrance || reduceMotion;
      const mouse = { x: 0, y: 0, vx: 0, vy: 0, active: false };

      const build = (cssWidth: number) => {
        if (!img) return;
        dpr = Math.min(window.devicePixelRatio || 1, 3);
        const nbw = Math.max(1, Math.round(cssWidth * dpr));
        const nbh = Math.max(
          1,
          Math.round((nbw * img.naturalHeight) / img.naturalWidth),
        );
        if (nbw === bw && nbh === bh) return;
        bw = nbw;
        bh = nbh;
        canvas.width = bw;
        canvas.height = bh;

        // Resample the source once, at exactly the resolution it is displayed at.
        const off = document.createElement("canvas");
        off.width = bw;
        off.height = bh;
        const octx = off.getContext("2d", { willReadFrequently: true });
        if (!octx) return;
        octx.imageSmoothingEnabled = true;
        octx.imageSmoothingQuality = "high";
        octx.drawImage(img, 0, 0, bw, bh);
        srcFrame = octx.getImageData(0, 0, bw, bh);
        src32 = new Uint32Array(srcFrame.data.buffer);
        frame = ctx.createImageData(bw, bh);
        out32 = new Uint32Array(frame.data.buffer);

        const data = srcFrame.data;
        const tile = Math.max(1, Math.round(particleSize * dpr));
        const maxDim = Math.max(bw, bh);
        const next: Particle[] = [];

        for (let ty = 0; ty < bh; ty += tile) {
          const th = Math.min(tile, bh - ty);
          for (let tx = 0; tx < bw; tx += tile) {
            const tw = Math.min(tile, bw - tx);

            let visible = false;
            for (let r = 0; r < th && !visible; r += 1) {
              const row = (ty + r) * bw + tx;
              for (let c = 0; c < tw; c += 1) {
                if (data[(row + c) * 4 + 3] >= alphaThreshold) {
                  visible = true;
                  break;
                }
              }
            }
            if (!visible) {
              // Drop faint pixels so the resting image matches the particle set.
              for (let r = 0; r < th; r += 1) {
                const row = (ty + r) * bw + tx;
                src32.fill(0, row, row + tw);
              }
              continue;
            }

            const angle = Math.random() * Math.PI * 2;
            const dist = (0.1 + Math.random() * 0.4) * maxDim;
            const dAngle = Math.random() * Math.PI * 2;
            const dRadius = 0.3 + Math.random() * 0.7;
            const jitter = (Math.random() - 0.5) * 1.2;
            const startAway = !entranceDone;

            next.push({
              hx: tx,
              hy: ty,
              tw,
              th,
              sx: tx + Math.cos(angle) * dist,
              sy: ty + Math.sin(angle) * dist,
              x: startAway ? tx + Math.cos(angle) * dist : tx,
              y: startAway ? ty + Math.sin(angle) * dist : ty,
              vx: 0,
              vy: 0,
              delay:
                Math.random() * ENTRANCE_MAX_DELAY * 0.7 +
                (ty / bh) * ENTRANCE_MAX_DELAY * 0.3,
              curve: (Math.random() - 0.5) * 0.5,
              ox: Math.cos(dAngle) * dRadius,
              oy: Math.sin(dAngle) * dRadius,
              drag: 0.86 + Math.random() * 0.07,
              mass: 0.55 + Math.random() * 0.9,
              cj: Math.cos(jitter),
              sj: Math.sin(jitter),
              home: !startAway,
            });
          }
        }
        particles = next;
      };

      const render = () => {
        if (!srcFrame || !src32 || !frame || !out32) return;

        let anyAway = false;
        for (let i = 0; i < particles.length; i += 1) {
          if (!particles[i].home) {
            anyAway = true;
            break;
          }
        }
        if (!anyAway) {
          // Everything is home: show the untouched, full-resolution image.
          ctx.putImageData(srcFrame, 0, 0);
          return;
        }

        out32.set(src32);

        // Punch holes where displaced particles used to be...
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          if (p.home) continue;
          for (let r = 0; r < p.th; r += 1) {
            const row = (p.hy + r) * bw + p.hx;
            out32.fill(0, row, row + p.tw);
          }
        }

        // ...then stamp each displaced particle's real pixels where it is now.
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          if (p.home) continue;
          const ix = Math.round(p.x);
          const iy = Math.round(p.y);
          if (ix >= bw || iy >= bh || ix + p.tw <= 0 || iy + p.th <= 0) {
            continue;
          }
          const c0 = Math.max(0, -ix);
          const c1 = Math.min(p.tw, bw - ix);
          const r0 = Math.max(0, -iy);
          const r1 = Math.min(p.th, bh - iy);
          for (let r = r0; r < r1; r += 1) {
            const srcRow = (p.hy + r) * bw + p.hx;
            const dstRow = (iy + r) * bw + ix;
            for (let c = c0; c < c1; c += 1) {
              const px = src32[srcRow + c];
              if (px !== 0) out32[dstRow + c] = px;
            }
          }
        }

        ctx.putImageData(frame, 0, 0);
      };

      const stepEntrance = (now: number) => {
        if (entranceStart < 0) entranceStart = now;
        const t = (now - entranceStart) / 1000;
        let all = true;
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const k = (t - p.delay) / ENTRANCE_DURATION;
          if (k >= 1) {
            p.x = p.hx;
            p.y = p.hy;
            p.home = true;
            continue;
          }
          all = false;
          const e = k <= 0 ? 0 : 1 - (1 - k) * (1 - k) * (1 - k);
          const dx = p.hx - p.sx;
          const dy = p.hy - p.sy;
          const swirl = Math.sin(e * Math.PI) * p.curve;
          p.x = p.sx + dx * e - dy * swirl;
          p.y = p.sy + dy * e + dx * swirl;
          p.home = false;
        }
        if (all) entranceDone = true;
        return !all;
      };

      const stepPhysics = (f: number) => {
        const mode = modeRef.current;
        const spreadPx = spreadRef.current * dpr;
        const radius = repelRadius * dpr;
        const radiusSq = radius * radius;
        const push = repelForce * dpr;
        const mouseDecay = Math.pow(0.7, f);
        mouse.vx *= mouseDecay;
        mouse.vy *= mouseDecay;

        let moving = false;
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const targetX = mode === "dissolve" ? p.hx + p.ox * spreadPx : p.hx;
          const targetY = mode === "dissolve" ? p.hy + p.oy * spreadPx : p.hy;

          if (mouse.active) {
            const dx = p.x + p.tw * 0.5 - mouse.x;
            const dy = p.y + p.th * 0.5 - mouse.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < radiusSq) {
              const dist = Math.sqrt(distSq) || 0.001;
              const falloff = 1 - dist / radius;
              const strength = falloff * falloff * push * p.mass * f;
              const nx = dx / dist;
              const ny = dy / dist;
              // Push outward (slightly off-axis per particle) and get swept
              // along with the cursor, like dust blown by a hand.
              p.vx +=
                (nx * p.cj - ny * p.sj) * strength +
                mouse.vx * falloff * 0.3 * p.mass;
              p.vy +=
                (ny * p.cj + nx * p.sj) * strength +
                mouse.vy * falloff * 0.3 * p.mass;
            }
          }

          if (
            p.vx === 0 &&
            p.vy === 0 &&
            p.x === targetX &&
            p.y === targetY
          ) {
            continue;
          }

          const speed = Math.abs(p.vx) + Math.abs(p.vy);
          // Flutter proportional to speed, so it dies out on its own.
          p.vx += (Math.random() - 0.5) * speed * 0.2;
          p.vy += (Math.random() - 0.5) * speed * 0.2;

          const drag = Math.pow(p.drag, f);
          p.vx *= drag;
          p.vy *= drag;
          p.x += p.vx * f;
          p.y += p.vy * f;

          // Position-based return (no spring), so particles never overshoot.
          // Fast-moving dust barely feels it; it drifts home once it slows.
          const ease =
            1 - Math.pow(1 - RETURN_EASE / (1 + (speed / dpr) * 0.25), f);
          p.x += (targetX - p.x) * ease;
          p.y += (targetY - p.y) * ease;

          if (
            Math.abs(targetX - p.x) < 0.3 &&
            Math.abs(targetY - p.y) < 0.3 &&
            speed < 0.05 * dpr
          ) {
            p.x = targetX;
            p.y = targetY;
            p.vx = 0;
            p.vy = 0;
          } else {
            moving = true;
          }
          p.home = p.x === p.hx && p.y === p.hy;
        }
        return moving;
      };

      const step = (now: number) => {
        raf = 0;
        if (disposed) return;
        const dtMs = lastTime ? Math.min(now - lastTime, 50) : 1000 / 60;
        lastTime = now;
        const f = dtMs / (1000 / 60);

        const moving = entranceDone ? stepPhysics(f) : stepEntrance(now);
        render();

        if (moving || mouse.active || !entranceDone) {
          raf = requestAnimationFrame(step);
        } else {
          lastTime = 0;
        }
      };

      const wake = () => {
        if (raf || disposed || !srcFrame) return;
        lastTime = 0;
        raf = requestAnimationFrame(step);
      };
      wakeRef.current = wake;

      const toCanvas = (clientX: number, clientY: number) => {
        const rect = canvas.getBoundingClientRect();
        return {
          x: ((clientX - rect.left) * bw) / rect.width,
          y: ((clientY - rect.top) * bh) / rect.height,
        };
      };

      const onPointerMove = (e: PointerEvent) => {
        const p = toCanvas(e.clientX, e.clientY);
        const maxV = 40 * dpr;
        if (mouse.active) {
          mouse.vx = Math.max(-maxV, Math.min(maxV, p.x - mouse.x));
          mouse.vy = Math.max(-maxV, Math.min(maxV, p.y - mouse.y));
        } else {
          mouse.vx = 0;
          mouse.vy = 0;
        }
        mouse.x = p.x;
        mouse.y = p.y;
        mouse.active = true;
        wake();
      };

      const onPointerEnd = (e: PointerEvent) => {
        if (e.type === "pointerup" && e.pointerType === "mouse") return;
        mouse.active = false;
      };

      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerdown", onPointerMove);
      canvas.addEventListener("pointerleave", onPointerEnd);
      canvas.addEventListener("pointerup", onPointerEnd);
      canvas.addEventListener("pointercancel", onPointerEnd);

      const resizeObserver = new ResizeObserver((entries) => {
        const width = entries[0]?.contentRect.width ?? 0;
        if (!width || !img) return;
        build(width);
        setReady(true);
        render();
        if (!entranceDone) wake();
      });

      const image = new Image();
      image.crossOrigin = "anonymous";
      image.decoding = "async";
      image.onload = () => {
        if (disposed) return;
        img = image;
        setAspect(image.naturalWidth / image.naturalHeight);
        resizeObserver.observe(wrapper);
      };
      image.src = src;

      return () => {
        disposed = true;
        wakeRef.current = () => {};
        if (raf) cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        image.onload = null;
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerdown", onPointerMove);
        canvas.removeEventListener("pointerleave", onPointerEnd);
        canvas.removeEventListener("pointerup", onPointerEnd);
        canvas.removeEventListener("pointercancel", onPointerEnd);
      };
    }, [
      src,
      particleSize,
      alphaThreshold,
      repelRadius,
      repelForce,
      entrance,
    ]);

    return (
      <div ref={wrapperRef} style={{ width: "100%", maxWidth }}>
        <canvas
          ref={canvasRef}
          className={className}
          style={{
            width: "100%",
            height: "auto",
            aspectRatio: aspect ?? 1,
            display: "block",
            touchAction: "none",
            cursor: "crosshair",
            opacity: ready ? 1 : 0,
            transition: "opacity 300ms ease-out",
            ...style,
          }}
        />
      </div>
    );
  },
);

export default ParticleImage;
