import React from "react";

interface MediaCountProps {
  imageCount: number;
  videoCount: number;
  fileCount: number;
  onClick: () => void;
}

const MediaCount: React.FC<MediaCountProps> = ({
  imageCount,
  videoCount,
  fileCount,
  onClick,
}) => {
  return (
    <div className="media-counts">
      {imageCount > 0 && (
        <div className="media-count" onClick={onClick}>
          {imageCount} Images
        </div>
      )}
      {videoCount > 0 && (
        <div className="media-count" onClick={onClick}>
          {videoCount} Videos
        </div>
      )}
      {fileCount > 0 && (
        <div className="media-count" onClick={onClick}>
          {fileCount} Files
        </div>
      )}
    </div>
  );
};

export default MediaCount;
