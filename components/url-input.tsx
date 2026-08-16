"use client";

import { useRouter } from "next/navigation";
import { useState, useCallback } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { parseGithubUrl } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface UrlInputProps {
  autoFocus?: boolean;
  size?: "default" | "large";
  placeholder?: string;
}

export function UrlInput({
  autoFocus = true,
  size = "large",
  placeholder = "github.com/owner/repo or paste a full URL",
}: UrlInputProps) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = useCallback(() => {
    setError(null);
    const parsed = parseGithubUrl(value);
    if (!parsed) {
      setError(
        "That doesn't look like a GitHub URL. Try `owner/repo` or a full github.com URL.",
      );
      return;
    }
    setSubmitting(true);
    router.push(`/r/${parsed.owner}/${parsed.name}`);
  }, [value, router]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !submitting) submit();
  };

  return (
    <div className="w-full">
      <div
        className={cn(
          "flex items-center gap-2 rounded-lg border bg-ink-900/80 backdrop-blur-sm transition-colors",
          size === "large" ? "p-2" : "p-1.5",
          error
            ? "border-danger/50"
            : "border-ink-700 focus-within:border-accent/50 focus-within:shadow-[0_0_0_4px_rgba(94,234,212,0.08)]",
        )}
      >
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          onKeyDown={onKeyDown}
          autoFocus={autoFocus}
          placeholder={placeholder}
          disabled={submitting}
          spellCheck={false}
          autoComplete="off"
          className={cn(
            "flex-1 bg-transparent px-3 outline-none text-ink-50 placeholder:text-ink-400 font-mono",
            size === "large" ? "h-11 text-base" : "h-8 text-sm",
          )}
        />
        <button
          onClick={submit}
          disabled={submitting || !value.trim()}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md bg-accent px-4 font-medium text-ink-950 hover:bg-accent-dim disabled:opacity-40 disabled:cursor-not-allowed transition-colors",
            size === "large" ? "h-9 text-sm" : "h-7 text-xs px-3",
          )}
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              Analyze
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
      {error && (
        <p className="mt-2 text-sm text-danger animate-fade-in">{error}</p>
      )}
    </div>
  );
}
