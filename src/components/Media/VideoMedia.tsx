import React from "react";

interface VideoMediaProps {
  id: string;
  url: string;
  name?: string;
  removeButton: React.ReactNode;
}

const VideoMedia: React.FC<VideoMediaProps> = ({
  id,
  url,
  name,
  removeButton,
}) => {
  const handleVideoClick = () => {
    const newWindow = window.open(url, "_blank");
    if (newWindow) {
      newWindow.focus();
    }
  };

  return (
    <div
      style={{ position: "relative", display: "inline-block", margin: "5px" }}
    >
      <video
        src={url}
        style={{ maxWidth: "100px", maxHeight: "100px" }}
        onClick={handleVideoClick}
      />
      {removeButton}
    </div>
  );
};

export default VideoMedia;
