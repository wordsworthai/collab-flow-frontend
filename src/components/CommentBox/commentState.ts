import { create } from "zustand";
import { Comment, Media, ViewType } from "./types";
import { fetchCommentsFromBackend } from "../../api/commentApi";
import { generatePositionsForQAComments } from "./generatePositionsForQAComments";
import { isMobile } from "../BottomToolbar/utils";

interface CommentState {
  isCommentingEnabled: boolean;
  comments: Comment[];
  updateMedia: (
    commentId: string,
    threadId: string,
    updatedMedia: Media
  ) => { comments: Comment[] };
  deleteMedia: (
    commentId: string,
    threadId: string,
    updatedMedia: Media
  ) => { comments: Comment[] };
  addMedia: (
    commentId: string,
    threadId: string,
    updatedMedia: Media
  ) => { comments: Comment[] };
  filteredComments: Comment[];
  toggleCommenting: (toggle: boolean) => void;
  fetchComments: (pageUrl: string, role: string) => Promise<void>;
  filterComments: (filter: string) => {
    filter: string;
    filteredComments: Comment[];
  };
  comment: string;
  filter: string;
  set: (newState: Partial<CommentState>) => void;
}

const useCommentState = create<CommentState>((set: any) => ({
  isCommentingEnabled: true,
  comments: [],
  updateMedia: (commentId: string, threadId: string, updatedMedia: Media) =>
    set((state: CommentState) => {
      const updatedComments = state.comments.map((comment) => {
        if (comment.id === commentId) {
          return {
            ...comment,
            threads: comment.threads.map((thread) => {
              if (thread.id === threadId) {
                return {
                  ...thread,
                  media: thread.media.map((media) =>
                    media.id === updatedMedia.id ? updatedMedia : media
                  ),
                };
              }
              return thread;
            }),
          };
        }
        return comment;
      });
      return { comments: updatedComments };
    }),
  deleteMedia: (commentId: string, threadId: string, updatedMedia: Media) =>
    set((state: CommentState) => {
      const updatedComments = state.comments.map((comment) => {
        if (comment.id === commentId) {
          return {
            ...comment,
            threads: comment.threads.map((thread) => {
              if (thread.id === threadId) {
                return {
                  ...thread,
                  media: thread.media.filter(
                    (media) => media.id != updatedMedia.id
                  ),
                };
              }
              return thread;
            }),
          };
        }
        return comment;
      });
      return { comments: updatedComments };
    }),
  addMedia: (commentId: string, threadId: string, newMedia: Media) =>
    set((state: CommentState) => {
      const updatedComments = state.comments.map((comment) => {
        if (comment.id === commentId) {
          return {
            ...comment,
            threads: comment.threads.map((thread) => {
              if (thread.id === threadId) {
                return {
                  ...thread,
                  media: [...thread.media, newMedia],
                };
              }
              return thread;
            }),
          };
        }
        return comment;
      });
      return { comments: updatedComments };
    }),
  filteredComments: [],
  filter: "unresolved_only",
  toggleCommenting: (toggle) =>
    set({
      isCommentingEnabled: toggle,
    }),
  fetchComments: async (pageUrl: string, role: string) => {
    try {
      let deviceType = isMobile() ? ViewType.Mobile : ViewType.Desktop;
      const allComments = await fetchCommentsFromBackend(pageUrl, role);
      const regularComments = allComments.filter(
        (comment: Comment) => comment.role !== "QA_AGENT"
      );

      const isMarketerFacing = process.env.REACT_MARKETER_FACING === "true";
      const qaComments = !isMarketerFacing
        ? allComments.filter((comment: Comment) => comment.role === "QA_AGENT")
        : [];

      const processedQAComments =
        qaComments.length > 0 ? generatePositionsForQAComments(qaComments) : [];

      const comments = isMarketerFacing
        ? regularComments
        : [...regularComments, ...processedQAComments];

      const filteredComments = comments.filter(
        (comment: Comment) =>
          !comment.is_resolved && comment.view_type === deviceType
      );

      set({ comments, filteredComments });
    } catch (error) {
      console.error("Failed to fetch comments:", error);
    }
  },
  filterComments: (filter: string) =>
    set((state: CommentState) => {
      let filteredComments = state.comments;
      switch (filter) {
        case "all":
          break;
        case "resolved_only":
          filteredComments = state.comments.filter(
            (comment) => comment.is_resolved
          );
          break;
        case "unresolved_only":
          filteredComments = state.comments.filter(
            (comment) => !comment.is_resolved
          );
          break;

        case "developer_desktop":
          filteredComments = state.comments.filter(
            (comment) =>
              comment.role === "DEVELOPER" && comment.device_type === "Desktop"
          );
          break;
        case "developer_mobile":
          filteredComments = state.comments.filter(
            (comment) =>
              comment.role === "DEVELOPER" && comment.device_type === "Desktop"
          );
          break;

        case "designer_desktop":
          filteredComments = state.comments.filter(
            (comment) =>
              comment.role === "DESIGNER" && comment.device_type === "Desktop"
          );
          break;
        case "designer_mobile":
          filteredComments = state.comments.filter(
            (comment) =>
              comment.role === "DESIGNER" && comment.device_type === "Desktop"
          );
          break;
        case "hide_all":
          filteredComments = [];
          break;

        default:
          break;
      }
      return { filter, filteredComments };
    }),
  comment: "",
  set: (newState) => set((state: CommentState) => ({ ...state, ...newState })),
}));

export default useCommentState;
