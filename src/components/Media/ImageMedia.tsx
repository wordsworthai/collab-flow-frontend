import React from "react";

interface ImageMediaProps {
  id: string;
  url: string;
  name?: string;
  removeButton: React.ReactNode;
}

const ImageMedia: React.FC<ImageMediaProps> = ({
  id,
  url,
  name,
  removeButton,
}) => {
  const handleImageClick = () => {
    const newWindow = window.open(url, "_blank");
    if (newWindow) {
      newWindow.focus();
    }
  };

  return (
    <div
      style={{ position: "relative", display: "inline-block", margin: "5px" }}
    >
      <img
        src={url}
        alt={name || "Image"}
        style={{height: "50px" }}
        onClick={handleImageClick}
      />
      {removeButton}
    </div>
  );
};

export default ImageMedia;
