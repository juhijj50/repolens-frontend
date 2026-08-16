import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Parse a GitHub URL (or shorthand) into { owner, name } for building
 * our internal /r/[owner]/[name] route. Mirrors the backend parser but
 * done client-side for immediate routing.
 */
export function parseGithubUrl(
  input: string,
): { owner: string; name: string } | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // owner/repo shorthand
  const shortMatch = trimmed.match(/^([\w.-]+)\/([\w.-]+)$/);
  if (shortMatch) {
    return { owner: shortMatch[1], name: stripGit(shortMatch[2]) };
  }

  // ssh
  const sshMatch = trimmed.match(/^git@github\.com:([\w.-]+)\/([\w.-]+)/);
  if (sshMatch) {
    return { owner: sshMatch[1], name: stripGit(sshMatch[2]) };
  }

  // https URL
  try {
    const u = new URL(trimmed);
    if (u.hostname !== "github.com" && u.hostname !== "www.github.com") {
      return null;
    }
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    return { owner: parts[0], name: stripGit(parts[1]) };
  } catch {
    return null;
  }
}

function stripGit(name: string): string {
  return name.endsWith(".git") ? name.slice(0, -4) : name;
}

/**
 * Build a canonical GitHub URL from owner/name — used when we route to
 * /r/[owner]/[name] and need to send the full URL back to the API.
 */
export function githubUrlFor(owner: string, name: string): string {
  return `https://github.com/${owner}/${name}`;
}

/**
 * Short-form time ago ("3m", "2h", "5d"). Used in the recent-repos list.
 */
export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diffSec = Math.max(0, Math.floor((now - then) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  const mo = Math.floor(day / 30);
  if (mo < 12) return `${mo}mo ago`;
  return `${Math.floor(mo / 12)}y ago`;
}
