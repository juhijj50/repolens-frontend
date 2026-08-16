"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { GitBranch, ArrowLeft, RefreshCw } from "lucide-react";
import {
  ApiError,
  getJobStatus,
  getRepoDetail,
  lookupRepo,
  startAnalysis,
  type JobStatus,
  type RepoDetail,
} from "@/lib/api";
import { githubUrlFor } from "@/lib/utils";
import { useChatStore } from "@/lib/chat-store";
import { AnalysisProgress } from "@/components/analysis-progress";
import { RepoOverviewCard } from "@/components/repo-overview-card";
import { ModuleGraphCard } from "@/components/module-graph-card";
import { ChatPanel } from "@/components/chat-panel";
import { UrlInput } from "@/components/url-input";

interface Props {
  owner: string;
  name: string;
}

type Phase =
  | { kind: "checking" }
  | { kind: "analyzing"; jobId: number; canReanalyze: boolean }
  | { kind: "ready"; repo: RepoDetail; isStale: boolean; latestSha: string | null }
  | { kind: "error"; message: string };

export function RepoWorkspace({ owner, name }: Props) {
  const [phase, setPhase] = useState<Phase>({ kind: "checking" });
  const setActiveRepo = useChatStore((s) => s.setActiveRepo);
  const url = githubUrlFor(owner, name);

  // Step 1: on mount (or when owner/name changes), look up the repo
  const bootstrap = useCallback(async () => {
    setPhase({ kind: "checking" });
    try {
      const lookup = await lookupRepo(url);

      if (lookup.status === "up_to_date" && lookup.repo_id) {
        const repo = await getRepoDetail(lookup.repo_id);
        setActiveRepo(repo.id);
        setPhase({ kind: "ready", repo, isStale: false, latestSha: lookup.current_commit_sha });
        return;
      }

      if (lookup.status === "stale" && lookup.repo_id) {
        // Show cached version but flag it as stale so we can offer re-analyze
        const repo = await getRepoDetail(lookup.repo_id);
        setActiveRepo(repo.id);
        setPhase({
          kind: "ready",
          repo,
          isStale: true,
          latestSha: lookup.current_commit_sha,
        });
        return;
      }

      if (lookup.status === "in_progress" && lookup.in_progress_job_id) {
        setPhase({
          kind: "analyzing",
          jobId: lookup.in_progress_job_id,
          canReanalyze: false,
        });
        return;
      }

      // not_found — kick off a new analysis
      const started = await startAnalysis(url);
      if (started.status === "ready" && started.job_id) {
        // Cached hit that lookup missed — fetch the job to get its repo_id
        const job = await getJobStatus(started.job_id);
        if (job.repo_id) {
          const repo = await getRepoDetail(job.repo_id);
          setActiveRepo(repo.id);
          setPhase({ kind: "ready", repo, isStale: false, latestSha: null });
          return;
        }
      }
      setPhase({
        kind: "analyzing",
        jobId: started.job_id,
        canReanalyze: false,
      });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again.";
      setPhase({ kind: "error", message });
    }
  }, [url, setActiveRepo]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  // Handle re-analyze on user request when cached is stale
  const handleReanalyze = useCallback(async () => {
    try {
      setPhase({ kind: "checking" });
      const started = await startAnalysis(url);
      setPhase({
        kind: "analyzing",
        jobId: started.job_id,
        canReanalyze: false,
      });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Could not re-analyze. Try again.";
      setPhase({ kind: "error", message });
    }
  }, [url]);

  // When analysis completes, transition to ready
  const handleJobReady = useCallback(
    async (job: JobStatus) => {
      if (!job.repo_id) return;
      try {
        const repo = await getRepoDetail(job.repo_id);
        setActiveRepo(repo.id);
        setPhase({ kind: "ready", repo, isStale: false, latestSha: null });
      } catch (err) {
        setPhase({
          kind: "error",
          message: "Analysis finished but the result couldn't be loaded.",
        });
      }
    },
    [setActiveRepo],
  );

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-ink-800/60 bg-ink-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2 text-ink-300 hover:text-ink-100 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <GitBranch className="h-4 w-4 text-accent hidden sm:block" />
            </Link>
            <div className="min-w-0">
              <div className="font-mono text-sm truncate">
                <span className="text-ink-400">{owner}/</span>
                <span className="text-ink-50 font-medium">{name}</span>
              </div>
            </div>
          </div>
          <div className="flex-1 max-w-md hidden md:block">
            <UrlInput />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6">
        {phase.kind === "checking" && <CheckingState />}

        {phase.kind === "analyzing" && (
          <AnalysisProgress
            jobId={phase.jobId}
            onReady={handleJobReady}
            onError={(msg) => setPhase({ kind: "error", message: msg })}
          />
        )}

        {phase.kind === "error" && (
          <ErrorState message={phase.message} onRetry={bootstrap} />
        )}

        {phase.kind === "ready" && (
          <ReadyState
            repo={phase.repo}
            isStale={phase.isStale}
            latestSha={phase.latestSha}
            onReanalyze={handleReanalyze}
          />
        )}
      </div>
    </div>
  );
}

// -------- Sub-views --------

function CheckingState() {
  return (
    <div className="flex items-center gap-3 py-8">
      <div className="h-2 w-2 rounded-full bg-accent animate-pulse-slow" />
      <span className="text-sm text-ink-300">Checking for an existing analysis…</span>
    </div>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <div className="mb-4 text-danger text-4xl">·</div>
      <h2 className="text-lg font-medium text-ink-100">Couldn't load this repo</h2>
      <p className="mt-2 text-sm text-ink-400">{message}</p>
      <button
        onClick={onRetry}
        className="mt-6 rounded-md border border-ink-700 bg-ink-800 px-4 py-2 text-sm text-ink-100 hover:bg-ink-700"
      >
        Try again
      </button>
    </div>
  );
}

function ReadyState({
  repo,
  isStale,
  latestSha,
  onReanalyze,
}: {
  repo: RepoDetail;
  isStale: boolean;
  latestSha: string | null;
  onReanalyze: () => void;
}) {
  const githubBase = `https://github.com/${repo.owner}/${repo.name}/blob/${repo.commit_sha}`;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: analysis */}
      <div className="lg:col-span-5 space-y-4 animate-fade-in">
        {isStale && (
          <div className="rounded-lg border border-warn/30 bg-warn/5 p-3 flex items-center justify-between gap-3">
            <div className="flex items-start gap-2 text-xs text-warn">
              <RefreshCw className="h-3.5 w-3.5 mt-0.5" />
              <span>
                New commits since this was analyzed
                {latestSha ? ` (${latestSha.slice(0, 7)})` : ""}.
              </span>
            </div>
            <button
              onClick={onReanalyze}
              className="rounded-md border border-warn/40 bg-warn/10 px-2.5 py-1 text-2xs font-medium text-warn hover:bg-warn/20 flex-shrink-0"
            >
              Re-analyze
            </button>
          </div>
        )}
        <RepoOverviewCard repo={repo} />
        <ModuleGraphCard graph={repo.module_graph} githubBaseUrl={githubBase} />
      </div>

      {/* Right: chat */}
      <div className="lg:col-span-7">
        <ChatPanel repo={repo} githubBaseUrl={githubBase} />
      </div>
    </div>
  );
}
