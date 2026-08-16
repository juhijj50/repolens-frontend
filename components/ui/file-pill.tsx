"use client";

import { cn } from "@/lib/utils";
import { FileCode2 } from "lucide-react";

interface FilePillProps {
  path: string;
  githubBaseUrl?: string; // e.g. https://github.com/owner/repo/blob/main
  className?: string;
}

export function FilePill({ path, githubBaseUrl, className }: FilePillProps) {
  const href = githubBaseUrl
    ? `${githubBaseUrl}/${path}`
    : undefined;

  const content = (
    <>
      <FileCode2 className="h-3 w-3 flex-shrink-0" />
      <span className="truncate">{path}</span>
    </>
  );

  const baseClasses = cn(
    "inline-flex items-center gap-1.5 rounded-md border border-ink-700 bg-ink-800/60 px-2 py-1 font-mono text-2xs text-ink-200 max-w-full",
    href && "hover:border-accent/40 hover:bg-ink-800 hover:text-ink-50 transition-colors",
    className,
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={baseClasses}>
        {content}
      </a>
    );
  }

  return <span className={baseClasses}>{content}</span>;
}
