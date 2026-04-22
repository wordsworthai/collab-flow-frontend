import React from "react";

interface RemoveButtonProps {
  onRemove: () => void;
}
const RemoveButton: React.FC<RemoveButtonProps> = ({ onRemove }) => {
  return (
    <button onClick={onRemove} className="media-remove-button">
      <div className="remove">X</div>
    </button>
  );
};

export default RemoveButton;
