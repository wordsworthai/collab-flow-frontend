import {
  forwardRef,
  useImperativeHandle,
  useState,
  useRef,
  useEffect,
} from "react";
import { v4 as uuidv4 } from "uuid";
import {
  commentIcon,
  resolvedCommentIconWithBorderAndShadow,
} from "./CommentIcons";
import {
  Comment,
  createComment,
  Thread,
  Media,
  ViewType,
  AssigneeType,
} from "./types";
import TextThread from "../Thread/TextThread";
import ThreadInput from "../Thread/ThreadInput";
import useCommonState from "../Common/state";
import { BsCheckCircle } from "react-icons/bs";
import { CgUndo } from "react-icons/cg";
import { IoCloseCircleOutline } from "react-icons/io5";
import { isMobile } from "../BottomToolbar/utils";

interface CommentBoxProps {
  shadowRoot: ShadowRoot;
  x: number;
  y: number;
  closeCommentBox: () => void;
  onSaveComment: (newComment: Comment) => void;
  onDeleteComment: (commentId: string) => void;
  initialComment?: Comment;
  initialInput?: string;
  sectionId: string;
  id: any;
}

const CommentBox = forwardRef<HTMLDivElement, CommentBoxProps>(
  (
    {
      x,
      y,
      closeCommentBox,
      initialComment,
      onSaveComment,
      initialInput,
      sectionId,
      onDeleteComment,
      id,
    },
    ref
  ) => {
    const commonState = useCommonState.getState();
    const [isExistingComment, setIsExistingComment] = useState(false);
    const [comment, setComment] = useState<Comment>(() => {
      if (initialInput !== "") {
        setIsExistingComment(true);
        return initialComment;
      }

      return createComment(
        x,
        y,
        false,
        [],
        sectionId,
        isMobile() ? ViewType.Mobile : ViewType.Desktop,
        commonState.credential_id,
        localStorage.getItem("wwaiCollabUserId"),
        "DESIGNER"
      );
    });

    const rolePermissions = new Map([
      [
        "ADMIN",
        {
          canView: true,
          canComment: true,
          canEditOwnComment: true,
          canEditAnyComment: true,
          canResolveOwnComment: true,
          canResolveAnyComment: true,
          canDeleteComment: true,
          canDeleteAnyComment: true,
        },
      ],
      [
        "DEVELOPER",
        {
          canView: true,
          canComment: true,
          canEditOwnComment: true,
          canEditAnyComment: false,
          canResolveOwnComment: false,
          canResolveAnyComment: false,
          canDeleteComment: true,
          canDeleteAnyComment: false,
        },
      ],
      [
        "DESIGNER",
        {
          canView: true,
          canComment: true,
          canEditOwnComment: true,
          canEditAnyComment: false,
          canResolveOwnComment: false,
          canResolveAnyComment: false,
          canDeleteComment: true,
          canDeleteAnyComment: false,
        },
      ],
      [
        "MARKETER",
        {
          canView: true,
          canComment: true,
          canEditOwnComment: true,
          canEditAnyComment: false,
          canResolveOwnComment: true,
          canResolveAnyComment: true,
          canDeleteComment: true,
          canDeleteAnyComment: false,
        },
      ],
    ]);

    const { user, role, credential_id } = useCommonState();

    const getCommentPermissions = (
      isCommentCreator: boolean,
      permissions:
        | {
            canView: boolean;
            canComment: boolean;
            canEditOwnComment: boolean;
            canEditAnyComment: boolean;
            canResolveOwnComment: boolean;
            canResolveAnyComment: boolean;
            canDeleteComment: boolean;
            canDeleteAnyComment: boolean;
          }
        | undefined
    ) => {
      if (!permissions)
        return {
          canEdit: false,
          canResolve: false,
          canDelete: false,
        };

      return {
        canEdit: isCommentCreator
          ? permissions.canEditOwnComment
          : permissions.canEditAnyComment,
        canResolve: isCommentCreator
          ? permissions.canResolveOwnComment
          : permissions.canResolveAnyComment,
        canDelete: isCommentCreator
          ? permissions.canDeleteComment
          : permissions.canDeleteAnyComment,
      };
    };

    const canPerformAction = (
      comment: Comment,
      role: string,
      credential_id: string
    ) => {
      const isCommentCreator =
        String(credential_id) === String(comment.credential_id);
      const permissions = rolePermissions.get(role);
      return getCommentPermissions(isCommentCreator, permissions);
    };

    const { canEdit, canResolve, canDelete } = canPerformAction(
      comment,
      role,
      credential_id
    );

    const [currentThread, setCurrentThread] = useState<Thread>({
      id: uuidv4(),
      user,
      comment: initialInput || "",
      media: [],
      timestamp: Date.now(),
    });
    const [editingThreadId, setEditingThreadId] = useState("");

    useImperativeHandle(ref, () => localRef.current);

    const localRef = useRef<HTMLDivElement>(null!);
    const [isNearRightEdge, setIsNearRightEdge] = useState(false);
    const [commentBoxWidth, setCommentBoxWidth] = useState(300);

    useEffect(() => {
      if (!localRef.current) return;

      const calculatePosition = () => {
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const ICON_WIDTH = 20;
        const VERTICAL_OFFSET = 5;
        const MIN_MARGIN = 20;

        const maxWidth = Math.min(300, viewportWidth * 0.8);
        setCommentBoxWidth(maxWidth);

        const centerZoneStart = viewportWidth * 0.35;
        const centerZoneEnd = viewportWidth * 0.65;
        const isInCenterZone = x >= centerZoneStart && x <= centerZoneEnd;

        let newX = x;
        let newY = y + VERTICAL_OFFSET;

        if (isInCenterZone) {
          newX = Math.max(
            MIN_MARGIN,
            Math.min(x - maxWidth / 2, viewportWidth - maxWidth - MIN_MARGIN)
          );
          setIsNearRightEdge(false);
        } else if (x + ICON_WIDTH + maxWidth > viewportWidth - MIN_MARGIN) {
          newX = Math.max(MIN_MARGIN, x - maxWidth);
          setIsNearRightEdge(true);
        } else {
          newX = x + ICON_WIDTH;
          setIsNearRightEdge(false);
        }

        const boxHeight = 210;
        if (newY + boxHeight > viewportHeight + window.scrollY) {
          newY = Math.max(MIN_MARGIN, y - boxHeight);
        }

        requestAnimationFrame(() => {
          if (localRef.current) {
            localRef.current.style.left = `${newX}px`;
            localRef.current.style.top = `${newY}px`;
            localRef.current.style.width = `${maxWidth}px`;
          }
        });
      };

      calculatePosition();

      // Add resize listener
      window.addEventListener("resize", calculatePosition);
      return () => window.removeEventListener("resize", calculatePosition);
    }, [x, y]);

    const handleAddOrUpdateThreadMedia = (
      threadId: string,
      newMedia: Media
    ) => {
      if (threadId === currentThread.id) {
        // Update currentThread if the threadId matches
        setCurrentThread((prevThread) => ({
          ...prevThread,
          media: prevThread.media.some((media) => media.id === newMedia.id)
            ? prevThread.media.map((media) =>
                media.id === newMedia.id ? newMedia : media
              )
            : [...prevThread.media, newMedia],
        }));
      } else {
        // Normal flow for other threads
        setComment((prevComment) => ({
          ...prevComment,
          threads: prevComment.threads.map((thread) =>
            thread.id === threadId
              ? {
                  ...thread,
                  media: thread.media.some((media) => media.id === newMedia.id)
                    ? thread.media.map((media) =>
                        media.id === newMedia.id ? newMedia : media
                      )
                    : [...thread.media, newMedia],
                }
              : thread
          ),
        }));
      }
    };

    const handleRemoveMedia = (threadId: string, mediaId: string) => {
      if (threadId === currentThread.id) {
        // Update currentThread if the threadId matches
        setCurrentThread((prevThread) => ({
          ...prevThread,
          media: prevThread.media.filter((item) => item.id !== mediaId),
        }));
      } else {
        // Normal flow for other threads
        setComment((prevComment) => ({
          ...prevComment,
          threads: prevComment.threads.map((thread) =>
            thread.id === threadId
              ? {
                  ...thread,
                  media: thread.media.filter((item) => item.id !== mediaId),
                }
              : thread
          ),
        }));
      }
    };

    const handleCommentChange = (threadId: string, newComment: string) => {
      if (threadId === currentThread.id) {
        // Update currentThread if the threadId matches
        setCurrentThread((prevThread) => ({
          ...prevThread,
          comment: newComment,
        }));
      } else {
        // Normal flow for other threads
        setComment((prevComment) => ({
          ...prevComment,
          threads: prevComment.threads.map((thread) =>
            thread.id === threadId ? { ...thread, comment: newComment } : thread
          ),
        }));
      }
    };

    const handleSaveCommentClick = (
      threadId: string,
      comment: string,
      media: Media[],
      assignee_type: AssigneeType,
      is_marketer_accessible: boolean,
      is_published: boolean = false
    ) => {
      setComment((prevComment) => {
        let updatedThreads;

        const existingThreadIndex = prevComment.threads.findIndex(
          (t) => t.id === threadId
        );

        if (existingThreadIndex !== -1) {
          updatedThreads = prevComment.threads.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  comment,
                  media,
                  timestamp: Date.now(),
                  role: role,
                  marketer_initiated:
                    commonState.role == "MARKETER" ? true : false,
                }
              : t
          );
        } else {
          updatedThreads = [
            ...prevComment.threads,
            {
              id: threadId,
              user,
              comment,
              media,
              timestamp: Date.now(),
              role: role,
              marketer_initiated: commonState.role == "MARKETER" ? true : false,
              reviewed: false,
            },
          ];
        }

        const updatedComment = {
          ...prevComment,
          threads: updatedThreads,
          viewType: isMobile() ? ViewType.Mobile : ViewType.Desktop,
          assignee_type,
          is_marketer_accessible,
          is_published,
        };

        onSaveComment(updatedComment);
        return updatedComment;
      });

      setCurrentThread({
        id: uuidv4(),
        user,
        comment: "",
        media: [],
        timestamp: Date.now(),
      });

      setEditingThreadId("");
    };

    const handleMarkResolved = async () => {
      setComment((prevComment) => {
        const updatedComment = {
          ...prevComment,
          is_resolved: !prevComment.is_resolved,
        };
        onSaveComment(updatedComment);
        return updatedComment;
      });
    };

    const handleEdit = (threadId: string) => {
      setEditingThreadId(threadId);
    };

    const handleDelete = (threadId: string) => {
      setComment((prevComment) => {
        // Remove the specified thread
        const updatedThreads = prevComment.threads.filter(
          (t) => t.id !== threadId
        );

        if (updatedThreads.length === 0) {
          onDeleteComment(prevComment.id);
          return prevComment;
        } else {
          const updatedComment = {
            ...prevComment,
            threads: updatedThreads,
          };

          onSaveComment(updatedComment);
          return updatedComment;
        }
      });
    };

    const getFilteredThreads = () => {
      if (role === "MARKETER") {
        return comment.threads.filter(
          (thread) =>
            thread.marketer_initiated === true ||
            (thread.reviewed && thread.reviewed === true)
        );
      }
      return comment.threads;
    };

    let filteredThreads = getFilteredThreads();

    return (
      <div id={id}>
        <div
          className="comment-box-comment-icon"
          onClick={closeCommentBox}
          style={{
            cursor: "pointer",
            position: "absolute",
            left: `${x}px`,
            top: `${y}px`,
            zIndex: 10000,
          }}
        >
          <div
            dangerouslySetInnerHTML={{
              __html: comment.is_resolved
                ? resolvedCommentIconWithBorderAndShadow
                : commentIcon,
            }}
          />
        </div>
        <div
          className="comment"
          style={{
            position: "absolute",
            zIndex: Number.MAX_SAFE_INTEGER,
          }}
          ref={localRef}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="comment-box"
            style={{
              position: "absolute",
              top: "25px",
              right: isNearRightEdge ? "0px" : "auto",
              left: isNearRightEdge ? "auto" : "2px",
              width: `${commentBoxWidth}px`,
            }}
          >
            <div className="comment-action-buttons">
              {comment.threads.length !== 0 && canResolve && (
                <button
                  className="mark-resolved-button"
                  onClick={handleMarkResolved}
                >
                  {comment.is_resolved ? (
                    <CgUndo className="tool-icons" />
                  ) : (
                    <BsCheckCircle className="tool-icons" />
                  )}
                  <span className="tooltip">
                    {comment.is_resolved ? "Re-Open" : "Resolve"}
                  </span>
                </button>
              )}
              <button className="collapse-button" onClick={closeCommentBox}>
                <IoCloseCircleOutline className="tool-icons" />
                <span className="tooltip">{"Close"}</span>
              </button>
            </div>
            <div className="divider"></div>
            {filteredThreads.map((thread) =>
              editingThreadId === thread.id ? (
                <ThreadInput
                  key={thread.id}
                  thread={thread}
                  handleAddMedia={handleAddOrUpdateThreadMedia}
                  handleRemoveMedia={handleRemoveMedia}
                  onSaveComment={handleSaveCommentClick}
                  handleCommentChange={handleCommentChange}
                  isExistingComment={isExistingComment}
                />
              ) : (
                <TextThread
                  key={thread.id}
                  thread={thread}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  canEdit={canEdit}
                  canDelete={canDelete}
                />
              )
            )}
            <ThreadInput
              key={currentThread.id}
              handleAddMedia={handleAddOrUpdateThreadMedia}
              handleCommentChange={handleCommentChange}
              handleRemoveMedia={handleRemoveMedia}
              thread={currentThread}
              onSaveComment={handleSaveCommentClick}
              isExistingComment={isExistingComment}
            />
          </div>
        </div>
      </div>
    );
  }
);

export default CommentBox;
