"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { getJobStatus, type JobStatus } from "@/lib/api";

interface Props {
  jobId: number;
  onReady: (job: JobStatus) => void;
  onError: (message: string) => void;
}

// Stage ordering — mirrors the pipeline in analyzer.py
const STAGES: { key: JobStatus["status"]; label: string; description: string }[] = [
  { key: "pending", label: "Queued", description: "Waiting to start" },
  { key: "fetching", label: "Reading structure", description: "Pulling the file tree from GitHub" },
  { key: "selecting", label: "Choosing files", description: "Picking the ~15 most important files" },
  { key: "chunking", label: "Chunking code", description: "Splitting files into logical pieces" },
  { key: "embedding", label: "Understanding", description: "Building semantic embeddings" },
  { key: "analyzing", label: "Analyzing", description: "Generating overview and module map" },
];

export function AnalysisProgress({ jobId, onReady, onError }: Props) {
  const [job, setJob] = useState<JobStatus | null>(null);
  const stopped = useRef(false);

  useEffect(() => {
    stopped.current = false;
    let timeoutId: ReturnType<typeof setTimeout>;

    const poll = async () => {
      try {
        const status = await getJobStatus(jobId);
        if (stopped.current) return;
        setJob(status);

        if (status.status === "ready") {
          onReady(status);
          return;
        }
        if (status.status === "failed") {
          onError(status.error_message || "Analysis failed for an unknown reason.");
          return;
        }
        timeoutId = setTimeout(poll, 1500);
      } catch (err) {
        if (stopped.current) return;
        // transient errors — keep polling a few more times
        timeoutId = setTimeout(poll, 3000);
      }
    };

    poll();

    return () => {
      stopped.current = true;
      clearTimeout(timeoutId);
    };
  }, [jobId, onReady, onError]);

  const currentIdx = job
    ? STAGES.findIndex((s) => s.key === job.status)
    : 0;

  return (
    <div className="mx-auto max-w-2xl py-12">
      <div className="mb-8">
        <h2 className="text-lg font-medium text-ink-50">Analyzing this repository</h2>
        <p className="mt-1 text-sm text-ink-400">
          This takes 30–90 seconds. First analyses are slower — subsequent visits are instant.
        </p>
      </div>

      <div className="space-y-1">
        {STAGES.map((stage, i) => {
          const isDone = i < currentIdx;
          const isCurrent = i === currentIdx;
          const isPending = i > currentIdx;

          return (
            <motion.div
              key={stage.key}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-3 py-2"
            >
              <div className="mt-1 flex-shrink-0">
                {isDone && (
                  <div className="h-4 w-4 rounded-full border-2 border-accent bg-accent/20 flex items-center justify-center">
                    <div className="h-1.5 w-1.5 rounded-full bg-accent" />
                  </div>
                )}
                {isCurrent && (
                  <div className="h-4 w-4 rounded-full border-2 border-accent">
                    <div className="h-full w-full rounded-full bg-accent/40 animate-pulse" />
                  </div>
                )}
                {isPending && (
                  <div className="h-4 w-4 rounded-full border-2 border-ink-700" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className={
                    isDone || isCurrent
                      ? "text-sm font-medium text-ink-100"
                      : "text-sm text-ink-500"
                  }
                >
                  {stage.label}
                </div>
                <div className="text-xs text-ink-400">
                  {isCurrent && job?.stage_message
                    ? job.stage_message
                    : stage.description}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
