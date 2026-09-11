"use client";

import React, {
  forwardRef,
  useCallback,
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
  stride?: number;
  alphaThreshold?: number;
  spread?: number;
  repelRadius?: number;
  repelForce?: number;
  initialMode?: ParticleImageMode;
  maxWidth?: number;
  className?: string;
  style?: React.CSSProperties;
  /** Play a dissolve -> assemble "sprinkle in" animation once the image is ready. */
  autoEntrance?: boolean;
  /** How long (ms) the entrance stays in its dissolved/sprinkled state before assembling. */
  entranceDelay?: number;
  /** Dissolve and reassemble automatically whenever the pointer enters the image. */
  hoverPulse?: boolean;
  /** How long (ms) the image stays dissolved during a hover pulse before reassembling. */
  hoverDissolveDuration?: number;
};

type Particle = {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  g: number;
  b: number;
  a: number;
  size: number;
  seed: number;
  dSeedX: number;
  dSeedY: number;
};

const ParticleImage = forwardRef<ParticleImageHandle, ParticleImageProps>(
  function ParticleImage(
    {
      src,
      stride = 5,
      alphaThreshold = 80,
      spread = 120,
      repelRadius = 170,
      repelForce = 156.5,
      initialMode = "assemble",
      maxWidth = 520,
      className,
      style,
      autoEntrance = true,
      entranceDelay = 650,
      hoverPulse = true,
      hoverDissolveDuration = 700,
    },
    ref,
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const modeRef = useRef<ParticleImageMode>(initialMode);
    const spreadRef = useRef<number>(spread);
    const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
      x: -9999,
      y: -9999,
      active: false,
    });
    const dimsRef = useRef({ w: 0, h: 0 });
    const rafRef = useRef<number | null>(null);
    const entranceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [ready, setReady] = useState(false);

    useImperativeHandle(
      ref,
      () => ({
        assemble: () => {
          modeRef.current = "assemble";
        },
        dissolve: () => {
          modeRef.current = "dissolve";
        },
        setSpread: (value: number) => {
          spreadRef.current = value;
        },
        getMode: () => modeRef.current,
      }),
      [],
    );

    const buildParticles = useCallback(
      (img: HTMLImageElement): void => {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        dimsRef.current = { w, h };

        const offscreen = document.createElement("canvas");
        offscreen.width = w;
        offscreen.height = h;
        const offctx = offscreen.getContext("2d");

        if (!offctx) return;

        offctx.drawImage(img, 0, 0, w, h);
        const data = offctx.getImageData(0, 0, w, h).data;

        const particles: Particle[] = [];
        for (let y = 0; y < h; y += stride) {
          for (let x = 0; x < w; x += stride) {
            const i = (y * w + x) * 4;
            const a = data[i + 3];
            if (a < alphaThreshold) continue;
            particles.push({
              hx: x,
              hy: y,
              x: x + (Math.random() - 0.5) * 600,
              y: y + (Math.random() - 0.5) * 600,
              vx: 0,
              vy: 0,
              r: data[i],
              g: data[i + 1],
              b: data[i + 2],
              a: a / 255,
              size: stride * 0.62 + Math.random() * 0.3,
              seed: Math.random() * 1000,
              dSeedX: Math.random() - 0.5,
              dSeedY: Math.random() - 0.5,
            });
          }
        }
        particlesRef.current = particles;
      },
      [stride, alphaThreshold],
    );

    useEffect(() => {
      let cancelled = false;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (cancelled) return;
        buildParticles(img);
        setReady(true);
      };
      img.src = src;
      return () => {
        cancelled = true;
      };
    }, [src, buildParticles]);

    useEffect(() => {
      if (!ready) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { w, h } = dimsRef.current;
      canvas.width = w;
      canvas.height = h;

      let t = 0;

      const toCanvasCoords = (clientX: number, clientY: number) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return {
          x: (clientX - rect.left) * scaleX,
          y: (clientY - rect.top) * scaleY,
        };
      };

      const onMouseMove = (e: MouseEvent) => {
        const p = toCanvasCoords(e.clientX, e.clientY);
        mouseRef.current.x = p.x;
        mouseRef.current.y = p.y;
        mouseRef.current.active = true;
      };

      const onMouseLeave = () => {
        mouseRef.current.active = false;
      };

      const triggerHoverPulse = () => {
        if (!hoverPulse) return;
        if (hoverTimerRef.current !== null) {
          clearTimeout(hoverTimerRef.current);
        }
        modeRef.current = "dissolve";
        hoverTimerRef.current = setTimeout(() => {
          modeRef.current = "assemble";
          hoverTimerRef.current = null;
        }, hoverDissolveDuration);
      };

      const onMouseEnter = () => {
        triggerHoverPulse();
      };

      const onTouchStart = () => {
        triggerHoverPulse();
      };

      const onTouchMove = (e: TouchEvent) => {
        const touch = e.touches[0];
        if (!touch) return;
        const p = toCanvasCoords(touch.clientX, touch.clientY);
        mouseRef.current.x = p.x;
        mouseRef.current.y = p.y;
        mouseRef.current.active = true;
      };

      const onTouchEnd = () => {
        mouseRef.current.active = false;
      };

      canvas.addEventListener("mousemove", onMouseMove);
      canvas.addEventListener("mouseleave", onMouseLeave);
      canvas.addEventListener("mouseenter", onMouseEnter);
      canvas.addEventListener("touchmove", onTouchMove, { passive: true });
      canvas.addEventListener("touchend", onTouchEnd);
      canvas.addEventListener("touchstart", onTouchStart, { passive: true });

      // Entrance animation: start sprinkled/dissolved, then assemble into the image.
      if (autoEntrance) {
        modeRef.current = "dissolve";
        entranceTimerRef.current = setTimeout(() => {
          modeRef.current = "assemble";
          entranceTimerRef.current = null;
        }, entranceDelay);
      }

      const repelRadiusSq = repelRadius * repelRadius;

      const step = () => {
        t += 0.016;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const particles = particlesRef.current;
        const mode = modeRef.current;
        const currentSpread = spreadRef.current;
        const mouse = mouseRef.current;

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          let targetX = p.hx;
          let targetY = p.hy;

          if (mode === "dissolve") {
            const angle = p.seed + t * 0.4;
            targetX =
              p.hx +
              Math.cos(angle) *
                currentSpread *
                (0.4 + 0.6 * Math.abs(p.dSeedX));
            targetY =
              p.hy +
              Math.sin(angle * 1.3) *
                currentSpread *
                (0.4 + 0.6 * Math.abs(p.dSeedY)) -
              currentSpread * 0.15;
          } else {
            targetX = p.hx + Math.sin(t * 0.6 + p.seed) * 1.1;
            targetY = p.hy + Math.cos(t * 0.5 + p.seed) * 1.1;
          }

          const dx = targetX - p.x;
          const dy = targetY - p.y;
          const springK = mode === "dissolve" ? 0.02 : 0.045;
          p.vx += dx * springK;
          p.vy += dy * springK;

          if (mouse.active) {
            const mdx = p.x - mouse.x;
            const mdy = p.y - mouse.y;
            const distSq = mdx * mdx + mdy * mdy;
            if (distSq < repelRadiusSq && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / repelRadius) * repelForce;
              p.vx += (mdx / dist) * force;
              p.vy += (mdy / dist) * force;
            }
          }

          p.vx *= 0.86;
          p.vy *= 0.86;
          p.x += p.vx;
          p.y += p.vy;

          ctx.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${p.a})`;
          ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }

        rafRef.current = requestAnimationFrame(step);
      };

      rafRef.current = requestAnimationFrame(step);

      return () => {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
        }
        if (entranceTimerRef.current !== null) {
          clearTimeout(entranceTimerRef.current);
          entranceTimerRef.current = null;
        }
        if (hoverTimerRef.current !== null) {
          clearTimeout(hoverTimerRef.current);
          hoverTimerRef.current = null;
        }
        canvas.removeEventListener("mousemove", onMouseMove);
        canvas.removeEventListener("mouseleave", onMouseLeave);
        canvas.removeEventListener("mouseenter", onMouseEnter);
        canvas.removeEventListener("touchmove", onTouchMove);
        canvas.removeEventListener("touchend", onTouchEnd);
        canvas.removeEventListener("touchstart", onTouchStart);
      };
    }, [
      ready,
      repelRadius,
      repelForce,
      autoEntrance,
      entranceDelay,
      hoverPulse,
      hoverDissolveDuration,
    ]);

    const { w, h } = dimsRef.current;

    return (
      <div style={{ maxWidth }}>
        <canvas
          ref={canvasRef}
          className={className}
          style={{
            width: "100%",
            maxWidth: `${maxWidth}px`,
            height: "auto",
            aspectRatio: w && h ? `${w} / ${h}` : undefined,
            display: "block",
            touchAction: "none",
            cursor: "crosshair",
            ...style,
          }}
        />
      </div>
    );
  },
);

export default ParticleImage;
