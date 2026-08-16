/**
 * All backend API calls in one place.
 *
 * The backend URL comes from NEXT_PUBLIC_API_URL — set it in .env.local
 * for dev (http://localhost:8000) and in Vercel env vars for prod.
 */

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ---------- Types (mirror the backend Pydantic schemas) ----------

export type LookupStatus =
  | "not_found"
  | "up_to_date"
  | "stale"
  | "in_progress";

export interface RepoLookupResponse {
  status: LookupStatus;
  repo_id: number | null;
  cached_commit_sha: string | null;
  current_commit_sha: string | null;
  in_progress_job_id: number | null;
}

export interface AnalyzeResponse {
  job_id: number;
  status: string;
  cached: boolean;
}

export interface JobStatus {
  job_id: number;
  status:
    | "pending"
    | "fetching"
    | "selecting"
    | "chunking"
    | "embedding"
    | "analyzing"
    | "ready"
    | "failed";
  stage_message: string | null;
  error_message: string | null;
  repo_id: number | null;
}

export interface RepoOverview {
  what_it_does: string;
  tech_stack: string[];
  architecture_pattern: string | null;
  entry_points: string[];
  notable_dependencies: string[];
}

export interface GraphNode {
  id: string;
  label: string;
  files: string[];
}

export interface GraphEdge {
  from: string;
  to: string;
  label: string | null;
}

export interface ModuleGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface RepoDetail {
  id: number;
  owner: string;
  name: string;
  commit_sha: string;
  stars: number | null;
  primary_language: string | null;
  files_analyzed: number | null;
  total_files_in_repo: number | null;
  overview: RepoOverview | null;
  module_graph: ModuleGraph | null;
  analyzed_at: string;
}

export interface RepoSummary {
  id: number;
  owner: string;
  name: string;
  stars: number | null;
  primary_language: string | null;
  what_it_does: string | null;
  analyzed_at: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  answer: string;
  cited_files: string[];
}

// ---------- Error handling ----------

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (typeof body?.detail === "string") message = body.detail;
      else if (Array.isArray(body?.detail))
        message = body.detail.map((d: any) => d.msg || d).join("; ");
    } catch {
      // ignore JSON parse errors
    }
    throw new ApiError(message, res.status);
  }

  return res.json() as Promise<T>;
}

// ---------- Public API ----------

export function lookupRepo(url: string): Promise<RepoLookupResponse> {
  const q = encodeURIComponent(url);
  return request<RepoLookupResponse>(`/repos/by-url?url=${q}`);
}

export function startAnalysis(repoUrl: string): Promise<AnalyzeResponse> {
  return request<AnalyzeResponse>("/analyze", {
    method: "POST",
    body: JSON.stringify({ repo_url: repoUrl }),
  });
}

export function getJobStatus(jobId: number): Promise<JobStatus> {
  return request<JobStatus>(`/jobs/${jobId}`);
}

export function getRepoDetail(repoId: number): Promise<RepoDetail> {
  return request<RepoDetail>(`/repos/${repoId}`);
}

export function listRecentRepos(limit = 12): Promise<RepoSummary[]> {
  return request<RepoSummary[]>(`/repos?limit=${limit}`);
}

export function sendChatMessage(
  repoId: number,
  message: string,
  history: ChatMessage[],
): Promise<ChatResponse> {
  return request<ChatResponse>(`/repos/${repoId}/chat`, {
    method: "POST",
    body: JSON.stringify({ message, history }),
  });
}
