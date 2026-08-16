"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, Loader2, Sparkles, MessageSquare, Trash2 } from "lucide-react";
import type { RepoDetail } from "@/lib/api";
import { sendChatMessage, ApiError } from "@/lib/api";
import { useChatStore } from "@/lib/chat-store";
import { FilePill } from "@/components/ui/file-pill";
import { cn } from "@/lib/utils";

interface Props {
  repo: RepoDetail;
  githubBaseUrl: string;
}

const SUGGESTED_QUESTIONS = [
  "What does this project actually do?",
  "How is the code organized?",
  "How does authentication work?",
  "What are the main entry points?",
  "What could go wrong with this code?",
];

export function ChatPanel({ repo, githubBaseUrl }: Props) {
  const messages = useChatStore((s) => s.messages);
  const isSending = useChatStore((s) => s.isSending);
  const setIsSending = useChatStore((s) => s.setIsSending);
  const addMessage = useChatStore((s) => s.addMessage);
  const clear = useChatStore((s) => s.clear);
  const citedFilesByIndex = useChatStore((s) => s.citedFilesByMessageIndex);
  const activeRepoId = useChatStore((s) => s.activeRepoId);

  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isSending]);

  const submit = useCallback(
    async (message: string) => {
      const trimmed = message.trim();
      if (!trimmed || isSending) return;
      // Guard: this repo must be the active one
      if (activeRepoId !== repo.id) return;

      setError(null);
      setInput("");

      // Add user message immediately
      addMessage({ role: "user", content: trimmed });
      setIsSending(true);

      try {
        // Send history from THIS repo only (chat-store already scopes it)
        const historyToSend = useChatStore.getState().messages;
        // Note: we just added the user message, so historyToSend already
        // includes it. The backend expects history to be *before* the
        // current message, so slice off the last one.
        const priorHistory = historyToSend.slice(0, -1);

        const res = await sendChatMessage(repo.id, trimmed, priorHistory);
        addMessage({ role: "assistant", content: res.answer }, res.cited_files);
      } catch (err) {
        const message =
          err instanceof ApiError
            ? err.message
            : "The chat request failed. Try again in a moment.";
        setError(message);
      } finally {
        setIsSending(false);
        // refocus for continued conversation
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    },
    [addMessage, isSending, repo.id, activeRepoId, setIsSending],
  );

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit(input);
    }
  };

  const showEmpty = messages.length === 0 && !isSending;

  return (
    <section className="flex h-[calc(100vh-8rem)] min-h-[500px] flex-col rounded-lg border border-ink-800 bg-ink-900/40 overflow-hidden">
      {/* Header */}
      <div className="border-b border-ink-800 bg-ink-900/60 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-3 w-3 text-accent" />
          <h2 className="text-xs font-medium uppercase tracking-wider text-ink-400">
            Chat with <span className="font-mono normal-case text-ink-200">{repo.owner}/{repo.name}</span>
          </h2>
        </div>
        {messages.length > 0 && (
          <button
            onClick={() => {
              clear();
              inputRef.current?.focus();
            }}
            className="flex items-center gap-1 text-2xs text-ink-500 hover:text-ink-300 transition-colors"
            title="Clear conversation"
          >
            <Trash2 className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {showEmpty ? (
          <EmptyState onPick={(q) => submit(q)} />
        ) : (
          <div className="p-4 space-y-6">
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <MessageBubble
                  key={i}
                  role={msg.role}
                  content={msg.content}
                  citedFiles={citedFilesByIndex[i]}
                  githubBaseUrl={githubBaseUrl}
                />
              ))}
            </AnimatePresence>
            {isSending && <ThinkingBubble repoName={`${repo.owner}/${repo.name}`} />}
          </div>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div className="border-t border-danger/30 bg-danger/5 px-4 py-2 text-xs text-danger animate-fade-in">
          {error}
        </div>
      )}

      {/* Input */}
      <div className="border-t border-ink-800 bg-ink-900/60 p-3">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={`Ask about ${repo.name}…`}
            rows={1}
            disabled={isSending}
            className="flex-1 resize-none rounded-md border border-ink-700 bg-ink-800 px-3 py-2 text-sm text-ink-50 placeholder:text-ink-500 focus:border-accent/50 focus:outline-none focus:ring-4 focus:ring-accent/[0.08] disabled:opacity-50 max-h-32"
            style={{
              // Auto-grow behavior via CSS
              minHeight: "38px",
            }}
          />
          <button
            onClick={() => submit(input)}
            disabled={isSending || !input.trim()}
            className="h-[38px] w-[38px] flex-shrink-0 rounded-md bg-accent text-ink-950 hover:bg-accent-dim disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
            title="Send"
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowUp className="h-4 w-4" />
            )}
          </button>
        </div>
        <div className="mt-1.5 text-2xs text-ink-500">
          Enter to send, Shift+Enter for a new line
        </div>
      </div>
    </section>
  );
}

// -------- Empty state --------

function EmptyState({ onPick }: { onPick: (q: string) => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-8 text-center">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-accent/10 border border-accent/20">
        <Sparkles className="h-5 w-5 text-accent" />
      </div>
      <h3 className="text-sm font-medium text-ink-100">
        Ask anything about this codebase
      </h3>
      <p className="mt-1 text-xs text-ink-400 max-w-sm">
        Every answer is grounded in the actual code, with file citations.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-1.5 max-w-lg">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => onPick(q)}
            className="rounded-md border border-ink-800 bg-ink-900/60 px-3 py-1.5 text-xs text-ink-300 hover:border-ink-700 hover:bg-ink-800 hover:text-ink-100 transition-colors"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}

// -------- Message bubbles --------

function MessageBubble({
  role,
  content,
  citedFiles,
  githubBaseUrl,
}: {
  role: "user" | "assistant";
  content: string;
  citedFiles?: string[];
  githubBaseUrl: string;
}) {
  const isUser = role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn("flex flex-col", isUser ? "items-end" : "items-start")}
    >
      <div
        className={cn(
          "max-w-[92%] rounded-lg",
          isUser
            ? "bg-ink-700/60 border border-ink-600 px-3.5 py-2 text-sm text-ink-50"
            : "text-ink-100",
        )}
      >
        {isUser ? (
          <div className="whitespace-pre-wrap">{content}</div>
        ) : (
          <div className="prose-chat text-sm">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // Kill any raw HTML in LLM output for safety
                script: () => null,
                iframe: () => null,
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        )}
      </div>

      {citedFiles && citedFiles.length > 0 && !isUser && (
        <div className="mt-2 flex flex-wrap gap-1.5 max-w-[92%]">
          {citedFiles.map((f) => (
            <FilePill key={f} path={f} githubBaseUrl={githubBaseUrl} />
          ))}
        </div>
      )}
    </motion.div>
  );
}

function ThinkingBubble({ repoName }: { repoName: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center gap-2 text-xs text-ink-400"
    >
      <div className="flex items-center gap-1">
        <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" style={{ animationDelay: "0ms" }} />
        <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" style={{ animationDelay: "150ms" }} />
        <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" style={{ animationDelay: "300ms" }} />
      </div>
      <span>
        <span className="font-mono text-ink-300">{repoName}</span> is reading the code…
      </span>
    </motion.div>
  );
}
