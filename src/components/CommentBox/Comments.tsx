import React, { useState, useEffect, useRef } from "react";
import CommentBox from "./CommentBox";
import { Comment, SectionDetails, ViewType } from "./types";
import {
  commentIconWithBorderAndShadow,
  resolvedCommentIconWithBorderAndShadow,
} from "./CommentIcons";
import useCommentState from "./commentState";
import useCommonState from "../Common/state";
import { navigateToComment } from "./CommentsPanel";
import {
  createHandleClick,
  handleKeyDown,
  handleSelectionChange,
  handleCommentIconClick,
} from "./eventHandlers";
import {
  deleteComment,
  saveCommentToBackend,
  updateCommentToBackend,
} from "../../api/commentApi";
import CommentIconTrigger from "./CommentIconTrigger";
import CommentItem from "./CommentItem";
import { v4 as uuidv4 } from "uuid";
import { isMobile } from "../BottomToolbar/utils";

interface CommentsProps {
  shadowRoot: ShadowRoot;
}

export interface CommentBoxState {
  x: number;
  y: number;
  selectedText?: string;
  sectionId: string;
  id: any;
}

const Comments: React.FC<CommentsProps> = ({ shadowRoot }) => {
  const [commentBoxOpen, setCommentBoxOpen] = useState<CommentBoxState | null>(
    null
  );
  const [openCommentIds, setOpenCommentIds] = useState<string[]>([]);
  const [commentIconVisible, setCommentIconVisible] = useState<boolean>(false);
  const [commentIconPosition, setCommentIconPosition] = useState<{
    x: number;
    y: number;
  }>({ x: 0, y: 0 });

  const {
    isCommentingEnabled,
    fetchComments,
    filteredComments,
    filterComments,
    comments,
    filter,
  } = useCommentState();
  const { latest_page_info, credential_id, role } = useCommonState();
  const urlWithParams = latest_page_info.page_link;

  function removeQueryParams(url: string) {
    let index = url.indexOf("?");
    if (index !== -1) {
      return url.substring(0, index);
    }
    return url;
  }
  const pageUrl = removeQueryParams(urlWithParams);

  const commentBoxRefs = useRef<Map<string, React.RefObject<HTMLDivElement>>>(
    new Map()
  );

  useEffect(() => {
    if (pageUrl) {
      fetchComments(pageUrl, role);
    }
  }, [fetchComments, pageUrl, role]);

  useEffect(() => {
    setOpenCommentIds([]);
  }, [commentBoxOpen]);

  useEffect(() => {
    filterComments(filter);
  }, [comments, filterComments, filter]);

  useEffect(() => {
    const clickHandler = createHandleClick(
      isCommentingEnabled,
      commentBoxRefs,
      setCommentBoxOpen,
      setOpenCommentIds,
      openCommentIds,
      commentBoxOpen,
      latest_page_info.section_mapping
    );

    const eventName = "click";
    document.addEventListener(eventName, clickHandler);
    return () => document.removeEventListener(eventName, clickHandler);
  }, [
    isCommentingEnabled,
    commentBoxOpen,
    openCommentIds,
    latest_page_info.section_mapping,
  ]);

  useEffect(() => {
    const keyDownHandler = handleKeyDown(
      setCommentBoxOpen,
      latest_page_info.section_mapping
    );
    const selectionChangeHandler = () =>
      handleSelectionChange(setCommentIconVisible, setCommentIconPosition);

    document.addEventListener("keydown", keyDownHandler);
    document.addEventListener("selectionchange", selectionChangeHandler);

    return () => {
      document.removeEventListener("keydown", keyDownHandler);
      document.removeEventListener("selectionchange", selectionChangeHandler);
    };
  }, [commentIconVisible, latest_page_info]);

  useEffect(() => {
    const handleScrollToComment = (event: MessageEvent) => {
      if (event.data.type === "SCROLL_TO_COMMENT" && event.data.commentId) {
        navigateToComment(event.data.commentId);
      }
    };

    window.addEventListener("message", handleScrollToComment);

    return () => {
      window.removeEventListener("message", handleScrollToComment);
    };
  }, []);

  const onSaveComment = async (newComment: Comment) => {
    let now = new Date();
    const existingComment = comments.find(
      (comment) => comment.id === newComment.id
    );
    if (existingComment) {
      const updatedComment = {
        ...existingComment,
        threads: newComment.threads,
      };
      await updateComment(updatedComment);
    } else {
      now = new Date();
      console.log(
        `making api call to save comment at ${now.toISOString()} (${performance
          .now()
          .toFixed(2)}ms)`
      );
      await saveCommentToBackend(newComment);
    }
    now = new Date();
    console.log(
      `sending event to parent to refresh comments panel at ${now.toISOString()} (${performance
        .now()
        .toFixed(2)}ms)`
    );
    window.parent.postMessage(
      {
        type: "REFRESH_COMMENTS_PANEL",
      },
      "*"
    );
  };

  const updateComment = async (updatedComment: Comment) => {
    await updateCommentToBackend(updatedComment);
    window.parent.postMessage(
      {
        type: "REFRESH_COMMENTS_PANEL",
      },
      "*"
    );
  };

  const handleDeleteComment = async (commentId: string) => {
    setCommentBoxOpen(null);
    await deleteComment(commentId);
    window.parent.postMessage(
      {
        type: "REFRESH_COMMENTS_PANEL",
      },
      "*"
    );
  };

  const handleCloseCommentBox = (commentId: string) => {
    setOpenCommentIds((prev) => prev.filter((id) => id !== commentId));
  };

  const handleCommentClick = (comment: Comment, event: React.MouseEvent) => {
    event.stopPropagation();
    setCommentBoxOpen(null);
    setOpenCommentIds([comment.id]);
  };

  const getOrCreateRef = (id: string) => {
    if (!commentBoxRefs.current.has(id)) {
      commentBoxRefs.current.set(id, React.createRef<HTMLDivElement>());
    }
    return commentBoxRefs.current.get(id)!;
  };

  return (
    <div id="comments">
      {commentBoxOpen && (
        <CommentBox
          ref={getOrCreateRef("new")}
          shadowRoot={shadowRoot}
          x={commentBoxOpen.x}
          y={commentBoxOpen.y}
          sectionId={commentBoxOpen.sectionId}
          closeCommentBox={() => setCommentBoxOpen(null)}
          onSaveComment={onSaveComment}
          initialComment={{
            id: uuidv4(),
            x: commentBoxOpen.x,
            y: commentBoxOpen.y,
            section_id: commentBoxOpen.sectionId,
            is_resolved: false,
            threads: [],
            view_type: isMobile() ? ViewType.Mobile : ViewType.Desktop,
            credential_id: credential_id,
            user_id: localStorage.getItem("wwaiCollabUserId"),
            assignee_type: "DESIGNER",
          }}
          initialInput={commentBoxOpen.selectedText || ""}
          onDeleteComment={handleDeleteComment}
          id={commentBoxOpen.id}
        />
      )}
      {commentIconVisible && !commentBoxOpen && (
        <CommentIconTrigger
          position={commentIconPosition}
          onClick={(event) =>
            handleCommentIconClick(
              event,
              setCommentBoxOpen,
              commentIconPosition,
              setCommentIconVisible,
              latest_page_info.section_mapping
            )
          }
        />
      )}
      {filteredComments
        .filter((comment) => {
          const commentViewType = comment.view_type || ViewType.Desktop;
          return (
            commentViewType ===
            (isMobile() ? ViewType.Mobile : ViewType.Desktop)
          );
        })
        .map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            isOpen={openCommentIds.includes(comment.id) && !commentBoxOpen}
            shadowRoot={shadowRoot}
            getOrCreateRef={getOrCreateRef}
            closeCommentBox={handleCloseCommentBox}
            onSaveComment={updateComment}
            onDeleteComment={handleDeleteComment}
            handleCommentClick={handleCommentClick}
            resolvedIconHTML={resolvedCommentIconWithBorderAndShadow}
            unresolvedIconHTML={commentIconWithBorderAndShadow}
            sectionDetails={comment.section_details as SectionDetails}
          />
        ))}
    </div>
  );
};

export default Comments;
