import { useEffect, useRef } from "react";

interface Node {
  x: number;
  y: number;
  r: number;
}

const NODE_COUNT = 18;
const CONNECT_DIST = 110;

export function GridBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function renderStatic() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas!.width = w;
      canvas!.height = h;

      const nodes: Node[] = [];
      for (let i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: ((i * 197 + 53) % 100) * (w / 100),
          y: ((i * 263 + 31) % 100) * (h / 100),
          r: (i % 2) * 0.5 + 0.7,
        });
      }

      ctx!.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        ctx!.beginPath();
        ctx!.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx!.fillStyle = "rgba(59, 130, 246, 0.16)";
        ctx!.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < CONNECT_DIST) {
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.strokeStyle = "rgba(59, 130, 246, 0.08)";
            ctx!.lineWidth = 0.7;
            ctx!.stroke();
          }
        }
      }
    }

    renderStatic();
    window.addEventListener("resize", renderStatic);
    return () => window.removeEventListener("resize", renderStatic);
  }, []);

  return (
    <>
      <div className="tech-grid-bg" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 -z-10"
        aria-hidden="true"
      />
    </>
  );
}
