import { StudioBackdrop } from "@/components/StudioBackdrop";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <StudioBackdrop variant="workspace" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
