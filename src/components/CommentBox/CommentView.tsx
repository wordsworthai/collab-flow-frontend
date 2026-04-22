import React, { useState } from "react";
import TextThread from "../Thread/TextThread";
import { Comment } from "./types";
import { FaChevronDown, FaChevronUp } from "react-icons/fa"; // Add chevron icons for collapsing/expanding

interface CommentViewProps {
  comment: Comment;
}

const CommentView: React.FC<CommentViewProps> = ({ comment }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="comment-view">
      <div className="comment-box">
        <div
          className={`comment-content ${isExpanded ? "expanded" : "collapsed"}`}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "end",
              textAlign: "center",
              marginTop: "6px",
              marginRight: "5px",
            }}
          >
            {comment.is_resolved ? (
              <span className="resolved">Resolved</span>
            ) : (
              <span className="unresolved">Unresolved</span>
            )}
          </div>
          {comment.threads.length > 0 && !isExpanded && (
            <>
              <div className="thread-view">
                <TextThread thread={comment.threads[0]} />
              </div>
              <div className="thread-view-divider"></div>
            </>
          )}

          {/* Render all threads if expanded */}
          {isExpanded && (
            <>
              {comment.threads.map((thread) => (
                <>
                  <div key={thread.id} className="thread-view">
                    <TextThread thread={thread} />
                  </div>
                  <div className="thread-view-divider"></div>
                </>
              ))}
            </>
          )}
          {comment.threads.length > 1 && (
            <button
              className="toggle-button"
              onClick={handleToggleExpand}
              aria-expanded={isExpanded}
            >
              {isExpanded ? (
                <>
                  Show less <FaChevronUp />
                </>
              ) : (
                <>
                  Show more <FaChevronDown />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommentView;
