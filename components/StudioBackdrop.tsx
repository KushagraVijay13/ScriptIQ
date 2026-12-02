"use client";

import { cn } from "@/lib/utils";

interface StudioBackdropProps {
  variant?: "workspace" | "hero" | "auth";
  className?: string;
}

export function StudioBackdrop({ variant = "workspace", className }: StudioBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 overflow-hidden select-none z-0 no-print",
        variant === "auth" && "absolute",
        className
      )}
    >
      {/* 1. Soft studio ambient lighting */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 18% 0%, rgba(37, 99, 235, 0.055), transparent 65%), radial-gradient(ellipse 60% 45% at 92% 85%, rgba(15, 118, 110, 0.04), transparent 65%)",
        }}
      />

      {/* 2. Subtle architectural dot matrix (softly masked at edges) */}
      <div
        className="absolute inset-0 text-foreground/[0.055] dark:text-white/[0.045]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
          backgroundSize: "24px 24px",
          maskImage:
            "radial-gradient(ellipse 90% 82% at 50% 40%, rgba(0,0,0,1) 25%, rgba(0,0,0,0.15) 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 82% at 50% 40%, rgba(0,0,0,1) 25%, rgba(0,0,0,0.15) 100%)",
        }}
      />

      {/* 3. Ultra-fine vellum paper grain */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.012] dark:opacity-[0.018]">
        <filter id="studio-paper-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#studio-paper-grain)" />
      </svg>

      {/* 4. Top-Right Precision Protractor & Tangent Arc */}
      <svg
        viewBox="0 0 420 420"
        fill="none"
        className="absolute -top-14 -right-12 w-[360px] h-[360px] sm:w-[440px] sm:h-[440px] text-primary/[0.04] dark:text-primary/[0.05]"
      >
        <circle cx="240" cy="180" r="165" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="240" cy="180" r="122" stroke="currentColor" strokeWidth="1" />
        <circle cx="240" cy="180" r="68" stroke="currentColor" strokeWidth="0.85" />
        <line x1="40" y1="180" x2="410" y2="180" stroke="currentColor" strokeWidth="0.9" />
        <line x1="240" y1="10" x2="240" y2="380" stroke="currentColor" strokeWidth="0.9" />
        <line x1="115" y1="305" x2="365" y2="55" stroke="currentColor" strokeWidth="0.85" strokeDasharray="3 5" />
        {[0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const x1 = 240 + Math.cos(rad) * 114;
          const y1 = 180 - Math.sin(rad) * 114;
          const x2 = 240 + Math.cos(rad) * 122;
          const y2 = 180 - Math.sin(rad) * 122;
          return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1" />;
        })}
        <path d="M112 174V186M106 180H118" stroke="currentColor" strokeWidth="1.1" />
        <path d="M234 52H246M240 46V58" stroke="currentColor" strokeWidth="1.1" />
      </svg>

      {/* 5. Bottom-Left Ruled Margin & Curve Diagram */}
      <svg
        viewBox="0 0 460 320"
        fill="none"
        className="absolute -bottom-6 left-0 lg:left-48 w-[340px] sm:w-[440px] h-[260px] text-foreground/[0.03] dark:text-white/[0.03]"
      >
        {[80, 116, 152, 188, 224, 260].map((y) => (
          <line key={y} x1="24" y1={y} x2="360" y2={y} stroke="currentColor" strokeWidth="0.8" />
        ))}
        <line x1="62" y1="40" x2="62" y2="290" stroke="rgb(190 18 60 / 0.08)" strokeWidth="1" />
        <line x1="66" y1="40" x2="66" y2="290" stroke="rgb(190 18 60 / 0.04)" strokeWidth="0.8" />
        <path
          d="M96 248 Q 186 240 242 152 T 356 64"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />
        <circle cx="242" cy="152" r="3.5" stroke="currentColor" strokeWidth="1.2" />
        <line x1="176" y1="216" x2="308" y2="88" stroke="currentColor" strokeWidth="0.9" />
      </svg>
    </div>
  );
}
