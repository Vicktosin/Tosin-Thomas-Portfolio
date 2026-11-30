"use client";

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { preload } from "react-dom";
import { getImageProps } from "next/image";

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
  /** Extra room (CSS px) around the image that particles can fly into. */
  bleed?: number;
  /**
   * 0-1. Loosens the resting image: some particles sit a pixel off and some
   * shrink, so tiny gaps show it is made of particles. 0 = the exact image.
   */
  grain?: number;
  /**
   * 0-1. Particles along the silhouette rest scattered outward, with a few
   * strays floating beyond it, so the outline looks dusty.
   */
  edgeDust?: number;
  /** 0-1. Fraction of particles that drift gently at rest. Keeps animating. */
  shimmer?: number;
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
  // resting top-left (home + grain/edge-dust offset) and drawn size
  rx: number;
  ry: number;
  dw: number;
  dh: number;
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
  // shimmer: drifts around its resting spot on two slow sine waves
  shimmer: boolean;
  shAmp: number;
  shFx: number;
  shFy: number;
  shPx: number;
  shPy: number;
  // at its resting spot, so it is already part of the base frame
  home: boolean;
};

const ENTRANCE_DURATION = 2; // seconds, per particle
const ENTRANCE_MAX_DELAY = 0.4; // seconds
const RETURN_EASE = 0.07; // fraction of remaining distance closed per 60fps frame
const EDGE_DEPTH = 10; // CSS px inside the silhouette that edge dust affects
const EDGE_MAX_DRIFT = 24; // CSS px the furthest edge strays rest from home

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
      bleed = 140,
      grain = 0,
      edgeDust = 0,
      shimmer = 0,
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

    // Serve a resized WebP from the Next image optimizer instead of the raw
    // PNG, and start fetching it with the HTML rather than after hydration.
    const imageSizes = `(max-width: ${maxWidth}px) 100vw, ${maxWidth}px`;
    const {
      props: { src: imageSrc, srcSet: imageSrcSet },
    } = getImageProps({
      src,
      alt: "",
      fill: true,
      sizes: imageSizes,
      quality: 90,
    });
    preload(imageSrc, {
      as: "image",
      imageSrcSet,
      imageSizes,
      fetchPriority: "high",
    });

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
      // the resting look (after grain / edge dust), minus shimmer particles
      let baseFrame: ImageData | null = null;
      let base32: Uint32Array | null = null;
      let hasShimmer = false;
      let inView = true;
      let frame: ImageData | null = null;
      let out32: Uint32Array | null = null;
      let bw = 0;
      let bh = 0;
      let dpr = 1;
      // ellipse (canvas px) that keeps dust away from the canvas' square edges
      let ecx = 0;
      let ecy = 0;
      let erx = 1;
      let ery = 1;
      let raf = 0;
      let lastTime = 0;
      let entranceStart = -1;
      let entranceDone = !entrance || reduceMotion;
      const mouse = { x: 0, y: 0, vx: 0, vy: 0, active: false };

      const build = (cssWidth: number) => {
        if (!img) return;
        dpr = Math.min(window.devicePixelRatio || 1, 3);
        const iw = Math.max(1, Math.round(cssWidth * dpr));
        const ih = Math.max(
          1,
          Math.round((iw * img.naturalHeight) / img.naturalWidth),
        );
        const pad = Math.round(bleed * dpr);
        if (iw + pad * 2 === bw && ih + pad * 2 === bh) return;
        bw = iw + pad * 2;
        bh = ih + pad * 2;
        canvas.width = bw;
        canvas.height = bh;
        ecx = bw / 2;
        ecy = bh / 2;
        erx = bw / 2;
        ery = bh / 2;

        // Resample the source once, at exactly the resolution it is displayed at.
        const off = document.createElement("canvas");
        off.width = bw;
        off.height = bh;
        const octx = off.getContext("2d", { willReadFrequently: true });
        if (!octx) return;
        octx.imageSmoothingEnabled = true;
        octx.imageSmoothingQuality = "high";
        octx.drawImage(img, pad, pad, iw, ih);
        srcFrame = octx.getImageData(0, 0, bw, bh);
        src32 = new Uint32Array(srcFrame.data.buffer);
        frame = ctx.createImageData(bw, bh);
        out32 = new Uint32Array(frame.data.buffer);

        const data = srcFrame.data;
        const tile = Math.max(1, Math.round(particleSize * dpr));
        const maxDim = Math.max(iw, ih);
        const cols = Math.ceil(iw / tile);
        const rows = Math.ceil(ih / tile);

        // Which tiles have visible pixels; drop faint ones from the source so
        // the resting image matches the particle set.
        const visible = new Uint8Array(cols * rows);
        for (let gy = 0; gy < rows; gy += 1) {
          const ty = pad + gy * tile;
          const th = Math.min(tile, pad + ih - ty);
          for (let gx = 0; gx < cols; gx += 1) {
            const tx = pad + gx * tile;
            const tw = Math.min(tile, pad + iw - tx);
            let on = false;
            for (let r = 0; r < th && !on; r += 1) {
              const row = (ty + r) * bw + tx;
              for (let c = 0; c < tw; c += 1) {
                if (data[(row + c) * 4 + 3] >= alphaThreshold) {
                  on = true;
                  break;
                }
              }
            }
            if (on) {
              visible[gy * cols + gx] = 1;
            } else {
              for (let r = 0; r < th; r += 1) {
                const row = (ty + r) * bw + tx;
                src32.fill(0, row, row + tw);
              }
            }
          }
        }

        // Distance (in tiles) from each visible tile to the nearest empty one,
        // treating everything outside the image as empty. Two-pass chamfer.
        const edgeDist = new Float32Array(cols * rows);
        if (edgeDust > 0) {
          const at = (gx: number, gy: number) =>
            gx < 0 || gy < 0 || gx >= cols || gy >= rows
              ? 0
              : edgeDist[gy * cols + gx];
          for (let i = 0; i < edgeDist.length; i += 1) {
            edgeDist[i] = visible[i] ? 1e9 : 0;
          }
          for (let gy = 0; gy < rows; gy += 1) {
            for (let gx = 0; gx < cols; gx += 1) {
              const i = gy * cols + gx;
              if (!visible[i]) continue;
              edgeDist[i] = Math.min(
                edgeDist[i],
                at(gx - 1, gy) + 1,
                at(gx, gy - 1) + 1,
                at(gx - 1, gy - 1) + 1.414,
                at(gx + 1, gy - 1) + 1.414,
              );
            }
          }
          for (let gy = rows - 1; gy >= 0; gy -= 1) {
            for (let gx = cols - 1; gx >= 0; gx -= 1) {
              const i = gy * cols + gx;
              if (!visible[i]) continue;
              edgeDist[i] = Math.min(
                edgeDist[i],
                at(gx + 1, gy) + 1,
                at(gx, gy + 1) + 1,
                at(gx + 1, gy + 1) + 1.414,
                at(gx - 1, gy + 1) + 1.414,
              );
            }
          }
        }
        const edgeDepth = Math.max(1, (EDGE_DEPTH * dpr) / tile);
        const grainStep = Math.max(1, Math.round(dpr * 0.75));
        const grainGap = Math.max(1, Math.round(tile * 0.34));
        const shimmerOn = shimmer > 0 && !reduceMotion;
        const next: Particle[] = [];

        for (let gy = 0; gy < rows; gy += 1) {
          for (let gx = 0; gx < cols; gx += 1) {
            if (!visible[gy * cols + gx]) continue;
            const tx = pad + gx * tile;
            const ty = pad + gy * tile;
            const tw = Math.min(tile, pad + iw - tx);
            const th = Math.min(tile, pad + ih - ty);

            // Resting offset and size: grain nudges and shrinks particles by a
            // pixel or so; edge dust pushes outline particles outward.
            let offX = 0;
            let offY = 0;
            let dw = tw;
            let dh = th;
            if (grain > 0 && Math.random() < grain) {
              offX = (Math.floor(Math.random() * 3) - 1) * grainStep;
              offY = (Math.floor(Math.random() * 3) - 1) * grainStep;
            }
            if (grain > 0 && Math.random() < grain) {
              dw = Math.max(1, tw - grainGap);
              dh = Math.max(1, th - grainGap);
            }
            if (edgeDust > 0) {
              const d = edgeDist[gy * cols + gx];
              const closeness = 1 - (d - 1) / edgeDepth;
              if (closeness > 0 && Math.random() < edgeDust * closeness) {
                const at = (x: number, y: number) =>
                  x < 0 || y < 0 || x >= cols || y >= rows
                    ? 0
                    : edgeDist[y * cols + x];
                // Downhill on the distance field points out of the silhouette.
                let nx = at(gx - 1, gy) - at(gx + 1, gy);
                let ny = at(gx, gy - 1) - at(gx, gy + 1);
                const len = Math.hypot(nx, ny);
                if (len > 0) {
                  nx /= len;
                  ny /= len;
                } else {
                  const a = Math.random() * Math.PI * 2;
                  nx = Math.cos(a);
                  ny = Math.sin(a);
                }
                const turn = (Math.random() - 0.5) * 1.2;
                const dirX = nx * Math.cos(turn) - ny * Math.sin(turn);
                const dirY = ny * Math.cos(turn) + nx * Math.sin(turn);
                // Mostly small hops, with the odd stray drifting further out.
                const r = Math.random();
                const drift =
                  (1 + r * r * r * (EDGE_MAX_DRIFT - 1)) *
                  dpr *
                  closeness *
                  (0.5 + edgeDust * 0.5);
                offX += dirX * drift;
                offY += dirY * drift;
              }
            }
            const rx = Math.min(bw - dw, Math.max(0, Math.round(tx + offX)));
            const ry = Math.min(bh - dh, Math.max(0, Math.round(ty + offY)));

            const angle = Math.random() * Math.PI * 2;
            const dist = (0.1 + Math.random() * 0.4) * maxDim;
            let sx = rx + Math.cos(angle) * dist;
            let sy = ry + Math.sin(angle) * dist;
            // Keep the starting cloud round: pull strays back inside the ellipse.
            const er = Math.hypot((sx - ecx) / erx, (sy - ecy) / ery);
            if (er > 0.95) {
              const k = (0.7 + Math.random() * 0.25) / er;
              sx = ecx + (sx - ecx) * k;
              sy = ecy + (sy - ecy) * k;
            }
            const dAngle = Math.random() * Math.PI * 2;
            const dRadius = 0.3 + Math.random() * 0.7;
            const jitter = (Math.random() - 0.5) * 1.2;
            const startAway = !entranceDone;
            const isShimmer = shimmerOn && Math.random() < shimmer;

            next.push({
              hx: tx,
              hy: ty,
              tw,
              th,
              rx,
              ry,
              dw,
              dh,
              sx,
              sy,
              x: startAway ? sx : rx,
              y: startAway ? sy : ry,
              vx: 0,
              vy: 0,
              delay:
                Math.random() * ENTRANCE_MAX_DELAY * 0.7 +
                ((ty - pad) / ih) * ENTRANCE_MAX_DELAY * 0.3,
              curve: (Math.random() - 0.5) * 0.5,
              ox: Math.cos(dAngle) * dRadius,
              oy: Math.sin(dAngle) * dRadius,
              drag: 0.86 + Math.random() * 0.07,
              mass: 0.55 + Math.random() * 0.9,
              cj: Math.cos(jitter),
              sj: Math.sin(jitter),
              shimmer: isShimmer,
              shAmp: (0.8 + Math.random() * 1.6) * dpr,
              shFx: 0.6 + Math.random() * 1.2,
              shFy: 0.6 + Math.random() * 1.2,
              shPx: Math.random() * Math.PI * 2,
              shPy: Math.random() * Math.PI * 2,
              home: !startAway && !isShimmer,
            });
          }
        }
        hasShimmer = next.some((p) => p.shimmer);

        // Bake the resting look once. Shimmer particles are always drawn live.
        baseFrame = ctx.createImageData(bw, bh);
        base32 = new Uint32Array(baseFrame.data.buffer);
        for (let i = 0; i < next.length; i += 1) {
          const p = next[i];
          if (!p.shimmer) stamp(base32, src32, p, p.rx, p.ry);
        }
        particles = next;
      };

      // Copy a particle's own source pixels to (x, y) in `dst`, clipped.
      function stamp(
        dst: Uint32Array,
        source: Uint32Array,
        p: Particle,
        x: number,
        y: number,
      ) {
        const ix = Math.round(x);
        const iy = Math.round(y);
        if (ix >= bw || iy >= bh || ix + p.dw <= 0 || iy + p.dh <= 0) return;
        const c0 = Math.max(0, -ix);
        const c1 = Math.min(p.dw, bw - ix);
        const r0 = Math.max(0, -iy);
        const r1 = Math.min(p.dh, bh - iy);
        for (let r = r0; r < r1; r += 1) {
          const srcRow = (p.hy + r) * bw + p.hx;
          const dstRow = (iy + r) * bw + ix;
          for (let c = c0; c < c1; c += 1) {
            const px = source[srcRow + c];
            if (px !== 0) dst[dstRow + c] = px;
          }
        }
      }

      const render = () => {
        if (!baseFrame || !base32 || !src32 || !frame || !out32) return;

        let anyAway = false;
        for (let i = 0; i < particles.length; i += 1) {
          if (!particles[i].home) {
            anyAway = true;
            break;
          }
        }
        if (!anyAway) {
          // Everything is at rest: show the baked resting image as-is.
          ctx.putImageData(baseFrame, 0, 0);
          return;
        }

        out32.set(base32);

        // Punch holes where displaced particles rest...
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          if (p.home || p.shimmer) continue;
          for (let r = 0; r < p.dh; r += 1) {
            const row = (p.ry + r) * bw + p.rx;
            out32.fill(0, row, row + p.dw);
          }
        }

        // ...then stamp each displaced particle's real pixels where it is now.
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          if (!p.home) stamp(out32, src32, p, p.x, p.y);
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
            p.x = p.rx;
            p.y = p.ry;
            p.home = !p.shimmer;
            continue;
          }
          all = false;
          // easeOutCubic: gathers right away, then settles in softly.
          const e = k <= 0 ? 0 : 1 - (1 - k) * (1 - k) * (1 - k);
          const dx = p.rx - p.sx;
          const dy = p.ry - p.sy;
          const swirl = Math.sin(e * Math.PI) * p.curve;
          p.x = p.sx + dx * e - dy * swirl;
          p.y = p.sy + dy * e + dx * swirl;
          p.home = false;
        }
        if (all) entranceDone = true;
        return !all;
      };

      const stepPhysics = (f: number, now: number) => {
        const mode = modeRef.current;
        const t = now / 1000;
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
          let targetX = p.rx;
          let targetY = p.ry;
          if (mode === "dissolve") {
            targetX += p.ox * spreadPx;
            targetY += p.oy * spreadPx;
          } else if (p.shimmer) {
            targetX += Math.sin(t * p.shFx + p.shPx) * p.shAmp;
            targetY += Math.sin(t * p.shFy + p.shPy) * p.shAmp;
          }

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

          // Dust nearing the edge of the canvas slows right down, so it
          // thins out softly instead of being cut off by a straight edge.
          const er = Math.hypot((p.x - ecx) / erx, (p.y - ecy) / ery);
          const edgeDrag = er > 0.9 ? Math.max(0.3, 1 - (er - 0.9) * 7) : 1;
          const drag = Math.pow(p.drag * edgeDrag, f);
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

          if (p.shimmer && mode === "assemble") {
            moving = true;
          } else if (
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
          p.home = !p.shimmer && p.x === p.rx && p.y === p.ry;
        }
        return moving;
      };

      const step = (now: number) => {
        raf = 0;
        if (disposed) return;
        const dtMs = lastTime ? Math.min(now - lastTime, 50) : 1000 / 60;
        lastTime = now;
        const f = dtMs / (1000 / 60);

        const moving = entranceDone ? stepPhysics(f, now) : stepEntrance(now);
        render();

        // Keep going while anything moves, but never while scrolled offscreen.
        if (inView && (moving || mouse.active || !entranceDone)) {
          raf = requestAnimationFrame(step);
        } else {
          lastTime = 0;
        }
      };

      const wake = () => {
        if (raf || disposed || !baseFrame || !inView) return;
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

      wrapper.addEventListener("pointermove", onPointerMove);
      wrapper.addEventListener("pointerdown", onPointerMove);
      wrapper.addEventListener("pointerleave", onPointerEnd);
      wrapper.addEventListener("pointerup", onPointerEnd);
      wrapper.addEventListener("pointercancel", onPointerEnd);

      const resizeObserver = new ResizeObserver((entries) => {
        const width = entries[0]?.contentRect.width ?? 0;
        if (!width || !img) return;
        build(width);
        setReady(true);
        render();
        if (!entranceDone || hasShimmer) wake();
      });

      const intersectionObserver = new IntersectionObserver((entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) wake();
      });
      intersectionObserver.observe(canvas);

      const image = new Image();
      image.decoding = "async";
      // Same sizes/srcset as the preload, so the browser reuses that download.
      image.sizes = imageSizes;
      if (imageSrcSet) image.srcset = imageSrcSet;
      image.onload = () => {
        if (disposed) return;
        img = image;
        setAspect(image.naturalWidth / image.naturalHeight);
        resizeObserver.observe(wrapper);
      };
      image.src = imageSrc;

      return () => {
        disposed = true;
        wakeRef.current = () => {};
        if (raf) cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        image.onload = null;
        wrapper.removeEventListener("pointermove", onPointerMove);
        wrapper.removeEventListener("pointerdown", onPointerMove);
        wrapper.removeEventListener("pointerleave", onPointerEnd);
        wrapper.removeEventListener("pointerup", onPointerEnd);
        wrapper.removeEventListener("pointercancel", onPointerEnd);
      };
    }, [
      imageSrc,
      imageSrcSet,
      imageSizes,
      particleSize,
      alphaThreshold,
      repelRadius,
      repelForce,
      entrance,
      bleed,
      grain,
      edgeDust,
      shimmer,
    ]);

    return (
      <div
        ref={wrapperRef}
        className={className}
        style={{
          position: "relative",
          width: "100%",
          maxWidth,
          aspectRatio: aspect ?? 1,
          touchAction: "none",
          cursor: "crosshair",
        }}
      >
        {/* The canvas overhangs the image by `bleed` on every side so the
            dust can travel past the image's square bounds. */}
        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            top: -bleed,
            left: -bleed,
            width: `calc(100% + ${bleed * 2}px)`,
            height: `calc(100% + ${bleed * 2}px)`,
            display: "block",
            pointerEvents: "none",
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
