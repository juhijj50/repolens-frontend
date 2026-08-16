import Link from "next/link";
import { GitBranch } from "lucide-react";
import { UrlInput } from "@/components/url-input";
import { RecentRepos } from "@/components/recent-repos";

export default function LandingPage() {
  return (
    <main className="relative min-h-screen">
      {/* Subtle background grid */}
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.03]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-accent/[0.03] to-transparent" />

      {/* Header */}
      <header className="relative border-b border-ink-800/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-ink-800 border border-ink-700">
              <GitBranch className="h-3.5 w-3.5 text-accent" />
            </div>
            <span className="font-medium text-ink-100 tracking-tight">
              repolens
            </span>
          </Link>
          <Link
            href="/about"
            className="text-sm text-ink-400 hover:text-ink-100 transition-colors"
          >
            about
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative mx-auto max-w-6xl px-6 pb-24 pt-10 sm:pt-14">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-ink-700 bg-ink-900/60 px-3 py-1 text-2xs font-medium text-ink-300 animate-fade-in">
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse-slow" />
            Understand any GitHub repo in 5 minutes
          </div>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-ink-50 sm:text-5xl animate-slide-up">
            Chat with any repo,
            <br />
            <span className="text-accent">grounded in real code</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-ink-300 animate-slide-up">
            Paste a public GitHub URL. Get a plain-English overview, a live
            module diagram, and a chat that has actually read the code — with
            citations back to the source.
          </p>

          <div className="mt-10 animate-slide-up">
            <UrlInput />
            <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs text-ink-400">
              <span>try:</span>
              {SUGGESTIONS.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  className="rounded-md border border-ink-800 bg-ink-900/40 px-2 py-1 font-mono text-2xs text-ink-300 hover:border-ink-700 hover:text-ink-100 transition-colors"
                >
                  {s.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <RecentRepos />
      </section>

      {/* Footer */}
      <footer className="border-t border-ink-800/60 py-6">
        <div className="mx-auto max-w-6xl px-6 flex items-center justify-between text-xs text-ink-500">
          <div>Built with FastAPI, Next.js, Groq, and pgvector.</div>
          <div className="font-mono">v0.1</div>
        </div>
      </footer>
    </main>
  );
}

const SUGGESTIONS = [
  { label: "pallets/click", href: "/r/pallets/click" },
  { label: "tiangolo/typer", href: "/r/tiangolo/typer" },
  { label: "encode/starlette", href: "/r/encode/starlette" },
];
