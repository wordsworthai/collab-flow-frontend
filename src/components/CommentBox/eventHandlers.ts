import { RefObject } from "react";
import useCommentState from "./commentState";
import { SectionMapping } from "./types";
import { CommentBoxState } from "./Comments";
import { getSectionId } from "../../utils/commentUtils";
import useCommonState from "../Common/state";
import { ShadowRootSingleton } from "../../ShadowRoot";

export const changeCommentingIcon = (isCommentingEnabled: boolean) => {
  const shadowRoot = ShadowRootSingleton.getInstance();
  const commentButton = shadowRoot.getElementById("comment-button");
  const commentIconElement = shadowRoot.getElementById("comment-icon");
  if (commentButton && commentIconElement) {
    commentButton.classList.toggle("active", isCommentingEnabled);
    commentIconElement.classList.toggle("active", isCommentingEnabled);
  }
};
export const toggleCommentMode = (shadowRoot: ShadowRoot) => {
  const { isCommentingEnabled, toggleCommenting } = useCommentState.getState();
  const { setIsCommentsPanelCollapsed } = useCommonState.getState();
  toggleCommenting(!isCommentingEnabled);
  setIsCommentsPanelCollapsed(true);
  changeCommentingIcon(!isCommentingEnabled);
};

export const createHandleClick =
  (
    isCommentingEnabled: boolean,
    commentBoxRefs: React.MutableRefObject<
      Map<string, RefObject<HTMLDivElement>>
    >,
    setCommentBoxOpen: React.Dispatch<
      React.SetStateAction<CommentBoxState | null>
    >,
    setOpenCommentIds: React.Dispatch<React.SetStateAction<string[]>>,
    openCommentIds: string[],
    commentBoxOpen: {
      x: number;
      y: number;
      selectedText?: string;
      sectionId?: string;
      id: any;
    } | null,
    sectionMappings: SectionMapping
  ) =>
  (event: MouseEvent) => {
    event.stopPropagation(); // Stop the event from propagating
    event.preventDefault(); // Prevent the default action
    const path = event.composedPath();
    for (let ref of commentBoxRefs.current.values()) {
      if (ref.current && path.includes(ref.current)) {
        console.log("Click inside comment box, ignoring");
        return;
      }
    }
    if (isCommentingEnabled) {
      if (commentBoxOpen === null && openCommentIds.length === 0) {
        const sectionId = getSectionId(
          event.clientX + window.scrollX,
          event.clientY + window.scrollY,
          sectionMappings
        );
        const id = "";
        setCommentBoxOpen({
          x: event.clientX + window.scrollX,
          y: event.clientY + window.scrollY,
          sectionId,
          id,
        });
      } else {
        setCommentBoxOpen(null);
        setOpenCommentIds([]);
      }
    } else {
      setOpenCommentIds([]);
      setCommentBoxOpen(null);
    }
  };

export const handleKeyDown =
  (
    setCommentBoxOpen: React.Dispatch<
      React.SetStateAction<CommentBoxState | null>
    >,
    sectionMappings: SectionMapping
  ) =>
  (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "m") {
      event.preventDefault();
      const selection = window.getSelection();
      const selectedText = selection?.toString();
      if (selectedText) {
        const range = selection?.getRangeAt(0);
        if (range) {
          const rect = range.getBoundingClientRect();
          const sectionId = getSectionId(
            rect.right + window.scrollX,
            rect.bottom + window.scrollY,
            sectionMappings
          );
          const id = "";
          setCommentBoxOpen({
            x: rect.right + window.scrollX,
            y: rect.bottom + window.scrollY,
            selectedText: selectedText,
            sectionId,
            id,
          });
        }
      }
    }
  };

export const handleSelectionChange = (
  setCommentIconVisible: React.Dispatch<React.SetStateAction<boolean>>,
  setCommentIconPosition: React.Dispatch<
    React.SetStateAction<{ x: number; y: number }>
  >
) => {
  const selection = window.getSelection();

  if (selection?.toString()) {
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    setCommentIconPosition({
      x: rect.right + window.scrollX,
      y: rect.top + window.scrollY,
    });
    setCommentIconVisible(true);
  } else {
    setCommentIconVisible(false);
  }
};

export const handleCommentIconClick = (
  event: React.MouseEvent,
  setCommentBoxOpen: React.Dispatch<
    React.SetStateAction<CommentBoxState | null>
  >,
  commentIconPosition: { x: number; y: number },
  setCommentIconVisible: React.Dispatch<React.SetStateAction<boolean>>,
  sectionMappings: SectionMapping
) => {
  event.stopPropagation();
  const selection = window.getSelection();
  const selectedText = selection?.toString();
  if (selectedText) {
    // TODO make changes here to fetch the section id that corresponds to html bundle's id
    const sectionId = getSectionId(
      commentIconPosition.x,
      commentIconPosition.y,
      sectionMappings
    );
    const id = "";
    setCommentBoxOpen({
      x: commentIconPosition.x,
      y: commentIconPosition.y,
      selectedText: selectedText,
      sectionId,
      id,
    });
    selection?.removeAllRanges();
    setCommentIconVisible(false);
  }
};
