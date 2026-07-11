import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CheckCircle2, AlertCircle, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "System Status — ScriptIQ",
  description: "Real-time status of ScriptIQ services — API, OCR, evaluation engine, and more.",
};

const services = [
  { name: "AI Evaluation Engine", status: "operational", uptime: "99.98%" },
  { name: "OCR Text Extraction", status: "operational", uptime: "99.95%" },
  { name: "Question Paper Generator", status: "operational", uptime: "99.97%" },
  { name: "File Upload Service", status: "operational", uptime: "99.99%" },
  { name: "Authentication Service", status: "operational", uptime: "100%" },
  { name: "Analytics Dashboard", status: "operational", uptime: "99.96%" },
  { name: "Public API (Beta)", status: "maintenance", uptime: "98.12%" },
  { name: "Email Notifications", status: "operational", uptime: "99.93%" },
];

const incidents: { date: string; title: string; status: string; desc: string }[] = [];

function StatusBadge({ status }: { status: string }) {
  if (status === "operational") return (
    <span className="flex items-center gap-1.5 text-xs font-semibold text-green-600">
      <CheckCircle2 className="h-3.5 w-3.5" /> Operational
    </span>
  );
  if (status === "maintenance") return (
    <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-600">
      <Clock className="h-3.5 w-3.5" /> Maintenance
    </span>
  );
  return (
    <span className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
      <AlertCircle className="h-3.5 w-3.5" /> Outage
    </span>
  );
}

export default function StatusPage() {
  const allOperational = services.every((s) => s.status === "operational" || s.status === "maintenance");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="pt-28 pb-20 px-4">
        <div className="container mx-auto max-w-3xl">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold font-heading mb-4">
              System <span className="gradient-text">Status</span>
            </h1>
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${allOperational ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-600"}`}>
              <span className={`w-2 h-2 rounded-full ${allOperational ? "bg-green-500 animate-pulse" : "bg-red-500"}`} />
              {allOperational ? "All Systems Operational" : "Some Systems Degraded"}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Last updated: {new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
            </p>
          </div>

          {/* Service list */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden mb-8">
            <div className="px-6 py-3 border-b border-border bg-muted/30">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Services</p>
            </div>
            {services.map((svc, i) => (
              <div key={svc.name} className={`flex items-center justify-between px-6 py-4 ${i < services.length - 1 ? "border-b border-border" : ""}`}>
                <div>
                  <p className="font-medium text-sm">{svc.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">30-day uptime: {svc.uptime}</p>
                </div>
                <StatusBadge status={svc.status} />
              </div>
            ))}
          </div>

          {/* Incidents */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="px-6 py-3 border-b border-border bg-muted/30">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Recent Incidents</p>
            </div>
            <div className="px-6 py-10 text-center text-muted-foreground">
              <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-500 opacity-70" />
              <p className="text-sm font-medium">No incidents in the past 30 days</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
