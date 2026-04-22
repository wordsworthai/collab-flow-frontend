import React from "react";
import { MediaType } from "../CommentBox/types";
import ImageMedia from "./ImageMedia";
import FileMedia from "./FileMedia";
import RemoveButton from "./RemoveButton";
import VideoMedia from "./VideoMedia";

interface MediaItemProps {
  id: string;
  type: MediaType;
  url: string;
  name?: string;
  onRemove?: (id: string) => void;
  is_editable?: boolean
}

const MediaItem: React.FC<MediaItemProps> = ({
  id,
  type,
  url,
  name,
  onRemove,
  is_editable
}) => {
  const removeButton = is_editable && <RemoveButton onRemove={() => onRemove && onRemove(id)} />;

  if (type === "image") {
    return (
      <ImageMedia id={id} url={url} name={name} removeButton={removeButton} />
    );
  } else if (type === "file") {
    return (
      <FileMedia id={id} url={url} name={name} removeButton={removeButton} />
    );
  } else if (type === "video") {
    return (
      <VideoMedia id={id} url={url} name={name} removeButton={removeButton} />
    );
  }
  return null;
};

export default MediaItem;
