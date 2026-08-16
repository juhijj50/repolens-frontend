import Link from "next/link";
import { GitBranch } from "lucide-react";

export const metadata = {
  title: "About — repolens",
  description: "Why repolens exists and how it works.",
};

export default function AboutPage() {
  return (
    <main className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.03]" />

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
            href="/"
            className="text-sm text-ink-400 hover:text-ink-100 transition-colors"
          >
            ← back
          </Link>
        </div>
      </header>

      {/* Content */}
      <section className="relative mx-auto max-w-2xl px-6 pb-24 pt-14 sm:pt-20">
        <h1 className="text-3xl font-semibold tracking-tight text-ink-50 sm:text-4xl">
          Why repolens
        </h1>

        <div className="mt-8 space-y-6 text-[15px] leading-relaxed text-ink-300">
          <p>
            Opening an unfamiliar repo usually means the same slow ritual:
            skim the README, guess at the entry point, click through a dozen
            files trying to build a mental map before you can ask a single
            useful question. repolens exists to skip most of that — paste a
            GitHub URL and get a plain-English overview, a real module
            diagram, and a chat that can actually answer questions about the
            code.
          </p>

          <p>
            The part that mattered most while building this was{" "}
            <span className="text-ink-100">grounding</span>. It's easy for an
            LLM to sound confident about a codebase it hasn't actually read —
            inventing a dependency that sounds plausible, or describing a
            pattern it's seen in a thousand other repos as if it exists in
            this one. repolens is built to avoid that: file selection,
            summarization, and chat all run against content pulled straight
            from GitHub, retrieval is hybrid (semantic embeddings and keyword
            matching together, so an obvious file like <code>auth.py</code>{" "}
            never gets buried), and every chat answer cites the specific
            files it drew from. When the retrieved context doesn't contain
            the answer, it says so instead of guessing.
          </p>

          <p>
            Under the hood it's a fairly ordinary full-stack shape — FastAPI
            and Postgres with pgvector on the backend, Next.js on the
            frontend, Groq for fast inference — put together as a real,
            working project rather than a toy demo: caching by commit SHA so
            re-analyzing a repo is instant, rate limiting, and load-shedding
            around LLM context limits so large repos don't just fail outright.
          </p>

          <p>
            It's a solo project, built end to end as a way to get hands-on
            with retrieval-augmented generation, hybrid search, and the
            unglamorous plumbing that makes an LLM feature actually reliable
            in production rather than just in a demo.
          </p>
        </div>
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
