"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

type BlockScatterMode = "rest" | "scatter";

type BlockScatterHandle = {
  scatter: () => void;
  rest: () => void;
  setScatterAmount: (value: number) => void;
  getMode: () => BlockScatterMode;
};

type BlockScatterImageProps = {
  src: string;
  /** number of columns in the block grid */
  cols?: number;
  /** number of rows in the block grid */
  rows?: number;
  /** gap between blocks, in source-image pixels */
  gap?: number;
  /** max random offset (px, in source-image space) applied to each block at rest */
  restOffsetRange?: number;
  /** max random rotation (degrees) applied to each block at rest */
  restRotationRange?: number;
  /** chance [0-1] that a block gets an extra "outlier" resting offset, like the loose tiles in a mosaic */
  outlierChance?: number;
  /** multiplier applied to rest offset/rotation for outlier blocks */
  outlierBoost?: number;
  /** fraction of rows (starting from the top) that stay perfectly grid-aligned at rest, e.g. 2/3 */
  stableTopFraction?: number;
  /** max random offset (px) applied to each block when scattered (hover) */
  scatterOffsetRange?: number;
  /** max random rotation (degrees) applied to each block when scattered (hover) */
  scatterRotationRange?: number;
  /** radius (px, canvas space) within which the cursor pushes blocks away */
  repelRadius?: number;
  /** strength of the cursor repel force */
  repelForce?: number;
  initialMode?: BlockScatterMode;
  maxWidth?: number;
  className?: string;
  style?: React.CSSProperties;
};

type Block = {
  // home (grid) center position, in source-image pixel space
  hx: number;
  hy: number;
  // block draw size
  w: number;
  h: number;
  // source rect in the original image
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  // current animated position / rotation
  x: number;
  y: number;
  rot: number;
  vx: number;
  vy: number;
  vrot: number;
  // per-block resting distortion target
  restOffX: number;
  restOffY: number;
  restRot: number;
  // per-block scatter target (direction is fixed per block, magnitude scales with spreadRef)
  scatterDirX: number;
  scatterDirY: number;
  scatterRot: number;
  seed: number;
  // true for blocks in the stable top zone that never get resting distortion or idle drift
  stable: boolean;
};

const BlockScatterImage = forwardRef<
  BlockScatterHandle,
  BlockScatterImageProps
>(function BlockScatterImage(
  {
    src,
    cols = 4,
    rows = 5,
    gap = 6,
    restOffsetRange = 6,
    restRotationRange = 6,
    outlierChance = 0.18,
    outlierBoost = 3,
    /** fraction of rows (from the top) that stay perfectly aligned, no rest distortion */
    stableTopFraction = 2 / 3,
    scatterOffsetRange = 180,
    scatterRotationRange = 30,
    repelRadius = 160,
    repelForce = 120,
    initialMode = "rest",
    maxWidth = 520,
    className,
    style,
  },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const blocksRef = useRef<Block[]>([]);
  const modeRef = useRef<BlockScatterMode>(initialMode);
  const scatterAmountRef = useRef<number>(1);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const dimsRef = useRef({ w: 0, h: 0 });
  const rafRef = useRef<number | null>(null);
  const [ready, setReady] = useState(false);

  useImperativeHandle(
    ref,
    () => ({
      scatter: () => {
        modeRef.current = "scatter";
      },
      rest: () => {
        modeRef.current = "rest";
      },
      setScatterAmount: (value: number) => {
        scatterAmountRef.current = value;
      },
      getMode: () => modeRef.current,
    }),
    [],
  );

  const buildBlocks = useCallback(
    (img: HTMLImageElement): void => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      dimsRef.current = { w, h };
      imgRef.current = img;

      const cellW = w / cols;
      const cellH = h / rows;

      // rows below this index are eligible for resting distortion; rows above stay grid-aligned
      const stableRowCutoff = Math.ceil(rows * stableTopFraction);

      const blocks: Block[] = [];

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const sx = col * cellW + gap / 2;
          const sy = row * cellH + gap / 2;
          const sw = Math.max(cellW - gap, 1);
          const sh = Math.max(cellH - gap, 1);

          const hx = sx + sw / 2;
          const hy = sy + sh / 2;

          const isInStableZone = row < stableRowCutoff;
          const isOutlier = !isInStableZone && Math.random() < outlierChance;
          const boost = isOutlier ? outlierBoost : 1;

          const restOffX = isInStableZone
            ? 0
            : (Math.random() - 0.5) * 2 * restOffsetRange * boost;
          const restOffY = isInStableZone
            ? 0
            : (Math.random() - 0.5) * 2 * restOffsetRange * boost;
          const restRot = isInStableZone
            ? 0
            : (Math.random() - 0.5) * 2 * restRotationRange * boost;

          const scatterAngle = Math.random() * Math.PI * 2;
          const scatterDist = 0.5 + Math.random() * 0.5;
          const scatterDirX = Math.cos(scatterAngle) * scatterDist;
          const scatterDirY = Math.sin(scatterAngle) * scatterDist;
          const scatterRot = (Math.random() - 0.5) * 2 * scatterRotationRange;

          // start off-screen (scattered wide) so the image "assembles" in on load
          const startAngle = Math.random() * Math.PI * 2;
          const startDist = Math.max(w, h) * (0.6 + Math.random() * 0.6);

          blocks.push({
            hx,
            hy,
            w: sw,
            h: sh,
            sx,
            sy,
            sw,
            sh,
            x: hx + Math.cos(startAngle) * startDist,
            y: hy + Math.sin(startAngle) * startDist,
            rot: (Math.random() - 0.5) * 180,
            vx: 0,
            vy: 0,
            vrot: 0,
            restOffX,
            restOffY,
            restRot,
            scatterDirX,
            scatterDirY,
            scatterRot,
            seed: Math.random() * 1000,
            stable: isInStableZone,
          });
        }
      }

      blocksRef.current = blocks;
    },
    [
      cols,
      rows,
      gap,
      restOffsetRange,
      restRotationRange,
      outlierChance,
      outlierBoost,
      scatterRotationRange,
      stableTopFraction,
    ],
  );

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      buildBlocks(img);
      setReady(true);
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src, buildBlocks]);

  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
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

    const onMouseEnter = () => {
      modeRef.current = "scatter";
    };

    const onMouseMove = (e: MouseEvent) => {
      const p = toCanvasCoords(e.clientX, e.clientY);
      mouseRef.current.x = p.x;
      mouseRef.current.y = p.y;
      mouseRef.current.active = true;
    };

    const onMouseLeave = () => {
      mouseRef.current.active = false;
      modeRef.current = "rest";
    };

    const onTouchStart = () => {
      modeRef.current = "scatter";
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
      modeRef.current = "rest";
    };

    canvas.addEventListener("mouseenter", onMouseEnter);
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("mouseleave", onMouseLeave);
    canvas.addEventListener("touchstart", onTouchStart, { passive: true });
    canvas.addEventListener("touchmove", onTouchMove, { passive: true });
    canvas.addEventListener("touchend", onTouchEnd);

    const repelRadiusSq = repelRadius * repelRadius;

    const step = () => {
      t += 0.016;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const blocks = blocksRef.current;
      const mode = modeRef.current;
      const scatterAmount = scatterAmountRef.current;
      const mouse = mouseRef.current;

      for (let i = 0; i < blocks.length; i += 1) {
        const b = blocks[i];

        let targetX: number;
        let targetY: number;
        let targetRot: number;
        let springK: number;

        if (mode === "scatter") {
          const dist = scatterOffsetRange * scatterAmount;
          targetX = b.hx + b.scatterDirX * dist;
          targetY = b.hy + b.scatterDirY * dist;
          targetRot = b.scatterRot;
          springK = 0.05;
        } else if (b.stable) {
          // stable zone: locked to the grid, no distortion or drift
          targetX = b.hx;
          targetY = b.hy;
          targetRot = 0;
          springK = 0.07;
        } else {
          // resting mosaic distortion, plus a very gentle idle drift
          targetX = b.hx + b.restOffX + Math.sin(t * 0.5 + b.seed) * 0.6;
          targetY = b.hy + b.restOffY + Math.cos(t * 0.4 + b.seed) * 0.6;
          targetRot = b.restRot;
          springK = 0.07;
        }

        const dx = targetX - b.x;
        const dy = targetY - b.y;
        b.vx += dx * springK;
        b.vy += dy * springK;

        const dr = targetRot - b.rot;
        b.vrot += dr * springK;

        if (mouse.active) {
          const mdx = b.x - mouse.x;
          const mdy = b.y - mouse.y;
          const distSq = mdx * mdx + mdy * mdy;
          if (distSq < repelRadiusSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / repelRadius) * repelForce;
            b.vx += (mdx / dist) * force;
            b.vy += (mdy / dist) * force;
          }
        }

        b.vx *= 0.82;
        b.vy *= 0.82;
        b.vrot *= 0.82;
        b.x += b.vx;
        b.y += b.vy;
        b.rot += b.vrot;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate((b.rot * Math.PI) / 180);
        ctx.drawImage(
          img,
          b.sx,
          b.sy,
          b.sw,
          b.sh,
          -b.w / 2,
          -b.h / 2,
          b.w,
          b.h,
        );
        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      canvas.removeEventListener("mouseenter", onMouseEnter);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("mouseleave", onMouseLeave);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove", onTouchMove);
      canvas.removeEventListener("touchend", onTouchEnd);
    };
  }, [ready, repelRadius, repelForce, scatterOffsetRange]);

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
          cursor: "pointer",
          ...style,
        }}
      />
    </div>
  );
});

export default BlockScatterImage;
