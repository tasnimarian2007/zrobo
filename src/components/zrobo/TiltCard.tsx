import React, { useRef, useState } from "react";

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  active?: boolean;
  intensity?: number;
}

export function TiltCard({
  children,
  className = "",
  active = true,
  intensity = 4.5, // Restrained engineering depth (was 15)
  style,
  ...props
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Check prefers-reduced-motion
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!active || prefersReduced || !cardRef.current) return;

    const card = cardRef.current;
    const rect = card.getBoundingClientRect();

    // Calculate cursor position relative to card (from -0.5 to 0.5)
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    setCoords({ x, y });
  };

  const handleMouseEnter = () => {
    if (!active || prefersReduced) return;
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setCoords({ x: 0, y: 0 });
  };

  // Subtle restrained tilt
  const rotateX = isHovered && !prefersReduced ? -coords.y * intensity : 0;
  const rotateY = isHovered && !prefersReduced ? coords.x * intensity : 0;

  // Custom properties for radial highlight coordinates
  const cssVars = isHovered
    ? {
        "--mx": `${(coords.x + 0.5) * 100}%`,
        "--my": `${(coords.y + 0.5) * 100}%`,
      }
    : {};

  return (
    <div
      ref={cardRef}
      className={`tilt-card relative overflow-hidden ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={
        {
          ...style,
          ...cssVars,
          transform: prefersReduced
            ? "none"
            : `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`,
          transition: isHovered
            ? "transform 100ms ease-out"
            : "transform 400ms cubic-bezier(0.16, 1, 0.3, 1)",
        } as React.CSSProperties
      }
      {...props}
    >
      {children}
      {/* Specular highlights overlay */}
      {active && !prefersReduced && <span className="tilt-shine pointer-events-none absolute inset-0" />}
    </div>
  );
}

