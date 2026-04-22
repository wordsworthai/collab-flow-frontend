import React, { useEffect, useState, useCallback } from "react";
import CommentBox from "./CommentBox";
import { Comment, SectionDetails } from "./types";
import { computeAdjustedCoordinates } from "../../utils/commentUtils";

interface CommentItemProps {
  comment: Comment;
  sectionDetails: SectionDetails;
  isOpen: boolean;
  shadowRoot: ShadowRoot;
  getOrCreateRef: (id: string) => React.RefObject<HTMLDivElement>;
  closeCommentBox: (commentId: string) => void;
  onSaveComment: (updatedComment: Comment) => Promise<void>;
  onDeleteComment: (commentId: string) => void;
  handleCommentClick: (
    comment: Comment,
    event: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => void;
  resolvedIconHTML: string;
  unresolvedIconHTML: string;
}

const useSectionPositioningMonitor = (sectionId: string, callback: () => void) => {
  useEffect(() => {
    const section = document.getElementById(sectionId);
    if (!section) {
      console.warn(`Section with ID ${sectionId} not found`);
      return;
    }

    let lastPosition = {
      top: 0,
      left: 0,
      width: 0,
      height: 0
    };

    const updateLastPosition = () => {
      const rect = section.getBoundingClientRect();
      lastPosition = {
        top: rect.top + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
        height: rect.height
      };
    };

    // Initialize position
    updateLastPosition();

    const checkForChanges = () => {
      const rect = section.getBoundingClientRect();
      const currentPosition = {
        top: rect.top + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
        height: rect.height
      };

      // Check if any significant change occurred
      const hasChanged = 
        Math.abs(currentPosition.top - lastPosition.top) > 1 ||
        Math.abs(currentPosition.left - lastPosition.left) > 1 ||
        Math.abs(currentPosition.width - lastPosition.width) > 1 ||
        Math.abs(currentPosition.height - lastPosition.height) > 1;

      if (hasChanged) {
        console.log(`📍 Section ${sectionId} moved/resized:`, {
          from: lastPosition,
          to: currentPosition
        });
        
        updateLastPosition();
        
        // Debounce callback
        setTimeout(callback, 100);
      }
    };

    // Monitor using ResizeObserver (most reliable for size changes)
    const resizeObserver = new ResizeObserver(checkForChanges);
    resizeObserver.observe(section);

    // Monitor using MutationObserver (for DOM changes that might shift position)
    const mutationObserver = new MutationObserver(checkForChanges);
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class']
    });

    // Periodic check as fallback (every 2 seconds for first 30 seconds)
    let checkCount = 0;
    const maxChecks = 15;
    const periodicCheck = setInterval(() => {
      checkForChanges();
      checkCount++;
      if (checkCount >= maxChecks) {
        clearInterval(periodicCheck);
      }
    }, 2000);

    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      clearInterval(periodicCheck);
    };
  }, [sectionId, callback]);
};

const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  sectionDetails,
  isOpen,
  shadowRoot,
  getOrCreateRef,
  closeCommentBox,
  onSaveComment,
  handleCommentClick,
  resolvedIconHTML,
  unresolvedIconHTML,
  onDeleteComment,
}) => {
  const [adjustedPosition, setAdjustedPosition] = useState<{x: number, y: number} | null>(null);

  const recalculatePosition = useCallback(() => {
    console.log(`🔄 Recalculating position for comment ${comment.id}`);
    const updatedCoords = computeAdjustedCoordinates(sectionDetails, comment);
    
    if (updatedCoords === null) {
      console.warn(`Cannot calculate position for comment ${comment.id}. Section not found or invalid.`);
      setAdjustedPosition(null);
      return;
    }
    
    setAdjustedPosition(updatedCoords);
  }, [comment, sectionDetails]);

  useSectionPositioningMonitor(comment.section_id, recalculatePosition);

  // Initial position calculation and updates when comment/section changes
  useEffect(() => {
    recalculatePosition();
  }, [recalculatePosition]);

  // Don't render until position is calculated
  if (!adjustedPosition) {
    return null;
  }

  return (
    <div
      key={comment.id}
      onClick={(event) => handleCommentClick(comment, event)}
      style={{ cursor: "pointer", marginBottom: "10px" }}
    >
      {isOpen ? (
        <CommentBox
          ref={getOrCreateRef(comment.id)}
          shadowRoot={shadowRoot}
          x={adjustedPosition.x}
          y={adjustedPosition.y}
          sectionId={comment.section_id}
          closeCommentBox={() => closeCommentBox(comment.id)}
          onSaveComment={onSaveComment}
          onDeleteComment={onDeleteComment}
          initialComment={comment}
          id={comment.id}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            left: `${adjustedPosition.x}px`,
            top: `${adjustedPosition.y}px`,
            cursor: "pointer",
            width: "24px",
            height: "24px",
            zIndex: 1000,
          }}
          onClick={(event) => handleCommentClick(comment, event)}
        >
          <div
            id={`comment-icon-${comment.id}`}
            dangerouslySetInnerHTML={{
              __html: comment.is_resolved
                ? resolvedIconHTML
                : unresolvedIconHTML,
            }}
          />
        </div>
      )}
    </div>
  );
};

export default CommentItem;