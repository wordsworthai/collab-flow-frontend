import React from "react";
import { commentIconWithBorderAndShadow } from "./CommentIcons";

interface CommentIconTriggerProps {
  position: { x: number; y: number };
  onClick: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
}

const CommentIconTrigger: React.FC<CommentIconTriggerProps> = ({
  position,
  onClick,
}) => {
  return (
    <button
      style={{
        position: "absolute",
        left: `${position.x}px`,
        top: `${position.y}px`,
        cursor: "pointer",
        zIndex: 1000,
        width: "24px",
        height: "24px",
        backgroundColor: "transparent",
      }}
      onClick={onClick}
    >
      <div
        style={{
          width: "24px",
          height: "24px",
        }}
        dangerouslySetInnerHTML={{
          __html: commentIconWithBorderAndShadow,
        }}
      ></div>
    </button>
  );
};

export default CommentIconTrigger;
