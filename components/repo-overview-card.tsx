"use client";

import { Star, Github, Package, Layers } from "lucide-react";
import type { RepoDetail } from "@/lib/api";
import { FilePill } from "@/components/ui/file-pill";

interface Props {
  repo: RepoDetail;
}

export function RepoOverviewCard({ repo }: Props) {
  const o = repo.overview;
  if (!o) return null;

  const githubBase = `https://github.com/${repo.owner}/${repo.name}/blob/${repo.commit_sha}`;

  return (
    <section className="rounded-lg border border-ink-800 bg-ink-900/40 overflow-hidden">
      <div className="border-b border-ink-800 bg-ink-900/60 px-4 py-3 flex items-center justify-between">
        <h2 className="text-xs font-medium uppercase tracking-wider text-ink-400">
          Overview
        </h2>
        <a
          href={`https://github.com/${repo.owner}/${repo.name}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs text-ink-400 hover:text-ink-100 transition-colors"
        >
          <Github className="h-3 w-3" />
          {repo.stars != null && repo.stars > 0 && (
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3" />
              {formatStars(repo.stars)}
            </span>
          )}
        </a>
      </div>

      <div className="p-4 space-y-4">
        {/* What it does */}
        <p className="text-sm leading-relaxed text-ink-100">{o.what_it_does}</p>

        {/* Meta row */}
        <div className="flex flex-wrap gap-3 text-2xs">
          {repo.primary_language && (
            <MetaItem label="Language">{repo.primary_language}</MetaItem>
          )}
          {o.architecture_pattern && (
            <MetaItem label="Shape">{o.architecture_pattern}</MetaItem>
          )}
          {repo.files_analyzed != null && repo.total_files_in_repo != null && (
            <MetaItem label="Analyzed">
              {repo.files_analyzed}/{repo.total_files_in_repo} files
            </MetaItem>
          )}
        </div>

        {/* Tech stack */}
        {o.tech_stack.length > 0 && (
          <Section icon={<Package className="h-3 w-3" />} label="Stack">
            <div className="flex flex-wrap gap-1.5">
              {o.tech_stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md bg-ink-800 border border-ink-700 px-2 py-0.5 font-mono text-2xs text-ink-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </Section>
        )}

        {/* Entry points */}
        {o.entry_points.length > 0 && (
          <Section icon={<Layers className="h-3 w-3" />} label="Start reading here">
            <div className="flex flex-col gap-1.5 items-start">
              {o.entry_points.slice(0, 5).map((path) => (
                <FilePill key={path} path={path} githubBaseUrl={githubBase} />
              ))}
            </div>
          </Section>
        )}
      </div>
    </section>
  );
}

function MetaItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="text-ink-500 uppercase tracking-wider">{label}</span>
      <span className="font-mono text-ink-200">{children}</span>
    </div>
  );
}

function Section({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-1.5 text-2xs font-medium uppercase tracking-wider text-ink-400">
        {icon}
        {label}
      </div>
      {children}
    </div>
  );
}

function formatStars(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}
