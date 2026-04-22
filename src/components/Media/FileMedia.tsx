import React from "react";

interface FileMediaProps {
  id: string;
  url: string;
  name?: string;
  removeButton: React.ReactNode;
}

const FileMedia: React.FC<FileMediaProps> = ({
  id,
  url,
  name,
  removeButton,
}) => (
  <div
    style={{
      position: "relative",
      display: "inline-block",
      margin: "5px",
      maxWidth: "100%",
      width: "auto",
    }}
  >
    <a href={url} download={name || "File"} className="file-media-content">
      {name || "Download File"}
    </a>
    {removeButton}
  </div>
);

export default FileMedia;
