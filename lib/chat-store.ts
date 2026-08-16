/**
 * Chat state store — in-memory only, scoped to a single repo at a time.
 *
 * When the user switches repos, the history is cleared. This matches the
 * "each repo is its own conversation" mental model and prevents accidental
 * cross-repo context leakage in prompts.
 *
 * No persistence to localStorage — this is deliberate. History persisting
 * across sessions is a feature that would need thought about privacy,
 * and for a demo we prefer clean state.
 */
import { create } from "zustand";
import type { ChatMessage } from "./api";

interface ChatState {
  // The repo currently owning the chat history
  activeRepoId: number | null;

  // Messages for the currently active repo
  messages: ChatMessage[];

  // UI state
  isSending: boolean;
  citedFilesByMessageIndex: Record<number, string[]>;

  // Actions
  setActiveRepo: (repoId: number) => void;
  addMessage: (msg: ChatMessage, cited?: string[]) => void;
  setIsSending: (sending: boolean) => void;
  clear: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  activeRepoId: null,
  messages: [],
  isSending: false,
  citedFilesByMessageIndex: {},

  setActiveRepo: (repoId) => {
    // If switching to a different repo, wipe history
    if (get().activeRepoId !== repoId) {
      set({
        activeRepoId: repoId,
        messages: [],
        citedFilesByMessageIndex: {},
        isSending: false,
      });
    }
  },

  addMessage: (msg, cited) => {
    set((state) => {
      const nextMessages = [...state.messages, msg];
      const nextCited = { ...state.citedFilesByMessageIndex };
      if (cited && cited.length > 0) {
        nextCited[nextMessages.length - 1] = cited;
      }
      return {
        messages: nextMessages,
        citedFilesByMessageIndex: nextCited,
      };
    });
  },

  setIsSending: (sending) => set({ isSending: sending }),

  clear: () =>
    set({
      messages: [],
      citedFilesByMessageIndex: {},
      isSending: false,
    }),
}));
