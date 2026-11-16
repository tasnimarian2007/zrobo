import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

const NEON_COLORS = [
  "oklch(0.82 0.22 180)", // neon cyan
  "oklch(0.7 0.28 330)", // neon magenta
  "oklch(0.88 0.24 130)", // neon lime
  "oklch(0.85 0.2 75)", // neon amber
  "oklch(0.9 0.18 100)", // bright neon yellow
];

export function Confetti({ trigger }: { trigger: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!trigger || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const particles: Particle[] = [];
    const particleCount = 90;

    // Create a burst from the bottom center
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 40,
        y: canvas.height + 15,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 16 - 8,
        color: NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)],
        size: Math.random() * 6 + 6,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.15,
        opacity: 1,
      });
    }

    let animationId: number;
    const startTime = Date.now();
    const duration = 3200; // 3.2s lifecycle

    const draw = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= duration) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35; // gravity
        p.vx *= 0.985; // air resistance
        p.rotation += p.rotationSpeed;
        p.opacity = Math.max(0, 1 - elapsed / duration);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;

        // Glowing effect shadow
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;

        if (Math.random() > 0.55) {
          // Rectangular confetti confetti
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size / 1.8);
        } else {
          // Circular particle sparkle
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [trigger]);

  if (!trigger) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
      style={{ mixBlendMode: "screen" }}
    />
  );
}
