import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  subtitle?: string;
  inverted?: boolean;
  className?: string;
}

export function BrandLogo({
  href = "/",
  size = "md",
  subtitle,
  inverted = false,
  className,
}: BrandLogoProps) {
  const iconDim = size === "sm" ? "w-7 h-7" : size === "lg" ? "w-10 h-10" : "w-8 h-8";
  const textSize = size === "sm" ? "text-base" : size === "lg" ? "text-xl" : "text-lg";

  const content = (
    <span className={cn("inline-flex items-center gap-2.5 group select-none", className)}>
      <span
        className={cn(
          "relative flex items-center justify-center rounded-lg border transition-colors shrink-0",
          iconDim,
          inverted
            ? "bg-white text-slate-950 border-white/20"
            : "bg-primary text-primary-foreground border-primary/20 shadow-xs"
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-[58%] h-[58%]"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M6.5 3.75H14.25L18.25 7.75V19.25C18.25 19.8023 17.8023 20.25 17.25 20.25H6.5C5.94772 20.25 5.5 19.8023 5.5 19.25V4.75C5.5 4.19772 5.94772 3.75 6.5 3.75Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M14 3.75V8H18.25"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M8.75 13.5L10.85 15.6L15.15 11.3"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-heading font-bold tracking-tight transition-colors",
            textSize,
            inverted ? "text-white" : "text-foreground"
          )}
        >
          Script<span className={inverted ? "text-blue-300" : "text-primary"}>IQ</span>
        </span>
        {subtitle && (
          <span
            className={cn(
              "text-[10px] font-mono font-medium tracking-[0.14em] uppercase mt-0.5",
              inverted ? "text-slate-400" : "text-muted-foreground"
            )}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
      {content}
    </Link>
  );
}
