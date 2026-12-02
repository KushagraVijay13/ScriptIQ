import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

const footerLinks = {
  Product: [
    { label: "Features", href: "/features" },
    { label: "Pricing", href: "/pricing" },
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blog" },
  ],
  Support: [
    { label: "Help Center", href: "/help" },
    { label: "Contact Us", href: "/contact" },
    { label: "API Docs", href: "/docs" },
    { label: "System Status", href: "/status" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookie Policy", href: "/cookies" },
  ],
};

export function Footer() {
  return (
    <footer className="bg-card border-t border-border text-muted-foreground">
      <div className="container mx-auto px-4 py-14">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          <div className="lg:col-span-2 space-y-4">
            <BrandLogo href="/" subtitle="Assessment Studio" />
            <p className="text-sm leading-relaxed max-w-xs">
              Structured answer-sheet evaluation, print-ready exam authoring, and mastery analytics built for students and educators.
            </p>
          </div>

          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-xs font-mono uppercase tracking-wider text-foreground font-semibold mb-4">
                {category}
              </h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-border pt-6 flex flex-wrap items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} ScriptIQ. All rights reserved.</p>
          <p className="font-mono text-muted-foreground/80">
            Academic Assessment &amp; Examination Platform
          </p>
        </div>
      </div>
    </footer>
  );
}
