"use client";

import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Sun, Moon, Laptop, Droplets, Flower2, MoonStar, Leaf } from "lucide-react";
import { useState, useRef, useEffect } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(!open)}
        className="rounded-xl relative hover:bg-accent transition-colors"
        aria-label="Toggle Theme"
        id="theme-toggle-btn"
      >
        <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-amber-500" />
        <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-blue-400" />
      </Button>

      {open && (
        <div className="absolute right-0 mt-2 w-40 rounded-xl border border-border bg-popover text-popover-foreground shadow-lg py-1.5 z-50 animate-scale-in">
          {[
            { key: "light", label: "Light", icon: Sun, color: "text-amber-500" },
            { key: "dark", label: "Dark", icon: Moon, color: "text-blue-400" },
            { key: "rose", label: "Rose", icon: Flower2, color: "text-rose-500" },
            { key: "ocean", label: "Ocean", icon: Droplets, color: "text-cyan-500" },
            { key: "midnight", label: "Midnight", icon: MoonStar, color: "text-indigo-400" },
            { key: "emerald", label: "Emerald", icon: Leaf, color: "text-emerald-500" },
            { key: "system", label: "System", icon: Laptop, color: "text-muted-foreground" },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => {
                setTheme(item.key as any);
                setOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium transition-colors ${
                theme === item.key
                  ? "bg-primary/10 text-primary dark:bg-primary/20"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <item.icon className={`h-4 w-4 ${item.color}`} />
              {item.label}
              {theme === item.key && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
