import React, { useState } from "react";
import useCommentState from "./state";
import { FaTimes } from "react-icons/fa";

const Header: React.FC = () => {
  const { user } = useCommentState();
  const [isVisible, setIsVisible] = useState(true);

  if (!user || !isVisible) {
    return null;
  }

  const handleHide = () => {
    setIsVisible(false);
  };

  return (
    <div className="header-container">
      <header className="header">
        <h1 className="header-title">Hello {user.name}</h1>
        <button className="header-hide-button" onClick={handleHide}>
          <FaTimes />
        </button>
      </header>
    </div>
  );
};

export default Header;
