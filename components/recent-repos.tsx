"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star, Clock } from "lucide-react";
import { listRecentRepos, type RepoSummary } from "@/lib/api";
import { timeAgo } from "@/lib/utils";

export function RecentRepos() {
  const [repos, setRepos] = useState<RepoSummary[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    listRecentRepos(9)
      .then(setRepos)
      .catch(() => setError(true));
  }, []);

  if (error || (repos && repos.length === 0)) return null;

  return (
    <div className="mt-16">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xs font-medium uppercase tracking-wider text-ink-400">
          Recently analyzed
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {(repos || Array.from({ length: 6 })).map((repo, i) =>
          repo ? (
            <RecentRepoCard key={(repo as RepoSummary).id} repo={repo as RepoSummary} />
          ) : (
            <SkeletonCard key={i} />
          ),
        )}
      </div>
    </div>
  );
}

function RecentRepoCard({ repo }: { repo: RepoSummary }) {
  return (
    <Link
      href={`/r/${repo.owner}/${repo.name}`}
      className="group block rounded-lg border border-ink-800 bg-ink-900/40 p-4 transition-all hover:border-ink-700 hover:bg-ink-900"
    >
      <div className="flex items-baseline justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="truncate font-mono text-sm text-ink-100 group-hover:text-accent">
            {repo.owner}/<span className="font-medium">{repo.name}</span>
          </div>
        </div>
        {repo.stars != null && repo.stars > 0 && (
          <div className="flex items-center gap-1 text-2xs text-ink-400 flex-shrink-0">
            <Star className="h-3 w-3" />
            {formatStars(repo.stars)}
          </div>
        )}
      </div>
      {repo.what_it_does && (
        <p className="mt-2 text-xs text-ink-300 line-clamp-2 leading-relaxed">
          {repo.what_it_does}
        </p>
      )}
      <div className="mt-3 flex items-center gap-3 text-2xs text-ink-400">
        {repo.primary_language && (
          <span className="font-mono">{repo.primary_language}</span>
        )}
        <span className="flex items-center gap-1">
          <Clock className="h-2.5 w-2.5" />
          {timeAgo(repo.analyzed_at)}
        </span>
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-lg border border-ink-800 bg-ink-900/40 p-4">
      <div className="h-4 w-2/3 rounded bg-ink-800 animate-pulse" />
      <div className="mt-3 space-y-2">
        <div className="h-3 w-full rounded bg-ink-800/60 animate-pulse" />
        <div className="h-3 w-4/5 rounded bg-ink-800/60 animate-pulse" />
      </div>
    </div>
  );
}

function formatStars(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}
