import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { CONTRIBUTION_COLOR_BY_INTENSITY } from "@/config/contributions";
import { cn } from "@/lib/utils";

const PATTERN_404 = [4, 4, 4, 4, 0, 4, 4, 4, 4, 0, 4, 0, 4, 0, 4] as const;

export default function NotFound() {
  return (
    <div className="bg-surface flex min-h-screen flex-col">
      <Header />
      <main className="animate-in fade-in zoom-in flex flex-1 flex-col items-center justify-center p-6 text-center duration-500">
        <div className="mb-8 grid grid-cols-3 gap-1">
          {PATTERN_404.map((level, i) => (
            <div
              key={i}
              className={cn(
                "hover:bg-accent h-6 w-6 rounded-[2px] transition-colors duration-500",
                CONTRIBUTION_COLOR_BY_INTENSITY[level]
              )}
            />
          ))}
        </div>

        <h1 className="text-text mb-4 font-mono text-6xl font-bold">404</h1>
        <h2 className="text-text mb-2 text-2xl font-semibold">
          Page Not Found
        </h2>
        <p className="text-text-muted mb-8 max-w-md">
          The canvas you are looking for doesn&apos;t exist. It might have been
          painted over or never created.
        </p>

        <Link
          href="/"
          className={cn(
            "rounded-lg px-6 py-3",
            "bg-surface-raised border-border border",
            "hover:bg-surface-overlay hover:border-accent/50",
            "transition-all duration-200",
            "text-text font-medium",
            "flex items-center gap-2"
          )}
        >
          Return Home
        </Link>
      </main>
    </div>
  );
}
